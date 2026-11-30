# 05 — Workflows and Edge Cases

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-29
**Prepared by:** Senior Software Engineer — transactional systems
**Inputs:** `02-requirements.md` v0.3, `04-business-rules.md` v0.1, `07-system-architecture.md` v0.2

---

## 0. Document control

### 0.1 Purpose

This document specifies what the system does at each critical workflow, including when things
go wrong. It is the reference for implementation and for failure testing.

### 0.2 Scope

Ten workflows (WF-01…WF-10), each analysed for success, failure, timeout, duplication,
concurrency, recovery, and consistency. Four scenarios receive extended treatment in §12:
delayed payment success, duplicate IPN, expired reservation, and concurrent seat selection.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **Fixed** | Follows from correctness or an approved requirement |
| **Conditional** | Depends on a configuration parameter (CP-xx) |
| **Blocked** | Depends on an open decision (DQ-xx / RQ-01) |

### 0.4 Conventions used throughout

| Convention | Meaning |
|---|---|
| **Idempotency key** | Client-supplied key, scoped to actor and operation, stored with a hash of the request body |
| **Conditional transition** | A write that succeeds only if the record is still in an expected state |
| **Correlation id** | Identifier propagated from request through jobs, gateway calls, and logs |
| **Hold** | Exclusive, time-bound claim on seat legs, with expiry CP-01 |
| **Verified** | Confirmed by server-to-server gateway validation, never by a browser return |

### 0.5 Non-negotiable invariants

| ID | Invariant |
|---|---|
| INV-01 | No seat is occupied twice on the same segment of the same service |
| INV-02 | A hold covers all segments for all passengers, or none |
| INV-03 | A confirmed booking has exactly one verified payment matching its total |
| INV-04 | A payment produces at most one ticket set |
| INV-05 | Refunds never exceed the captured amount |
| INV-06 | A released hold never blocks resale |
| INV-07 | Every state change is auditable |
| INV-08 | A ticket exists only for a confirmed booking |
| INV-09 | Fare and service are immutable after confirmation |

### 0.6 Guarantee levels

Every consistency statement below uses one of these levels.

| Level | Meaning | Mechanism |
|---|---|---|
| **Atomic** | All or nothing, immediately visible | Multi-document transaction |
| **Idempotent** | Repeating has the same effect as doing it once | Unique key, conditional transition, stored response |
| **Bounded-stale** | May lag by a stated bound | Advisory read, cache, projection |
| **Eventual** | Converges, with a defined reconciler | Sweeper, reconciler, outbox |

---

## 1. Cross-cutting mechanics

### 1.1 Request identity

Every state-changing request carries a correlation id (generated if absent) and, where the
operation creates something, an idempotency key. The key is stored with a hash of the body.

| Situation | Result |
|---|---|
| Same key, same body, completed | Replay the stored response, no second effect |
| Same key, same body, in progress | `409` with `Retry-After`, no second effect |
| Same key, different body | `409` conflict, both attempts logged |
| No key on a creating endpoint | Reject with `400` |

### 1.2 Retry policy

| Caller | Retries | Backoff |
|---|---|---|
| Browser | Only for safe GETs | Manual |
| API → gateway | Bounded, only on transport errors | Exponential, jittered |
| API → database | Driver-level retry for transient errors, once at the transaction level | Immediate |
| Worker | Bounded per job (CP-15 for email) | Exponential, jittered |
| Reconciler | Repeats on a schedule until resolved | Fixed interval |

### 1.3 Failure taxonomy

| Class | Example | Effect on workflow |
|---|---|---|
| Validation | Bad date, missing passenger | Stop before any write |
| Conflict | Seat taken, duplicate key | Stop, offer alternative |
| Dependency | Gateway timeout, mail outage | Park in a pending state, recover later |
| Partial | Seats claimed, ticket insert failed | Abort the transaction; no partial commit |
| Ambiguous | Gateway response lost | Never assume; verify |

**Ambiguous is the dangerous class.** Every ambiguous outcome ends in a state that a
reconciler can resolve, never in a guessed success.

---

## 2. WF-01 — Passenger registration and login

**Actor:** Passenger · **Status:** Registration Blocked (DQ-16), login Fixed

### 2.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant W as Next.js
    participant A as API
    participant DB as MongoDB
    participant M as Email provider

    P->>W: Register (email, password)
    W->>A: POST /auth/register
    A->>DB: Insert user (unverified), unique email
    A->>DB: Insert verification token (hash, expiry)
    A->>M: Enqueue verification email
    A-->>W: 202 accepted
    P->>W: Open verification link
    W->>A: POST /auth/verify
    A->>DB: Conditional update: token unused and unexpired
    A-->>W: Verified
    P->>W: Sign in
    W->>A: POST /auth/login
    A->>DB: Verify hash, create session
    A-->>W: Set-Cookie session, 200
