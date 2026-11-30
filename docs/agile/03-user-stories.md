# 03 — User Stories and Use Cases

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-29
**Prepared by:** Senior Product Analyst
**Baseline:** `docs/02-requirements.md` v0.3 (79 FR, 26 NFR, 22 AC) and `docs/01-project-discovery.md` rev 1.2

---

## 0. Document control

### 0.1 Purpose

This document turns the requirements into behaviour that can be built, demonstrated, and
tested. Each major feature is expressed as user stories plus a use case with preconditions,
a main success flow, alternative flows, failure scenarios, and acceptance criteria.

### 0.2 Status legend

| Code | Meaning |
|---|---|
| **Ready** | Every requirement the story depends on is Baselined (B) in the SRS. Buildable and testable now. |
| **Conditional** | Depends on a configuration parameter (CP-xx) whose value is not yet set. Behaviour is testable once the value is supplied. |
| **Blocked** | Depends on an open business decision (DQ-xx). Cannot be built or accepted until answered. |

### 0.3 Scope conflict — read before reviewing the Ticket Inspector section

This document was requested to cover **Passenger**, **Admin**, and **Ticket Inspector**.
The approved role model (decision D11, requirement FR-79) defines **exactly three role
holders — Admin, Passenger, Operator** — and explicitly rejects a fourth role.

Ticket Inspector is therefore covered here as an **actor whose role binding is undecided**.
Three resolutions are possible, and they are not equivalent:

| Option | Consequence |
|---|---|
| **A.** Ticket Inspector is a fourth role | FR-79 and D11 must be amended. The "exactly three roles" constraint is withdrawn. |
| **B.** Ticket Inspector is a permission set inside the Operator role | FR-79 stands. Inspectors hold the Operator role with a narrower grant. |
| **C.** Ticket Inspector is outside the system, validating a printed or signed artefact | No system access. UC-T-01 becomes a verification lookup performed by someone else. |

Everything in §5 is written to be valid under all three options, but its **status is Blocked**
until RQ-01 is answered. No fourth role is assumed.

### 0.4 Actor definitions

| Actor | Definition | Role binding |
|---|---|---|
| **Public visitor** | Anyone on the public site before signing in. Not a role. | None |
| **Passenger** | The buyer. Searches, books, pays, cancels, retrieves tickets. | Confirmed role |
| **Operator** | Runs live bookings: lookup, re-send, controlled repair, reconciliation view. Not covered by the requested story set — see gap G-01. | Confirmed role |
| **Admin** | Manages users, roles, configuration, catalogue, fares, quotas, refunds, reports, audit. | Confirmed role |
| **Ticket Inspector** | Checks a passenger's ticket at boarding. | **Undecided — RQ-01** |
| **SSLCommerz** | External payment gateway. System actor, not a role holder. | Integration |
| **Email provider** | External delivery service. System actor, not a role holder. | Integration |
| **Railway operator** | The train operating organisation. External party, not a system role. | None |

### 0.5 Identifier conventions

| Prefix | Meaning | Example |
|---|---|---|
| `US-P-nn` | Passenger story | US-P-04 |
| `US-A-nn` | Admin story | US-A-02 |
| `US-T-nn` | Ticket Inspector story | US-T-01 |
| `UC-x-nn` | Use case | UC-P-03 |
| `AC-x-nn.n` | Acceptance criterion for a story | AC-P-03.2 |
| `G-nn` | Identified gap in the requirements | G-02 |
| `RQ-nn` | Question requiring your decision | RQ-01 |

Acceptance criteria reference SRS acceptance criteria (AC-01…AC-22) where one already exists,
so the two documents do not drift.

---

## 1. Role–permission matrix

The Passenger, Operator, and Admin columns mirror SRS §4.2 exactly. The Ticket Inspector
column is added for this document and is conditional on RQ-01.

Legend: **Y** allowed, **N** denied, **C** conditional.

| Capability | Public | Passenger | Operator | Admin | Ticket Inspector |
|---|---|---|---|---|---|
| Search services | Y | Y | Y | Y | N |
| Create booking | C (FR-08) | Y | N | N | N |
| Pay for own booking | C (FR-08) | Y | N | N | N |
| View own bookings and tickets | C (FR-08) | Y | N | N | N |
| Cancel own booking | C (FR-08) | Y | N | N | N |
| View any booking | N | N | Y | Y | C — validation only (RQ-04) |
| Re-send ticket | N | Y (own only) | Y | Y | N |
| Perform controlled repair | N | N | Y | Y | N |
| Issue or approve refund | N | N | N | Y | N |
| Manage fares | N | N | N | C (FR-63) | N |
| Manage schedules | N | N | N | C (FR-62) | N |
| Manage quotas | N | N | N | C (FR-64) | N |
| View reconciliation | N | N | Y | Y | N |
| Export reports | N | N | Y | Y | N |
| Manage users and roles | N | N | N | Y | N |
| Change policy parameters | N | N | N | Y (FR-70) | N |
| View audit trail | N | N | Y | Y | N |
| Edit or delete audit records | N | N | N | N | N |
| Validate a ticket | N | N | C (RQ-01) | C (RQ-01) | C (RQ-01) |
| Record boarding or usage | N | N | C (RQ-03) | C (RQ-03) | C (RQ-03) |
| View passenger identity data | N | Own only | C (FR-73) | C | C — minimum necessary (RQ-04) |
| View a service manifest | N | N | C | C | C (RQ-05) |

**Separation rules that still apply:** a Passenger cannot see another Passenger's booking
(FR-75); no role can edit or delete audit records (NFR-12); a Ticket Inspector cannot change
a booking, issue a refund, or alter a ticket.

---

## 2. Use case map

| ID | Use case | Actor | Requirements | Status |
|---|---|---|---|---|
| UC-P-01 | Search for a journey | Passenger | FR-01…FR-07 | Ready |
| UC-P-02 | Create account or continue as guest | Passenger | FR-08…FR-15 | Blocked (DQ-16, DQ-17) |
| UC-P-03 | Create a booking and hold inventory | Passenger | FR-16…FR-26 | Conditional (CP-01, CP-03) |
| UC-P-04 | Pay through SSLCommerz | Passenger | FR-27…FR-39 | Ready (FR-34, FR-39 blocked) |
| UC-P-05 | Receive and retrieve the ticket | Passenger | FR-40…FR-45 | Blocked (DQ-07) |
| UC-P-06 | Cancel a booking and obtain a refund | Passenger | FR-46…FR-53 | Blocked (DQ-08, DQ-13) |
| UC-P-07 | Manage profile and notification preferences | Passenger | FR-10…FR-12, FR-54…FR-60 | Ready |
| UC-A-01 | Manage services, schedules, fares, and quotas | Admin | FR-62…FR-64 | Blocked (DQ-23) |
| UC-A-02 | Administer bookings and refunds | Admin | FR-61, FR-65, FR-73 | Ready (FR-65 blocked) |
| UC-A-03 | Manage users, roles, and policy parameters | Admin | FR-70, FR-76, FR-79 | Ready |
| UC-A-04 | Report, reconcile, and audit | Admin | FR-66…FR-69 | Ready |
| UC-T-01 | Validate a ticket at boarding | Ticket Inspector | FR-41, FR-43; **no FR for inspector lookup** | Blocked (DQ-07, RQ-01) |
| UC-T-02 | Record boarding and handle an invalid ticket | Ticket Inspector | **No FR — gap G-02** | Blocked (RQ-03) |

---

## 3. Passenger stories and use cases

### UC-P-01 — Search for a journey

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-01 | As a passenger, I want to search for trains between two stations on a given date, so that I can see which services are available before I commit to a journey. | Ready |
| US-P-02 | As a passenger, I want to sort and filter results by departure time, duration, fare, and class, so that I can choose the option that fits my schedule and budget. | Ready |
| US-P-03 | As a passenger, I want to see the full stop list and fare breakdown for a service, so that I understand what I am buying and when I will arrive. | Ready |

**Preconditions**

1. Station list and service schedules are available and current.
2. The authoritative inventory source (DQ-02) is reachable.
3. The requested travel date is within the bookable horizon.

**Main success flow**

1. Passenger enters origin, destination, and travel date.
2. System validates that origin and destination differ and that both are known stations.
3. System queries the inventory source for services on that date.
4. System returns each service with identifier, railway operator, times, duration, classes,
   availability state, and lowest fare per class (FR-03).
5. Passenger opens a service to see stops, leg durations, and the fare breakdown (FR-07).
6. Passenger selects a service and class to continue.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | No service operates on that route or date | Show an explicit "no services" message and suggest the nearest dates with services; do not show an error page. |
| A2 | Some classes are sold out | Show the service with per-class availability; sold-out classes are visible but not selectable (FR-05, AC-02). |
| A3 | Passenger searches a return or multi-leg journey | If DQ-05 excludes it, show "not supported" rather than an error (FR-02). |
| A4 | Passenger changes the date | Re-run the search and discard the previous result set. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Inventory source unreachable | Show a clear "availability temporarily unavailable" state, offer retry, and do not show cached availability as if it were live. |
| F2 | Inventory data older than CP-07 | Do not present the result as live; refresh or state the data is delayed. |
| F3 | Invalid or unknown station | Reject with a field-level message; do not submit the query. |
| F4 | Date outside the bookable horizon | Explain the permitted range. |

**Acceptance criteria**

- **AC-P-01.1** Given two valid stations and a date with one service, when the passenger
  searches, then exactly that service is returned with every field required by FR-03.
- **AC-P-01.2** Given a service with two seats left in the selected class, when the passenger
  searches, then availability shows two and matches the inventory source within CP-07
  (AC-01).
- **AC-P-01.3** Given a fully sold-out service, when the passenger searches, then the service
  appears marked unavailable and cannot be selected (AC-02).
- **AC-P-01.4** Given the inventory source is unreachable, when the passenger searches, then
  no stale availability is presented as live and a retry is offered (F1).

---

### UC-P-02 — Create an account or continue as guest

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-04 | As a first-time passenger, I want to complete a booking without creating an account, so that I am not forced to register for a one-off trip. | Blocked (DQ-16) |
| US-P-05 | As a returning passenger, I want to sign in and see my past and upcoming bookings, so that I can retrieve tickets and rebook quickly. | Blocked (DQ-16) |
| US-P-06 | As a passenger, I want to reset my password by email, so that I can regain access without contacting support. | Ready |
| US-P-07 | As a passenger, I want to record each traveller's details, so that the ticket is issued in the correct name. | Ready |
| US-P-08 | As a passenger, I want to book for family members who are travelling without me, so that one payment covers the group. | Conditional (DQ-16) |
| US-P-09 | As a passenger whose identity must be verified, I want to submit my document once, so that I do not repeat it for every booking. | Blocked (DQ-17) |

**Preconditions**

1. DQ-16 has been answered, fixing whether guest booking, registration, or both are offered.
2. Email delivery is operational for verification and reset messages.

**Main success flow**

1. Passenger chooses to continue as guest or to register.
2. For registration: passenger supplies email and password; system validates format and
   strength and sends a verification message.
3. Passenger verifies the address and is signed in.
4. Passenger adds one or more travellers, with name, age or date of birth, gender, and a
   contact reference (FR-13).
5. System validates each traveller record and marks the booking ready for seat selection.
6. If DQ-17 requires it, passenger supplies an identity document and sees its verification
   status.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Guest booking permitted | Passenger supplies only the contact details needed to issue and retrieve the ticket; no account is created (FR-08). |