```

1. Validate email and password policy (Zod).
2. Insert the user with a unique email index; the address is unverified.
3. Issue a single-use verification token, stored as a hash with an expiry.
4. Enqueue the verification email through the outbox.
5. On verification, conditionally consume the token and mark the address verified.
6. On sign-in, verify the slow hash, create a session, set the cookie.
7. Record the session with absolute and idle expiry.

### 2.2 Failure path

| Failure | Behaviour |
|---|---|
| Email already registered | Return the same response as a new registration; send a "you already have an account" email instead |
| Weak password | Field-level rejection with the rule stated |
| Verification token expired or reused | Reject, offer a new link, do not reveal account state |
| Wrong password | Generic failure, increment throttle counter |
| Account locked or throttled | `429`, `Retry-After`, no account-state disclosure |
| Email provider down | Registration still succeeds; verification email is queued and retried |

### 2.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Verification email delayed | User cannot verify | Resend endpoint, rate-limited |
| Session idle timeout | Next request is unauthenticated | `401`, sign-in prompt, return path preserved |
| Verification token TTL | Link stops working | Issue a new token on request |

### 2.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Double submit registration | Unique email index makes the second a no-op with the same response |
| Double click verify | Token is consumed once; second attempt reports already verified |
| Repeated login | Each creates a session; old sessions remain until expiry or explicit revocation |

### 2.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Two registrations, same email | Unique index; one wins, both get an identical response |
| Login from two devices | Both sessions valid; neither invalidates the other |
| Password reset during sign-in | Reset revokes all sessions; the in-flight login either completes before revocation or fails on next request |

### 2.6 Recovery

- A user whose verification email never arrived can request a new token.
- A user locked out by throttling recovers when the window expires.
- An Operator can see delivery failures for verification mail but cannot read passwords.

### 2.7 Data consistency

| Requirement | Level |
|---|---|
| Email uniqueness | Atomic (unique index) |
| Token single use | Atomic (conditional update) |
| Session validity | Atomic (session document) |
| Role loaded per request | Atomic (read at authentication time) |

**Must never:** store a plaintext password or a plaintext reset token; reveal whether an
address exists.

---

## 3. WF-02 — Train searching

**Actor:** Passenger (public) · **Status:** Fixed

### 3.1 Success path

1. Validate origin, destination, and travel date.
2. Reject identical origin and destination.
3. Resolve the route and services for the date.
4. Query availability per class from the inventory read path.
5. Return services with times, classes, availability state, and lowest fare.
6. On detail request, return stops, leg durations, and fare breakdown.

### 3.2 Failure path

| Failure | Behaviour |
|---|---|
| Unknown station | `400` with field error |
| No services on the date | Empty result with nearest dates, not an error |
| Inventory read unavailable | "Availability temporarily unavailable", retry offered; never show stale data as live |
| Fare missing for a class | Omit that class from the result and alert; never show zero |
| Date beyond booking horizon | `422` with the permitted range (BR-01) |

### 3.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Inventory read exceeds budget | Partial result is worse than none | Fail the request, offer retry; do not serve cached availability as authoritative |
| Edge cache stale | Passenger sees availability that changed | Accepted within CP-07; the claim step re-validates |
| Slow search under peak | Queue at the proxy, not inside the request | Shed load with `429` rather than timing out unpredictably |

### 3.4 Duplicate requests

Search is safe and idempotent. Repeated searches are allowed and may be coalesced by the
client. No server-side deduplication is required.

### 3.5 Concurrent requests

Read-only. Many concurrent searches are expected. The only shared resource is the inventory
read path; it must not be locked by writes. Availability is **advisory** — correctness is
enforced at claim time (WF-04).

### 3.6 Recovery

No recovery needed; search holds no state. A failed search is simply retried.

### 3.7 Data consistency

| Requirement | Level |
|---|---|
| Availability shown | Bounded-stale (CP-07) |
| Fare shown | Atomic per fare version |
| Result reproducibility | Not required |

**Must never:** imply that a displayed seat is guaranteed. The UI states that availability is
confirmed at reservation.

---

## 4. WF-03 — Seat selection

**Actor:** Passenger · **Status:** Conditional (DQ-10 seat assignment)

### 4.1 Success path

1. Passenger opens a service and class.
2. System returns selectable seats or, if unassigned seating, a remaining count.
3. Passenger selects one seat per passenger (or requests automatic allocation).
4. System validates the selection against current availability for the whole journey.
5. System holds the selection locally in the booking draft and shows the price.
6. Selection proceeds to reservation (WF-04).

**Boundary:** seat selection writes nothing. It is a proposal. Only WF-04 creates a claim.

### 4.2 Failure path

| Failure | Behaviour |
|---|---|
| Selected seat taken between display and validation | Mark it unavailable, keep the rest of the selection, ask for a replacement |
| Selection exceeds passenger count | Reject with a clear message |
| Seat not in the selected class | Reject |
| Seat does not exist on this service | Reject as invalid input, not as a conflict |

### 4.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Availability re-check slow | Selection cannot be validated | Show "checking", then fail with retry; never reserve on stale data |
| Passenger idles on the seat map | Seats may be taken | Validate again at reservation |

### 4.4 Duplicate requests

Re-validating the same selection is safe. No writes, so no idempotency key is required.

### 4.5 Concurrent requests

Two passengers may select the same seat simultaneously. Both see it as selectable. This is
acceptable because selection is not a claim; the conflict is resolved at WF-04, where exactly
one wins.

### 4.6 Recovery

If the selection becomes invalid, the passenger is offered the nearest available alternatives
without losing passenger details.

### 4.7 Data consistency

| Requirement | Level |
|---|---|
| Displayed availability | Bounded-stale |
| Selection validity | Re-validated at claim time |
| No partial claim from selection | Atomic (nothing written) |

**Must never:** treat a UI selection as a reservation.

---

## 5. WF-04 — Temporary seat reservation (hold)

**Actor:** Passenger · **Status:** Conditional (CP-01, DQ-03)

### 5.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant A as API
    participant DB as MongoDB

    P->>A: Reserve (service, journey, passengers, seats)
    A->>A: Resolve segment set, validate fare
    A->>DB: Begin transaction
    A->>DB: Query conflicting seat-legs
    A->>DB: Insert seat-legs (held, holderId, expiresAt)
    DB-->>A: Inserted
    A->>DB: Insert booking shell (Held)
    A->>DB: Commit
    A-->>P: 201 hold created, expiry time
```