| A2 | Passenger books for others | Booking records purchaser and travellers as distinct parties (FR-15). |
| A3 | Passenger already signed in | Skip registration; prefill contact details from the profile. |
| A4 | Identity verification pending | Allow booking to continue only if policy permits; otherwise hold the booking and state what is awaited (DQ-17). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Email already registered | Do not reveal that the address exists on the sign-in or reset path (FR-10, FR-11). |
| F2 | Verification link expired or reused | Reject with a clear message and offer a new link. |
| F3 | Traveller details invalid | Block progression, identify the offending field, and preserve entered data. |
| F4 | Too many failed sign-in attempts | Throttle further attempts without disclosing whether the account exists (FR-10). |
| F5 | Identity document rejected | Explain the rejection reason and the permitted retry path (DQ-17). |

**Acceptance criteria**

- **AC-P-02.1** Given DQ-16 permits guest booking, when a guest completes a booking, then a
  ticket is issued and retrievable with reference plus purchase contact detail, and no account
  exists afterwards (FR-08, FR-44).
- **AC-P-02.2** Given a registered passenger, when they sign in, then they see only their own
  bookings and any cross-account request is denied server-side (FR-75, AC-17).
- **AC-P-02.3** Given a reset request for an unknown address, when it is submitted, then the
  response is indistinguishable from the response for a known address (FR-11).
- **AC-P-02.4** Given an incomplete traveller record, when the passenger continues, then the
  booking does not advance and the missing field is identified (FR-13).

---

### UC-P-03 — Create a booking and hold inventory

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-10 | As a passenger, I want to reserve my selected seats for a short period while I pay, so that another buyer cannot take them mid-checkout. | Conditional (CP-01) |
| US-P-11 | As a passenger, I want to see the total price before paying, so that there are no surprises at the payment page. | Ready |
| US-P-12 | As a passenger, I want to add several passengers to one booking, so that my group travels together on one payment. | Conditional (CP-03) |
| US-P-13 | As a passenger, I want a clear booking reference, so that I can quote it to support or at the station. | Ready |

**Preconditions**

1. Passenger has selected a service, class, and traveller set (UC-P-01, UC-P-02).
2. Inventory units are available for that service and class.
3. Fare data is configured for the service and class (FR-17, A4).

**Main success flow**

1. Passenger confirms the traveller set and requests to continue.
2. System computes the total server-side from configured fares and ignores any client-supplied
   amount (FR-17).
3. System creates a booking in Draft, then claims an exclusive hold on the required inventory
   for CP-01 and moves to Held (FR-19).
4. System assigns a unique, non-guessable booking reference (FR-21).
5. System displays the total, the hold expiry time, and the passenger list for confirmation.
6. Passenger proceeds to payment (UC-P-04).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Some requested seats are unavailable | Offer the remaining available units or ask the passenger to choose again; never silently substitute. |
| A2 | Passenger changes the traveller count | Recompute the total and adjust the hold atomically; release any surplus units. |
| A3 | Passenger abandons before payment | Hold expires at CP-01 and inventory is released automatically (FR-20). |
| A4 | Passenger returns to the booking within the hold window | Restore the same booking and hold; do not create a second booking (FR-23). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Two passengers contend for the last unit | Exactly one hold succeeds; the other receives an "unavailable" message and no charge (FR-19, NFR-06, AC-04). |
| F2 | Booking submission duplicated by a double click or retry | At most one booking exists; the passenger is shown the existing booking (FR-23). |
| F3 | Passenger count exceeds CP-03 | Reject with the applicable limit stated (FR-24). |
| F4 | Purchase limit CP-04 exceeded | Reject, state the limit, and do not create a hold (FR-25, if DQ-18 defines limits). |
| F5 | Fare data missing for the selection | Block progression; do not invent a price. |

**Acceptance criteria**

- **AC-P-03.1** Given one remaining unit and two simultaneous attempts, when both reach the
  payment step, then exactly one hold exists and the other attempt is refused (AC-04, NFR-06).
- **AC-P-03.2** Given a tampered client-side total, when the booking is created, then the
  server-computed total is used and the tampered value is discarded (AC-03, FR-17).
- **AC-P-03.3** Given a hold created at T, when CP-01 elapses without payment, then the hold is
  released and the unit becomes available (AC-05, FR-20).
- **AC-P-03.4** Given the same booking request submitted twice, when both arrive, then one
  booking reference exists and both responses point to it (FR-23).

---

### UC-P-04 — Pay through SSLCommerz

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-14 | As a passenger, I want to pay with my preferred instrument on a secure gateway page, so that I do not share card details with the booking site. | Ready |
| US-P-15 | As a passenger, I want to know immediately whether my payment succeeded, so that I am not left unsure whether I have a ticket. | Ready |
| US-P-16 | As a passenger whose payment failed, I want to retry without re-entering my details, so that a transient failure does not cost me the seats. | Ready |
| US-P-17 | As a passenger who was charged twice, I want the duplicate amount returned automatically, so that I am not out of pocket. | Conditional (DQ-13) |

**Preconditions**

1. Booking is Held with a valid, unexpired hold.
2. Merchant account is active and the sandbox or production credentials are configured (DQ-12).
3. Gateway is reachable.

**Main success flow**

1. System initiates a payment for the server-computed total with a unique transaction
   reference (FR-27).
2. Passenger is handed to the gateway's hosted checkout and selects an instrument (FR-28).
3. Passenger completes authentication and payment on the gateway.
4. Gateway redirects the passenger back to the booking site.
5. System shows "awaiting confirmation" and does not confirm on the redirect alone (FR-29,
   AC-06).
6. System validates the transaction server-to-server (FR-30).
7. On verified success, system confirms the booking, consumes the hold, and issues tickets
   (FR-40).
8. System shows confirmation and triggers the email (UC-P-05, UC-P-07).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Notification arrives before the passenger returns | Process it, confirm the booking, and show the confirmed state when the passenger arrives. |
| A2 | Passenger never returns to the site | Booking remains Payment Pending until reconciliation resolves it (FR-38, AC-14). |
| A3 | Payment verified after hold expiry | Apply the DQ-15 rule and record which rule was applied (FR-34). |
| A4 | Gateway offers several instruments | Show exactly the instruments enabled for the merchant account (FR-39, DQ-11). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Passenger cancels at the gateway | Booking moves to Failed, hold released, retry offered without re-entering details (FR-33, AC-09). |
| F2 | Attempt exceeds CP-02 | Treat as timeout, move to Failed, release hold, offer retry (FR-33). |
| F3 | Gateway returns a success page but validation fails | Do not confirm; keep Payment Pending; flag for reconciliation; show an honest status (AC-06). |
| F4 | Captured amount differs from booking total | Reject confirmation, flag the mismatch, and do not issue a ticket (FR-36, AC-03). |
| F5 | Duplicate capture detected | Issue no second ticket; refund the surplus under DQ-13 (FR-35, AC-10). |
| F6 | Duplicate gateway notification | Process idempotently; no extra ticket or refund (FR-31, AC-07). |
| F7 | Verified success followed by a failure notice | Keep the booking Confirmed, retain both events, raise an alert (FR-32, AC-08). |
| F8 | Gateway unreachable | Fail closed: no confirmation, no ticket, clear retry message (NFR-20, AC-19). |

**Acceptance criteria**

- **AC-P-04.1** Given a verified successful capture, when validation completes, then the
  booking is Confirmed and exactly one ticket per passenger is issued (AC-11).
- **AC-P-04.2** Given a browser return without server-to-server success, when the passenger
  lands on the site, then no ticket is issued and the status states confirmation is in progress
  (AC-06).
- **AC-P-04.3** Given a failed attempt, when the passenger retries, then traveller details are
  preserved and a new transaction reference is used (AC-09).
- **AC-P-04.4** Given the same success notification delivered three times, when all are
  processed, then one ticket and one payment record exist (AC-07).

---

### UC-P-05 — Receive and retrieve the ticket

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-18 | As a passenger, I want my ticket by email immediately after payment, so that I can travel without collecting anything. | Ready |
| US-P-19 | As a passenger, I want to download my ticket again later, so that a lost or deleted email does not stop my journey. | Ready |
| US-P-20 | As a passenger, I want my ticket to be checkable at boarding, so that staff can confirm it is genuine. | Blocked (DQ-07) |
| US-P-21 | As a passenger, I want to re-send the ticket to myself, so that I can recover it on another device. | Ready |

**Preconditions**

1. Booking is Confirmed through a verified payment.
2. Ticket format is defined (DQ-07).
3. Email provider is configured (DQ-21).

**Main success flow**

1. System issues one ticket per passenger (FR-40).
2. Ticket shows reference, passenger name, service, travel date and departure time, origin,
   destination, class, seat or berth where assigned, amount paid, issue time, and verification
   code (FR-42).
3. System emails the ticket or a secure link to it (FR-54).
4. Passenger opens the email or signs in and downloads the ticket.
5. At boarding, the verification code is checked server-side (FR-43).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Email fails | Ticket remains retrievable by account or reference plus contact detail (FR-44, AC-12). |
| A2 | Passenger requests a re-send | Send again within rate limits and record the request (FR-45). |
| A3 | Passenger has no account (guest) | Retrieve using booking reference plus the purchase contact detail (FR-44). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Email hard-bounces | Record the bounce, suppress the address, keep the ticket retrievable, and surface the failure to the Operator role (FR-58, AC-12). |
| F2 | Passenger supplies wrong contact detail | Deny retrieval without revealing whether the booking exists. |
| F3 | Verification code does not resolve | Treat the ticket as invalid and direct the passenger to the Operator role. |
| F4 | Ticket requested after CP-17 | Explain that the ticket is no longer available online and state the alternative. |

**Acceptance criteria**

- **AC-P-05.1** Given a Confirmed booking, when the passenger retrieves the ticket, then every
  field in FR-42 is present and the verification code resolves to that passenger (AC-11).
- **AC-P-05.2** Given a hard-bounced confirmation email, when the passenger retrieves with
  reference and contact detail, then the ticket is shown and downloadable (AC-12).
- **AC-P-05.3** Given a booking reference and a wrong contact detail, when retrieval is
  attempted, then access is denied and no booking data is disclosed.

---

### UC-P-06 — Cancel a booking and obtain a refund

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-22 | As a passenger, I want to see whether my booking can be cancelled and what I would get back, so that I can decide with full information. | Blocked (DQ-08) |
| US-P-23 | As a passenger, I want to cancel and receive the refund to my original instrument, so that I do not have to chase the money. | Blocked (DQ-08, DQ-13) |
| US-P-24 | As a passenger travelling in a group, I want to cancel only some travellers, so that the rest can still travel. | Blocked (DQ-08) |
| US-P-25 | As a passenger whose train was cancelled by the railway, I want the applicable remedy applied automatically, so that I do not have to claim it. | Blocked (DQ-08) |
| US-P-26 | As a passenger, I want to track my refund status, so that I know when to expect the money. | Ready |

**Preconditions**

1. Booking is Confirmed.
2. CP-05 and CP-06 are configured from the approved refund policy.
3. Refund execution mode is fixed (DQ-13).

**Main success flow**

1. Passenger opens the booking and requests cancellation.
2. System evaluates eligibility from CP-05 and shows the rule and the computed refund before
   confirmation (FR-46, FR-47, AC-15).
3. Passenger confirms.
4. System moves the booking to Cancelled and releases the inventory units.
5. System submits the refund through the chosen mechanism (FR-48).
6. Refund moves through Requested, Approved, Processing, Completed (FR-51).
7. Passenger is notified at each terminal state (FR-51).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Partial cancellation permitted | Cancel selected passengers only; booking becomes Partially Refunded; others unaffected (FR-49). |
| A2 | Railway cancels the service | Apply the DQ-08 rule to all affected bookings and record the origin as the railway operator (FR-50). |
| A3 | Refund requires approval | Hold the refund in Requested until an authorised Admin approves (FR-77, DQ-13). |
| A4 | Passenger cancels within the hold window before payment | No refund is needed; simply release the hold. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Cancellation not permitted by CP-05 | Show the rule and the reason; do not offer cancellation. |
| F2 | Refund would exceed captured amount | Reject and flag; never allow the ledger to go negative (FR-52, AC-16). |
| F3 | Gateway refund call fails | Mark Failed, surface to the Operator role, and do not retry indefinitely (FR-53). |
| F4 | Booking already refunded | Reject the duplicate request idempotently. |
| F5 | Inventory release fails after cancellation | Retry release; alert if the unit remains held beyond CP-01. |