1. Resolve the journey to segments `a+1..b`.
2. Validate class, passenger count (CP-03), and fare availability.
3. Start a transaction.
4. Query conflicting seat-legs for the candidate seats.
5. Insert one seat-leg per seat per segment with a shared holder and expiry.
6. Create the booking shell in `Held`.
7. Commit; return the hold and its expiry.

### 5.2 Failure path

| Failure | Behaviour |
|---|---|
| Unique index violation (seat taken) | Abort transaction, try next candidate, else `409` |
| No candidate seat satisfies the journey | `409` with alternatives, no hold created |
| Partial claim would be needed | Abort; never hold some segments |
| Fare missing | `422`; do not hold |
| Passenger count exceeds CP-03 | `400` |
| Purchase limit CP-04 exceeded | `403` with the limit stated |

### 5.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Transaction exceeds budget | Ambiguous | Abort and retry once; if still ambiguous, verify by holder id before reporting failure |
| Client disconnects mid-claim | Hold may exist without the client knowing | The booking is discoverable by idempotency key; the sweeper expires it if unused |
| Hold expires while the passenger is still on the page | Seat released | UI shows expiry countdown; payment attempt after expiry fails with a clear message |

### 5.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Same idempotency key, same body | Replay the original hold |
| Same key, different body | `409` |
| Double click without a key | The API rejects creating endpoints without a key; the client generates one per attempt |

### 5.5 Concurrent requests

This is the primary concurrency boundary.

| Scenario | Result |
|---|---|
| Two requests, same seat, overlapping segments | Exactly one commits; the other gets a duplicate-key failure |
| Two requests, same seat, disjoint segments | Both succeed; this is correct segment selling |
| Two requests, adjacent seats, same journey | Both succeed |
| Sweeper releases an expired hold while a new claim arrives | New claim wins; the sweep is idempotent |

### 5.6 Recovery

- Aborted transactions leave nothing behind.
- A hold whose client vanished is released by the sweeper at CP-01.
- An ambiguous commit is resolved by querying the holder id before retrying.

### 5.7 Data consistency

| Requirement | Level |
|---|---|
| Seat-leg claim | Atomic |
| All segments for all passengers | Atomic |
| Booking shell matches seat-legs | Atomic (same transaction) |
| Expiry visibility | Atomic on the document; sweeper is eventual |

**Must never:** leave seat-legs without a booking, or a booking without its seat-legs.

---

## 6. WF-05 — Booking creation

**Actor:** Passenger · **Status:** Fixed

### 6.1 Success path