**Acceptance criteria**

- **AC-P-06.1** Given an eligible booking, when cancellation is requested, then the rule and
  refund amount are shown before confirmation and no refund exceeds the captured amount
  (AC-15).
- **AC-P-06.2** Given a partially cancelled booking, when one passenger is cancelled, then the
  remaining passengers keep valid tickets and the booking is Partially Refunded (FR-49).
- **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted,
  then it is rejected and existing records are unchanged (AC-16).

---

### UC-P-07 — Manage profile and notifications

**Stories**

| ID | Story | Status |
|---|---|---|
| US-P-27 | As a passenger, I want to update my contact details, so that my tickets reach me. | Ready |
| US-P-28 | As a passenger, I want to confirm a new email address before it is used, so that a typo does not cost me my ticket. | Ready |
| US-P-29 | As a passenger, I want the booking confirmation and any refund outcome by email, so that I have a record without logging in. | Ready |
| US-P-30 | As a passenger, I want to resend a missing confirmation, so that I can recover without contacting support. | Ready |

**Preconditions**

1. Passenger is authenticated, or holds a guest booking reference.
2. Email provider is configured and the sending domain is verified.

**Main success flow**

1. Passenger opens profile settings and edits contact details.
2. System validates format and, for an email change, sends a confirmation to the new address.
3. Passenger confirms; the new address becomes active.
4. Booking and refund events trigger the notifications defined in DQ-20.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Confirmation not received | Passenger triggers a resend, subject to rate limits (FR-45). |
| A2 | Passenger changes phone only | Apply immediately after format validation. |
| A3 | Guest booking | Notifications go to the contact detail captured at purchase; the guest cannot edit it after issue. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | New address bounces | Keep the old address active and tell the passenger the change did not complete. |
| F2 | Email provider unavailable | Queue and retry; the booking is unaffected (FR-56, AC-13). |
| F3 | Address is on the suppression list | Inform the passenger that delivery is blocked and offer an alternative retrieval path. |

**Acceptance criteria**

- **AC-P-07.1** Given an email change, when the new address is not confirmed, then the old
  address remains the delivery address (FR-12).
- **AC-P-07.2** Given the email provider is down, when a booking is confirmed, then the booking
  succeeds, the send is queued, and the failure is visible to the Operator role (AC-13).
- **AC-P-07.3** Given a confirmation email, when it is inspected, then it contains no full
  identity document number and no payment instrument detail (FR-60).

---

## 4. Admin stories and use cases

### UC-A-01 — Manage services, schedules, fares, and quotas

**Stories**

| ID | Story | Status |
|---|---|---|
| US-A-01 | As an admin, I want to maintain stations, routes, and services, so that passengers can search and book the correct journeys. | Blocked (DQ-23) |
| US-A-02 | As an admin, I want to set fares per service and class, so that the amount charged matches the approved tariff. | Blocked (DQ-23) |
| US-A-03 | As an admin, I want every fare change recorded with author and previous value, so that a disputed price can be explained. | Blocked (DQ-23) |
| US-A-04 | As an admin, I want to allocate quotas without exceeding capacity, so that inventory cannot be oversold by configuration. | Blocked (DQ-10, DQ-23) |

**Preconditions**

1. Admin is authenticated and holds the Admin role.
2. DQ-23 confirms that catalogue management is in this system.
3. Capacity per service is known.

**Main success flow**

1. Admin creates or edits a service with route, stopping pattern, dates, and classes.
2. Admin sets fares per class with an effective date.
3. System validates that the change does not exceed capacity or contradict existing inventory.
4. System saves the change, records author, timestamp, and previous value (FR-63, FR-68).
5. New bookings use the new values from the effective date; confirmed bookings are untouched
   (FR-62, NFR-26).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Change applies to future dates only | Apply from the effective date; leave earlier services unchanged. |
| A2 | Admin corrects a fare immediately | Allow with an effective timestamp of now; audit both values. |
| A3 | Quota reduction would strand existing bookings | Reject the change or require an explicit override with a reason; never invalidate confirmed tickets. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Quota allocation exceeds capacity | Reject with the capacity figure (FR-64). |
| F2 | Fare overlaps an existing effective period | Reject or require a clear resolution; do not silently pick one. |
| F3 | Schedule edit would alter a confirmed booking | Block the retroactive effect and explain which bookings are affected. |
| F4 | Unauthorised user attempts the change | Deny server-side and record a security event (NFR-09). |

**Acceptance criteria**

- **AC-A-01.1** Given a fare change effective tomorrow, when a booking is made today, then the
  old fare applies and the booking records the fare version in force (NFR-26, AC-21).
- **AC-A-01.2** Given a quota above capacity, when it is saved, then the change is rejected
  (FR-64).
- **AC-A-01.3** Given any fare change, when the audit trail is queried, then author, time,
  previous value, and new value are present (AC-18).

---

### UC-A-02 — Administer bookings and refunds

**Stories**

| ID | Story | Status |
|---|---|---|
| US-A-05 | As an admin, I want to find any booking and see its full history, so that I can answer a passenger or investigate a problem. | Ready |
| US-A-06 | As an admin, I want to issue a refund manually with a recorded reason, so that exceptions can be resolved when automation fails. | Blocked (DQ-13) |
| US-A-07 | As an admin, I want to perform a controlled repair on a stuck booking, so that a passenger is not left in limbo. | Ready |
| US-A-08 | As an admin, I want repairs and refunds attributed to me with a reason, so that the action is defensible in an audit. | Ready |