1. Validate passenger details for each traveller.
2. Resolve and snapshot the fare version; compute the total server-side.
3. Generate a unique, non-guessable booking reference.
4. Persist passengers with the booking.
5. Mark the record complete and immutable for the payment phase; the state remains `Held`.
6. Return the booking summary and the hold expiry.

**Note:** the hold and the booking shell are created atomically in WF-04. WF-05 completes the
record and is the point where passenger data, fare snapshot, and reference become immutable
for the payment phase.

### 6.2 Failure path

| Failure | Behaviour |
|---|---|
| Invalid passenger detail | `400`, nothing persisted beyond the draft |
| Fare version changed between selection and creation | Use the version resolved at creation; show the new total before payment |
| Reference collision | Regenerate; the unique index guarantees no duplicate |
| Booking already paid | Reject modification (`409`) |

### 6.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Commit ambiguous | Booking may exist | Resolve by idempotency key before retrying |
| Client retries after timeout | Possible duplicate | Idempotency key returns the original |

### 6.4 Duplicate requests

The idempotency key is mandatory. Same key returns the same booking; different body is a
conflict. A second booking for the same seats is impossible because the seats are already held
by the first.

### 6.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Same user, two tabs | Second tab finds the first booking by key or by held seats; no duplicate |
| Passenger edit during payment | Rejected once the booking is `PaymentPending` |

### 6.6 Recovery

A booking stuck in `Held` past CP-01 is expired by the sweeper. A booking with missing
passengers cannot reach `PaymentPending`.

### 6.7 Data consistency

| Requirement | Level |
|---|---|
| Booking reference uniqueness | Atomic |
| Fare snapshot | Atomic, immutable |
| Passenger set completeness | Atomic before payment |
| Booking ↔ hold linkage | Atomic |

---

## 7. WF-06 — SSLCommerz payment

**Actor:** Passenger + Gateway · **Status:** Fixed

### 7.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant W as Next.js
    participant A as API
    participant DB as MongoDB
    participant G as SSLCommerz

    P->>W: Pay
    W->>A: POST /bookings/{ref}/payments (idempotency key)
    A->>DB: Validate booking Held and hold live
    A->>DB: Insert payment attempt (unique tran_id, Pending)
    A->>G: Create checkout session (amount, currency, tran_id)
    G-->>A: Checkout URL
    A-->>W: Redirect
    W-->>P: Gateway page
    P->>G: Authenticate and pay
    G-->>P: Redirect to return URL
```

1. Verify the booking is `Held` and the hold has not expired.
2. Create a payment attempt with a unique transaction reference and the server-computed amount.
3. Request a checkout session from SSLCommerz.
4. Redirect the passenger; move the booking to `PaymentPending`.
5. Never collect card data locally.

### 7.2 Failure path

| Failure | Behaviour |
|---|---|
| Hold expired before initiation | `409`, seats may be gone; restart selection |
| Gateway rejects session creation | Attempt marked failed; booking returns to `Held` until CP-01 |
| Gateway unreachable | Fail closed; no attempt left in a fake pending state |
| Amount mismatch at session creation | Abort; alert; never send a mismatched amount |
| Passenger cancels on the gateway page | Attempt `Declined`; booking `Failed`; seats released |

### 7.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Session creation timeout | Unknown whether a session exists | Query by `tran_id` before retrying; reuse if found |
| Passenger stalls on the gateway | Booking `PaymentPending` past CP-02 | Attempt `TimedOut`; booking `Failed`; seats released; reconciliation continues to watch |
| Redirect never returns | No client signal | IPN and reconciler are authoritative |

### 7.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Double "Pay" click | Idempotency key returns the same attempt and URL |
| New attempt for the same booking | Allowed only if the previous attempt is terminal; otherwise `409` |
| Two tabs paying | One attempt is active; the second is rejected until the first resolves |

### 7.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Pay and cancel simultaneously | Conditional transition; one wins, the other gets a state conflict |
| Pay at the expiry boundary | The transaction that moves the booking decides; see §12.1 |
| Payment initiation from two devices | Unique active-attempt constraint per booking |

### 7.6 Recovery

Every attempt is recoverable by `tran_id`. A pending attempt is either resolved by the IPN,
by the passenger's return, or by the reconciler.

### 7.7 Data consistency

| Requirement | Level |
|---|---|
| Attempt uniqueness | Atomic |
| Amount authority | Server-side only |
| Booking state ↔ attempt state | Atomic at initiation |
| Payment outcome | Verified externally, eventual |

---

## 8. WF-07 — Payment verification and IPN

**Actor:** Gateway · **Status:** Fixed

### 8.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant G as SSLCommerz
    participant A as API
    participant DB as MongoDB
    participant Q as Outbox

    G->>A: IPN (tran_id, status, amount)
    A->>A: Authenticate source, find attempt
    A->>G: Server-to-server validation
    G-->>A: VALID, amount, currency, txn id
    A->>A: Compare amount and currency
    A->>DB: Begin transaction
    A->>DB: Conditional: PaymentPending -> Confirmed
    A->>DB: Seat-legs held -> sold
    A->>DB: Insert tickets
    A->>DB: Insert outbox email
    A->>DB: Commit
    A-->>G: 200 acknowledged
```

1. Authenticate the notification source.
2. Find the attempt by `tran_id`.
3. Call the gateway's validation endpoint.
4. Compare amount and currency with the booking.
5. In one transaction: conditionally confirm the booking, convert seat-legs to sold, issue
   tickets, write the outbox record.
6. Acknowledge the notification.
7. If the booking is already confirmed, acknowledge without further effect.

### 8.2 Failure path

| Failure | Behaviour |
|---|---|
| Unknown `tran_id` | Acknowledge and log; do not create records |
| Validation returns invalid | Mark attempt declined; release hold if the booking is still pending |
| Amount or currency mismatch | Do not confirm; flag for investigation; alert |
| Booking already `Confirmed` | Idempotent no-op; record the duplicate receipt |
| Booking `Expired` (late success) | Do not confirm; route to the DQ-15 path (§12.1) |
| Validation unreachable | Return `5xx` so the gateway retries; attempt stays pending |
| Ticket insert fails | Transaction aborts; payment stays verified but unconfirmed; reconciler retries |

### 8.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Validation call slow | IPN unacknowledged | Gateway retries; handler is idempotent |
| Handler exceeds request budget | Same | Move confirmation to a job keyed by `tran_id`; acknowledge after enqueue |
| IPN never arrives | Booking stuck pending | Reconciler queries the gateway on a schedule |

### 8.4 Duplicate requests

The canonical duplicate case.

| Duplicate | Handling |
|---|---|
| Same IPN delivered 3 times | Conditional transition; first confirms, others no-op |
| Duplicate arrives concurrently | Unique constraint plus conditional update; one wins |
| IPN plus passenger return | Both call the same verification path; one effect |
| Duplicate with different status | Verified success outranks a later failure; both retained |

### 8.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| IPN and return poll simultaneously | Both validate; the transaction serialises on the booking document |
| IPN and sweeper | Conditional transitions decide; see §12.3 |
| Two IPNs for two attempts | Each maps to its own attempt; only one may confirm the booking |

### 8.6 Recovery

- The reconciler lists pending attempts older than CP-02, queries the gateway, and applies the
  verified outcome.
- A verified payment that failed to confirm is retried by the reconciler, not by the passenger.
- Unresolved cases surface to the Operator role with the gateway reference.

### 8.7 Data consistency

| Requirement | Level |
|---|---|
| Booking confirmation | Atomic with seat sale and ticket issue |
| One confirmation per booking | Idempotent (conditional update) |
| Amount equality | Checked before any write |
| Notification receipt | Append-only event record |

**Must never:** confirm on a browser redirect, confirm twice, or issue a ticket without a
verified capture.

---

## 9. WF-08 — Ticket generation

**Actor:** System · **Status:** Blocked (DQ-07 format)

### 9.1 Success path

1. Confirmation transaction creates one ticket per passenger.
2. Generate a high-entropy code; store only its hash.
3. Write the ticket with reference, passenger, service, journey, class, seat, amount, and issue
   time.
4. Write the outbox record for the confirmation email in the same transaction.
5. After commit, the worker renders the ticket and sends it.
6. The passenger can retrieve the ticket by account or by reference plus contact detail.

### 9.2 Failure path

| Failure | Behaviour |
|---|---|
| Ticket insert fails | Whole confirmation transaction aborts; payment remains verified and unconfirmed |
| Code collision | Regenerate; unique index on the code hash |
| Template render fails | Email job retries; ticket remains retrievable online |
| Email bounces | Ticket still retrievable; address suppressed; Operator sees the failure |
| Booking cancelled before send | Outbox job checks booking state and sends a cancellation notice instead |

### 9.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Email provider slow | Delivery delayed | Outbox retry; no effect on booking |
| Retrieval request slow | Passenger waits | Serve from the primary; do not cache ticket bodies at the edge |

### 9.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Confirmation retried | Tickets keyed by passenger; second insert is a no-op |
| Email sent twice | Dedupe key per booking, passenger, and event; at-least-once delivery is acceptable |
| Passenger requests resend | Allowed within rate limits; same ticket, new delivery |