**Preconditions**

1. Admin or Operator holds the appropriate role.
2. The booking exists and is in a state that permits the action.

**Main success flow**

1. Admin searches by reference, email, or phone and opens the booking (FR-71).
2. Admin reviews state history, payment attempts, and notification history (FR-61).
3. For a repair, Admin supplies a mandatory reason and confirms (FR-73).
4. System applies the change, attributes it to the user, and records it separately from
   system-driven transitions (FR-68, AC-22).
5. For a refund, the amount and reason are recorded and the refund enters the normal lifecycle
   (FR-65, FR-51).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Booking is Confirmed and passenger requests goodwill refund | Apply policy from CP-06; if outside policy, require explicit authorisation. |
| A2 | Refund needs second approval | Remain Requested until a different Admin approves (FR-77). |
| A3 | Booking stuck because gateway never responded | Reconciliation resolves it first; manual repair only if reconciliation cannot (FR-38). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Repair would confirm without verified payment | Refuse; a manual override must not bypass FR-30 without an explicit, audited exception. |
| F2 | Refund exceeds captured amount | Reject (FR-52). |
| F3 | Reason omitted | Reject the action; reason is mandatory (FR-73). |
| F4 | Operator attempts an Admin-only action | Deny server-side (NFR-09, FR-79). |

**Acceptance criteria**

- **AC-A-02.1** Given a booking in Payment Pending, when an authorised user repairs it, then a
  reason is required, the actor is recorded, and the history distinguishes the repair from
  system transitions (AC-22).
- **AC-A-02.2** Given a manual refund, when it is saved, then it appears in the refund ledger
  and counts toward the captured-amount ceiling (FR-52).
- **AC-A-02.3** Given an Operator without refund authority, when a refund is attempted, then it
  is denied and logged.

---

### UC-A-03 — Manage users, roles, and policy parameters

**Stories**

| ID | Story | Status |
|---|---|---|
| US-A-09 | As an admin, I want to assign one of the three roles to a user, so that access matches responsibility. | Ready |
| US-A-10 | As an admin, I want to remove access promptly, so that a departing staff member cannot act on bookings. | Ready |
| US-A-11 | As an admin, I want to change policy parameters such as hold duration and purchase limits, so that operations can adapt without a deployment. | Conditional (CP values) |
| US-A-12 | As an admin, I want every parameter change effective-dated and audited, so that past bookings remain explainable. | Ready |
| US-A-13 | As an admin, I want the system to refuse a fourth role, so that the agreed access model cannot drift. | Ready |

**Preconditions**

1. Admin is authenticated and holds the Admin role.
2. The parameter to change exists in the register (SRS §0.5).

**Main success flow**

1. Admin opens user management, selects a user, and assigns Passenger, Operator, or Admin.
2. System records the assignment with actor and time.
3. Admin opens configuration and changes a parameter with an effective date.
4. System validates the value against its permitted range.
5. System audits the change and applies it from the effective date (FR-70, AC-21).

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Access revoked | Remove the role immediately; active sessions are invalidated (FR-78). |
| A2 | Parameter changed during peak | Apply from the effective date; in-flight bookings keep the value captured at creation (NFR-26). |
| A3 | Admin changes their own role | Permit only if another Admin remains; otherwise refuse to avoid lockout. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Attempt to create a fourth role | Reject (FR-79). |
| F2 | Parameter value outside permitted range | Reject with the allowed range. |
| F3 | Last Admin attempts to remove their own Admin role | Refuse and explain. |
| F4 | Unauthorised user attempts role assignment | Deny and log (FR-76, NFR-09). |

**Acceptance criteria**

- **AC-A-03.1** Given a role assignment, when it is saved, then only Passenger, Operator, or
  Admin is accepted and the change is audited (FR-76, FR-79).
- **AC-A-03.2** Given a parameter change effective today, when a new booking is created, then
  the new value applies and the booking records it (AC-21).
- **AC-A-03.3** Given access is revoked, when the user next acts, then the session is no longer
  valid (FR-78).

---

### UC-A-04 — Report, reconcile, and audit

**Stories**

| ID | Story | Status |
|---|---|---|
| US-A-14 | As an admin, I want sales, refund, and occupancy reports for a date range, so that I can report performance. | Ready |
| US-A-15 | As an admin, I want to match gateway settlements to bookings, so that I can prove revenue and find discrepancies. | Ready |
| US-A-16 | As an admin, I want a list of unmatched payments with reasons, so that I can resolve exceptions systematically. | Ready |
| US-A-17 | As an admin, I want an immutable audit trail, so that I can defend any decision to an auditor. | Ready |

**Preconditions**

1. Bookings and payments exist for the period.
2. Settlement data is available from the gateway (DQ-14).
3. Admin or Operator holds report access.

**Main success flow**

1. Admin selects a date range and report type.
2. System produces bookings, captured revenue, refunds, and occupancy per service (FR-66).
3. System matches verified payments and refunds to settlement lines (FR-67).
4. Unmatched items are listed with a reason.
5. Admin exports the report in a machine-readable format.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Settlement file not yet available | Show the report as provisional and state the missing period. |
| A2 | Refund settled in a later cycle | Mark as in-flight, not unmatched. |
| A3 | Auditor requests history | Provide read-only audit query by reference, actor, and date (FR-69). |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Settlement total differs from system total | Show the delta and the affected bookings; do not adjust records to force a match. |
| F2 | Duplicate settlement line | Flag it; do not double-count revenue. |
| F3 | Report requested for an empty period | Return an empty, explicit result rather than an error. |
| F4 | Attempt to edit an audit entry | Deny at every layer (NFR-12, AC-18). |

**Acceptance criteria**

- **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs,
  then every verified payment and refund is matched or listed as an exception (AC-14).