### 9.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Two confirmations for one booking | Only one transaction can transition the booking; the other aborts |
| Resend during cancellation | Outbox job checks state before sending |

### 9.6 Recovery

A confirmed booking without tickets is a critical alert. The reconciler re-runs issuance for
that booking idempotently. A missing email is recoverable by retrieval.

### 9.7 Data consistency

| Requirement | Level |
|---|---|
| Ticket ↔ confirmed booking | Atomic |
| Ticket ↔ passenger | One-to-one, atomic |
| Code storage | Hash only |
| Email delivery | Eventual |

---

## 10. WF-09 — Ticket cancellation and refund

**Actor:** Passenger / Admin · **Status:** Blocked (DQ-08, DQ-13)

### 10.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant A as API
    participant DB as MongoDB
    participant G as SSLCommerz
    participant W as Worker

    P->>A: Request cancellation
    A->>DB: Read booking and policy (CP-05, CP-06)
    A-->>P: Eligible? amount and rule
    P->>A: Confirm
    A->>DB: Transaction: Confirmed -> Cancelled, release seat-legs
    A->>DB: Insert refund (Requested, idempotency key)
    A->>DB: Insert outbox (cancellation notice)
    A->>G: Refund request
    G-->>A: Accepted or rejected
    A->>DB: Refund -> Processing
    W->>G: Poll status
    W->>DB: Refund -> Completed
    W->>DB: Outbox (refund completed)
```

1. Read eligibility from CP-05 and compute the refund from CP-06.
2. Show rule and amount before confirmation.
3. Conditionally move the booking to `Cancelled` or `PartiallyRefunded`.
4. Release the seat legs in the same transaction.
5. Create a refund record with an idempotency key.
6. Submit to the gateway, or record manual execution per DQ-13.
7. Track state and notify at each terminal point.

### 10.2 Failure path

| Failure | Behaviour |
|---|---|
| Not eligible | `422` with the rule and reason |
| Already cancelled | Idempotent replay, no second refund |
| Refund exceeds captured | Reject; alert |
| Gateway refund fails | Refund `Failed`; surfaced to Operator; no infinite retry |
| Seat release fails | Retry; alert if the hold persists beyond CP-01 |
| Partial cancellation of some passengers | Booking `PartiallyRefunded`; others unaffected |

### 10.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Refund call timeout | Unknown whether accepted | Query by refund reference before retrying |
| Cancellation commit ambiguous | Booking may be cancelled | Resolve by idempotency key |
| Refund stuck in Processing | Passenger uninformed | Worker polls; after a bound, marks `Failed` for manual action |

### 10.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Double cancellation click | Idempotency key; one refund |
| Same refund submitted twice | Unique refund reference; second is a no-op |
| Operator retries a failed refund | New attempt only after the previous is terminal and failed |

### 10.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Cancel and pay simultaneously | Conditional transition; one wins |
| Cancel while refund in flight | Second request sees `Cancelled` and is idempotent |
| Two admins approve the same refund | Conditional update on refund state |

### 10.6 Recovery

- A refund that fails is retried only through an explicit operator action, with a reason.
- A cancelled booking whose seats were not released is repaired by the sweeper.
- The refund ledger is the authority for money returned.

### 10.7 Data consistency

| Requirement | Level |
|---|---|
| Booking → Cancelled | Atomic |
| Seat release | Atomic with cancellation |
| Refund creation | Atomic with cancellation intent |
| Refund completion | Eventual, gateway-confirmed |
| Sum of refunds ≤ captured | Enforced on write |

---

## 11. WF-10 — Ticket inspection

**Actor:** Ticket Inspector · **Status:** Blocked (RQ-01, DQ-07)

> No fourth role is assumed. If RQ-01 resolves to a permission inside Operator, this workflow
> runs under that grant. If inspection is external, only the verification lookup exists.

### 11.1 Success path

```mermaid
sequenceDiagram
    autonumber
    participant I as Inspector
    participant A as API
    participant DB as MongoDB

    I->>A: Scan code (or enter reference)
    A->>A: Authorise inspection permission
    A->>DB: Lookup ticket by code hash
    A->>DB: Read booking, service, passenger, boarding state
    A-->>I: Valid: journey, class, passenger, seat
    I->>A: Record boarding (if required)
    A->>DB: Insert boarding event (idempotent)
    A-->>I: Boarded