- **AC-A-04.2** Given a mismatched settlement, when the report is produced, then the difference
  is shown and no source record is altered.
- **AC-A-04.3** Given any audit query, when results are returned, then entries cannot be edited
  or deleted by any role (AC-18).

---

## 5. Ticket Inspector stories and use cases

> **Status: Blocked.** Everything in this section depends on RQ-01 (role binding), RQ-02
> (validation in scope), and DQ-07 (ticket format). The stories are written so that they can be
> accepted quickly once those are answered, but no fourth role is assumed.

### UC-T-01 — Validate a ticket at boarding

**Stories**

| ID | Story | Status |
|---|---|---|
| US-T-01 | As a ticket inspector, I want to scan or enter a ticket's verification code, so that I can confirm it is genuine without trusting the printed document. | Blocked (DQ-07, RQ-01) |
| US-T-02 | As a ticket inspector, I want to see the journey, class, and passenger name on a valid ticket, so that I can check the person is on the right train. | Blocked (RQ-04) |
| US-T-03 | As a ticket inspector, I want a clear invalid result with a reason, so that I can act without guessing. | Blocked (DQ-07) |
| US-T-04 | As a ticket inspector, I want to work when the network is down, so that boarding is not delayed by connectivity. | Blocked (RQ-06) |

**Preconditions**

1. Ticket format and validation method are defined (DQ-07).
2. The inspector has an authenticated device and the permission to validate (RQ-01, RQ-02).
3. The booking is Confirmed and the service is the one being boarded.

**Main success flow**

1. Inspector scans the ticket or enters the booking reference and verification code.
2. System resolves the code server-side and returns the booking, passenger, service, class,
   and travel date (FR-43).
3. Inspector compares the passenger and journey with the physical traveller and train.
4. System shows the ticket as valid.
5. Inspector admits the passenger.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Ticket is for a different service or date | Show valid-for-another-service with the actual details; inspector decides per policy. |
| A2 | Ticket already used | Show as already validated, with the time and location of first use (RQ-03). |
| A3 | Passenger has no printed ticket | Look up by booking reference plus passenger name. |
| A4 | Code unreadable | Allow manual entry of the code. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Code does not resolve | Show invalid, with no booking data disclosed. |
| F2 | Booking is Cancelled, Refunded, or Expired | Show the state and refuse admission under policy. |
| F3 | Duplicate scan of the same ticket | Show already validated; do not record a second boarding. |
| F4 | Network unavailable | Fall back to the offline rule in RQ-06; never show a stale "valid" as live. |
| F5 | Inspector lacks permission | Deny access and log the attempt. |

**Acceptance criteria**

- **AC-T-01.1** Given a Confirmed ticket, when the code is validated, then the response includes
  booking reference, passenger name, service, travel date, class, and a valid result (FR-42,
  FR-43).
- **AC-T-01.2** Given a forged or altered code, when it is validated, then the result is invalid
  and no booking data is returned.
- **AC-T-01.3** Given a Cancelled booking, when its code is validated, then the result states
  the booking is not valid for travel.

---

### UC-T-02 — Record boarding and handle an invalid ticket

**Stories**

| ID | Story | Status |
|---|---|---|
| US-T-05 | As a ticket inspector, I want to record that a ticket has been used, so that the same ticket cannot be reused on another journey. | Blocked (RQ-03 — **no requirement exists**) |
| US-T-06 | As a ticket inspector, I want to flag a suspected invalid or duplicated ticket with a note, so that the case can be reviewed later. | Blocked (RQ-03, RQ-07) |
| US-T-07 | As a ticket inspector, I want to see how many passengers on my service have boarded, so that I can reconcile the manifest. | Blocked (RQ-05) |

**Preconditions**

1. Validation (UC-T-01) has returned a result.
2. Boarding-record semantics are defined (RQ-03).
3. Inspector is assigned to the service (RQ-05).

**Main success flow**

1. Inspector validates a ticket.
2. Inspector records boarding for the passenger or the whole booking.
3. System stores the boarding event with time, service, and inspector identity.
4. System updates the manifest count.
5. On a later scan, the ticket shows as already used.

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Group booking | Record boarding for selected passengers only. |
| A2 | Passenger boards at an intermediate stop | Record the actual boarding point if policy requires it. |
| A3 | Inspector flags an issue | Create a reviewable note linked to the booking; do not alter the ticket. |

**Failure scenarios**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Boarding recorded twice for one passenger | Store one boarding event; the second attempt is idempotent. |
| F2 | Boarding recorded after departure | Reject or mark as late, per policy (RQ-03). |
| F3 | Inspector records against the wrong service | Prevent by binding the inspector's session to the assigned service. |
| F4 | Flag submitted without a note | Reject; a note is mandatory for a flag. |

**Acceptance criteria**

- **AC-T-02.1** Given a validated ticket, when boarding is recorded, then one boarding event
  exists with time, service, and inspector, and a repeat attempt creates no second event.
- **AC-T-02.2** Given an already-used ticket, when it is validated again, then it shows as used
  with the first boarding details.
- **AC-T-02.3** Given a flag without a note, when it is submitted, then it is rejected.

---

## 6. Identified missing workflows

These are behaviours the requirements do not currently cover. Each needs a decision before it
can become a story.