```

1. Authorise the inspector for validation.
2. Resolve the code hash to a ticket.
3. Verify the ticket belongs to a confirmed booking and the service being boarded.
4. Return the minimum data needed (RQ-04).
5. Record boarding if required, keyed by ticket and service.

### 11.2 Failure path

| Failure | Behaviour |
|---|---|
| Code unknown | Invalid; no booking data disclosed |
| Ticket cancelled or refunded | Not valid for travel; state shown |
| Wrong service or date | Valid ticket, wrong train; state shown, inspector decides |
| Already boarded | Show first boarding time; no second event |
| Booking not confirmed | Invalid |
| Inspector lacks permission | `403`, logged |

### 11.3 Timeout scenarios

| Timeout | Effect | Handling |
|---|---|---|
| Network unavailable at boarding | Cannot validate | Offline rule per RQ-06; never show stale "valid" as live |
| Lookup slow at a busy gate | Queue | Bound the lookup, fall back to manual reference entry |
| Boarding write times out | Validation succeeded, record unknown | Retry idempotently by ticket and service |

### 11.4 Duplicate requests

| Duplicate | Handling |
|---|---|
| Same ticket scanned twice | Second scan reports already boarded |
| Same boarding submitted twice | Idempotent key on ticket + service |

### 11.5 Concurrent requests

| Concurrency | Handling |
|---|---|
| Two inspectors scan one ticket | One boarding event; both see the result |
| Cancellation during boarding | Conditional state; boarding rejected if already cancelled |

### 11.6 Recovery

A failed boarding write is retried from the device queue. A ticket validated offline is
reconciled when connectivity returns, and duplicates are collapsed.

### 11.7 Data consistency

| Requirement | Level |
|---|---|
| Ticket validity | Atomic (read of confirmed state) |
| Boarding record | Idempotent |
| Inspector data visibility | Minimum necessary |

---

## 12. Extended edge-case analysis

### 12.1 Payment success with a delayed response

**Scenario:** the passenger pays; the gateway's response is delayed past CP-01; the hold
expires and the seat may be resold before the success is verified.

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant G as Gateway
    participant S as Sweeper
    participant A as API
    participant DB as MongoDB

    P->>G: Pays
    Note over S: CP-01 elapses
    S->>DB: Release hold, booking -> Expired
    DB-->>S: Seats free
    G->>A: IPN success (late)
    A->>G: Validate
    G-->>A: VALID
    A->>DB: Booking is Expired, not Pending
    alt Seats still free
        A->>DB: Re-claim and confirm (if DQ-15 allows)
    else Seats gone
        A->>DB: Record late_success, no ticket
        A->>DB: Queue refund (DQ-15 rule)
        A->>A: Alert Operator
    end
```

| Aspect | Requirement |
|---|---|
| Detection | Confirmation is attempted only from a conditional transition; `Expired` is a distinct outcome |
| Never | Confirm a booking whose seats were resold; issue two tickets for one seat |
| Money | Captured money must be either honoured or refunded, never silently kept |
| Record | A `late_success` event with gateway reference is stored even when no ticket is issued |
| Policy | DQ-15 decides honour vs refund vs re-accommodate; the system records which was applied |
| Recovery | Operator sees the exception with amount, reference, and seat status |
| Consistency | Money and inventory are reconciled explicitly; no implicit assumption |

### 12.2 Duplicate IPN notifications

**Scenario:** the gateway delivers the same success notification three times, possibly
concurrently, possibly after the passenger already returned.

| Step | Behaviour |
|---|---|
| 1st delivery | Validate, confirm, issue tickets, enqueue email |
| 2nd delivery | Attempt exists and booking confirmed; validate again or trust stored result; no state change; record receipt |
| 3rd delivery, concurrent with 1st | Conditional update fails for one; it re-reads and returns success |
| Late failure after success | Retained as an event; booking stays confirmed; alert raised |

| Requirement | Level |
|---|---|
| Exactly one confirmation | Idempotent |
| One ticket set | Atomic + unique per passenger |
| Receipt audit | Append-only |
| Response to gateway | Always `200` once processed, so it stops retrying |

### 12.3 Expired reservation

**Scenario:** the hold expires while the passenger is still paying, or while the sweeper and a
new booking race.

| Race | Winner | Loser | Result |
|---|---|---|---|
| Sweeper vs payment confirm | Whoever commits the conditional transition first | The other re-reads and follows its branch | Either confirmed or late-success path; never both |
| Sweeper vs new claim | New claim inserts seat-legs after release | Sweeper's delete finds nothing | Seat sold once |
| Two sweepers | First transitions booking | Second no-ops | No double release |
| Payment confirm vs expiry check | Transaction isolation on the booking document | — | Single decisive transition |

| Requirement | Level |
|---|---|
| Expiry decision | Atomic (conditional transition on booking) |
| Seat release | Atomic with expiry |
| Release idempotence | Yes |
| Late payment handling | Explicit, recorded, DQ-15 |