| ID | Missing workflow | Why it matters | Affected documents |
|---|---|---|---|
| G-01 | **Operator-role stories are absent.** The approved third role (Operator) has no stories in this document, although SRS FR-71…FR-74 define its functions. | The support and repair path is the most-used operational workflow and is currently undocumented at story level. | 02 §2.9, 03 §4 |
| G-02 | **Boarding/usage is not a requirement.** Nothing defines whether a ticket is marked used, when, or by whom. | Without it, the same ticket can be presented repeatedly, and no-show refund rules cannot be enforced. | 02 (new FR), 03 UC-T-02 |
| G-03 | **Ticket Inspector has no requirement at all.** FR-79 forbids a fourth role, and no FR grants validation access. | The actor exists in this brief but not in the approved requirement set. | 01 D11, 02 FR-79 |
| G-04 | **Ticket modification and rebooking are not defined.** FR-26 mentions modification but no FR defines it. | Passengers commonly need to change date or class; today the only path is cancel and rebook, which may cost them a refund fee. | 02 (new FR) |
| G-05 | **Reconciliation exception handling has no workflow.** FR-67 lists unmatched items; nothing says who resolves them or how. | Unmatched payments become stranded money and support tickets. | 02 §2.8, 03 UC-A-04 |
| G-06 | **Chargebacks and disputes are not covered by any FR.** Business challenge B5 is unaddressed. | The business has no defined response when a cardholder disputes a charge. | 02 (new FR), 01 §8 |
| G-07 | **Account deletion and data-subject requests are not covered.** NFR-11 defines retention but not erasure on request. | Legal exposure if a passenger asks for deletion. | 02 NFR-11 |
| G-08 | **No-show handling is undefined.** No FR states what happens to a passenger who never boards. | Affects refund eligibility and manifest accuracy. | 02 (new FR), RQ-03 |
| G-09 | **Fare-change impact on already-held bookings is unspecified.** NFR-26 covers confirmed bookings only. | A hold created before a fare change may be charged the wrong amount. | 02 NFR-26 |
| G-10 | **Waitlist or sold-out handling is undefined** beyond "show unavailable" (DQ-09). | Demand exceeding supply is the normal peak case. | 01 Q9, 02 FR-05 |
| G-11 | **Inspector device provisioning and shift assignment are undefined.** | An inspector cannot be trusted with a shared generic login. | 03 UC-T-02 |
| G-12 | **Notification preference management is undefined.** FR-59 covers language, not opt-in or channel choice. | Passengers cannot reduce or redirect messages. | 02 FR-55, FR-59 |

---

## 7. Questions requiring your decision

| ID | Question | Why it blocks | Options |
|---|---|---|---|
| **RQ-01** | **Is Ticket Inspector a fourth role, a permission inside Operator, or an external actor?** | It directly contradicts FR-79 and D11. Every story in §5 is blocked until answered. | A: fourth role, amend FR-79. B: Operator permission set. C: outside the system. |
| **RQ-02** | **Does ticket validation happen inside this system at all?** (DQ-07) | If validation is a station-side offline check, UC-T-01 is out of scope and its stories are deleted. | In-system scan; PNR lookup by staff; offline signed artefact; none. |
| **RQ-03** | **Must boarding be recorded, and does it affect refunds or no-shows?** | No requirement exists (G-02, G-08). | Record and block reuse; record for reporting only; do not record. |
| **RQ-04** | **What passenger data may an inspector see?** | Privacy exposure; FR-60 forbids identity numbers in email but says nothing about inspector screens. | Name and journey only; name plus partial ID; full record. |
| **RQ-05** | **Does an inspector need a service manifest and a shift assignment?** | Determines whether inspector sessions are bound to a service (G-11). | Yes with assignment; manifest read-only; no manifest. |
| **RQ-06** | **Is offline validation required?** | Changes the ticket artefact and the validation design materially. | Online only; offline with signed cache; offline with printed fallback. |
| **RQ-07** | **Who reviews a flagged ticket, and what can they do?** | A flag with no owner is a dead end. | Operator reviews; Admin reviews; no review, note only. |
| **RQ-08** | **Should Operator-role stories be added to this document?** | The third approved role is currently undocumented at story level (G-01). | Add a full Operator section; fold into Admin; defer. |
| **RQ-09** | **Is ticket modification or rebooking in scope for v1?** | Without it, every change is cancel-and-rebook (G-04). | In scope; defer to v2; never. |
| **RQ-10** | **Who owns chargeback response, and is it in scope?** | No requirement exists (G-06); money and evidence obligations are real. | Admin handles manually; build a workflow; out of scope. |

---

## 8. Traceability summary

| Use case | SRS requirements | SRS acceptance criteria | Stories | Status |
|---|---|---|---|---|
| UC-P-01 | FR-01…FR-07 | AC-01, AC-02 | 3 | Ready |
| UC-P-02 | FR-08…FR-15 | AC-17 | 6 | Blocked |
| UC-P-03 | FR-16…FR-26 | AC-03, AC-04, AC-05 | 4 | Conditional |
| UC-P-04 | FR-27…FR-39 | AC-06…AC-10, AC-19 | 4 | Ready |
| UC-P-05 | FR-40…FR-45 | AC-11, AC-12 | 4 | Blocked |
| UC-P-06 | FR-46…FR-53 | AC-15, AC-16 | 5 | Blocked |
| UC-P-07 | FR-10…FR-12, FR-54…FR-60 | AC-13 | 4 | Ready |
| UC-A-01 | FR-62…FR-64 | AC-21 | 4 | Blocked |
| UC-A-02 | FR-61, FR-65, FR-73 | AC-22 | 4 | Ready |
| UC-A-03 | FR-70, FR-76, FR-79 | AC-21 | 5 | Ready |
| UC-A-04 | FR-66…FR-69 | AC-14, AC-18 | 4 | Ready |
| UC-T-01 | FR-41, FR-43; **no inspector FR** | AC-11 | 4 | Blocked |
| UC-T-02 | **No FR — G-02** | — | 3 | Blocked |

**Coverage:** 73 of 79 functional requirements are referenced by at least one use case. The
six uncovered requirements are FR-71, FR-72, FR-74 (Operator functions, gap G-01) and
FR-75, FR-77, FR-78 (access-control rules, covered indirectly by AC-17 and AC-A-03.3).

---

## 9. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial stories and use cases for Passenger, Admin, and Ticket Inspector; 13 use cases, 54 stories, role-permission matrix, 12 gaps, 10 open questions | Product Analysis |

**Approval required from:** business owner (RQ-01…RQ-10, refund policy), operations (inspector
process, support model), and legal (passenger data visible to inspectors) before version 1.0.