### 12.4 Concurrent seat selection

**Scenario:** many passengers target the last seat at the same moment.

| Layer | Behaviour |
|---|---|
| Search | All see "1 available" — accepted, availability is advisory |
| Selection | All can select it — no claim yet |
| Reservation | One transaction inserts seat-legs; all others hit the unique index |
| Client experience | Losers get `409` with alternatives, not a generic error |
| Retry | Losers may retry on another seat; no backoff storm — the API limits retries per actor |

| Requirement | Level |
|---|---|
| Exactly one winner | Atomic (unique index) |
| No partial hold for losers | Atomic (transaction abort) |
| Fairness | Not guaranteed by the system; any queueing or lottery is a business decision (DQ-09) |

### 12.5 Additional edge cases

| ID | Case | Required behaviour |
|---|---|---|
| E-01 | IPN arrives before the passenger returns | Confirm; the return page shows confirmed |
| E-02 | IPN never arrives | Reconciler resolves within its schedule |
| E-03 | Gateway validation times out | Return `5xx`, keep pending, rely on retry/reconciler |
| E-04 | Duplicate capture | One ticket; surplus refunded; both captures linked |
| E-05 | Payment succeeds, ticket insert fails | Transaction aborts; booking unconfirmed; reconciler retries issuance |
| E-06 | Email fails after confirmation | Booking unaffected; ticket retrievable; Operator notified |
| E-07 | Refund call times out | Query by refund reference before retry |
| E-08 | Session expires mid-booking | Booking and hold survive; sign-in restores the flow |
| E-09 | Clock skew at expiry boundary | Server clock is authoritative; database time is used for comparisons |
| E-10 | MongoDB failover mid-transaction | Transaction aborts; retry once; never partially commit |
| E-11 | Passenger cancels while boarding | Conditional state; one wins, the other is rejected |
| E-12 | Admin repairs a stuck booking | Reason mandatory; audited; does not bypass payment verification without an explicit exception |
| E-13 | Same idempotency key, different payload | `409`; both attempts logged; no side effect |
| E-14 | Search during a write storm | Read path never blocks on write locks; degrade to "unavailable" rather than stale |

---

## 13. Cross-workflow failure matrix

| Failure | WF-04 | WF-06 | WF-07 | WF-08 | WF-09 | WF-10 |
|---|---|---|---|---|---|---|
| Dependency timeout | Abort, retry | Park, reconcile | `5xx`, retry | Retry send | Park, retry | Manual fallback |
| Duplicate request | Key replay | Key replay | Idempotent | Dedupe | Key replay | Idempotent |
| Concurrent conflict | Unique index | Active-attempt guard | Conditional update | Conditional update | Conditional update | Conditional update |
| Ambiguous outcome | Query holder | Query `tran_id` | Validate | Reconcile | Query refund ref | Retry write |
| Data loss risk | None (tx) | Attempt record | Event log | Tx | Ledger | Boarding log |
| User-visible result | 409 + alternatives | Pending status | Confirmed | Ticket | Refund status | Valid/invalid |

---

## 14. Consistency summary

| Data | Guarantee | Reconciler |
|---|---|---|
| Seat-leg occupancy | Atomic, unique | Sweeper |
| Booking state | Atomic transitions | Reconciler |
| Payment state | Verified, idempotent | Reconciler |
| Ticket issuance | Atomic with confirmation | Re-issue job |
| Email delivery | Eventual | Outbox worker |
| Refund completion | Eventual | Refund poller |
| Audit | Append-only | None needed |
| Reports | Bounded-stale | Rebuild |

---

## 15. Open decisions affecting these workflows

| Ref | Decision | Workflows |
|---|---|---|
| DQ-03 | Segment selling | WF-03, WF-04 |
| DQ-06 | Prepaid model | WF-04, WF-06 |
| DQ-07 | Ticket format | WF-08, WF-10 |
| DQ-08 | Refund policy | WF-09 |
| DQ-09 | Overbooking or waitlist | WF-04 |
| DQ-10 | Seat assignment | WF-03, WF-04 |
| DQ-13 | Refund execution | WF-09 |
| DQ-15 | Late payment rule | WF-07, §12.1 |
| DQ-16 | Guest booking | WF-01 |
| RQ-01 | Inspector role | WF-10 |
| CP-01, CP-02 | Hold and payment timeouts | WF-04, WF-06, WF-07 |
| CP-05, CP-06 | Cancellation and refund rules | WF-09 |

---

## 16. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial workflow analysis: 10 workflows, 7 sequence diagrams, 14 edge cases, cross-workflow failure matrix, consistency summary | Engineering |
