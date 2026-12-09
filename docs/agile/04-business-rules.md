# 04 — Railway Business Rules

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-29
**Prepared by:** Senior Railway Domain Analyst / Backend Architect
**Inputs:** `01-project-discovery.md` rev 1.2, `02-requirements.md` v0.3, `03-user-stories.md` v0.1

---

## 0. Document control

### 0.1 What this document does

It defines the domain model and the mechanics of booking: how stations, routes, services,
segments, seats, fares, holds, bookings, payments, tickets, and refunds relate, and how
concurrent reservations are prevented from double-selling.

### 0.2 What this document does not do

It does **not** set commercial or policy values. Every rule that requires a business decision
is listed in §13 with an identifier (`BR-nn`), and nothing there is assumed. Where a
mechanical rule is stated without a `BR` reference, it follows from correctness, not from
commercial preference.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **Fixed** | Follows from correctness or from an approved requirement. Not negotiable. |
| **Proposed** | A recommended mechanism awaiting approval. Marked as such. |
| **Blocked** | Cannot be finalised until the referenced decision is made. |

### 0.4 Key open decisions referenced

| Ref | Question |
|---|---|
| DQ-02 | Authoritative inventory source |
| DQ-03 | Segment-based selling |
| DQ-06 | Prepaid only vs reservation |
| DQ-08 | Refund and cancellation policy |
| DQ-09 | Overbooking, waitlist, or hard stop |
| DQ-10 | Seat assignment and quotas |
| DQ-15 | Payment success after hold expiry |
| A3 | Currency and domestic-only assumption |

---

## 1. Domain model overview

```mermaid
erDiagram
    STATION ||--o{ ROUTE_STOP : "appears at"
    ROUTE ||--o{ ROUTE_STOP : "ordered stops"
    ROUTE ||--o{ SERVICE : "instantiated as"
    TRAIN ||--o{ SERVICE : "operates"
    SERVICE ||--o{ STOP_TIME : "scheduled stops"
    STATION ||--o{ STOP_TIME : "served at"
    SERVICE ||--o{ COACH : "composed of"
    COACH ||--o{ SEAT : "contains"
    SERVICE ||--o{ SEAT_LEG : "scopes"
    SEAT ||--o{ SEAT_LEG : "occupancy"
    SERVICE ||--o{ FARE : "priced by"
    BOOKING ||--o{ PASSENGER : "contains"
    BOOKING ||--o{ PAYMENT : "paid by"
    BOOKING ||--o{ TICKET : "issues"
    PASSENGER ||--|| TICKET : "holds"
    PAYMENT ||--o{ REFUND : "reversed by"
    BOOKING ||--o{ AUDIT_ENTRY : "recorded in"
```

### 1.1 Entity summary

| Entity | Represents | Key fields (conceptual) |
|---|---|---|
| **Station** | A physical stop | code, name, location |
| **Route** | An ordered path between terminals | route code, ordered stops, cumulative distance |
| **RouteStop** | One stop within a route | route, station, sequence, offset |
| **Train** | A physical train identity | train number, name, default composition |
| **Service** | A dated run of a route | service id, route, train, service date, status |
| **StopTime** | A scheduled stop of a service | service, sequence, station, arrival, departure, day offset |
| **Segment** | The leg between two consecutive stops | derived: service, from sequence, to sequence |
| **Coach** | A carriage on a service | service, coach code, class, seat count |
| **Seat** | A sellable place in a coach | coach, seat number, berth type |
| **SeatLeg** | Occupancy of one seat on one segment | service, seat, segment index, state, holder, expiry |
| **Fare** | Price for a class over a station pair | service or route, class, from, to, amount, version |
| **Booking** | One purchase | reference, purchaser, service, from, to, state, total |
| **Passenger** | A traveller in a booking | booking, name, age, gender, seat, ticket |
| **Payment** | One attempt to pay | booking, gateway txn, amount, state, validation |
| **Refund** | One reversal | payment, amount, state, reason, actor |
| **Ticket** | Evidence for one passenger | passenger, code hash, issued at, state |
| **AuditEntry** | Immutable record of a change | actor, action, entity, before, after, time |

---

## 2. Train, station, route, and schedule relationships

### 2.1 The four levels

| Level | Meaning | Changes how often |
|---|---|---|
| **Station** | A place trains stop | Rarely |
| **Route** | The ordered path and distances | Rarely |
| **Train** | The physical identity and default composition | Occasionally |
| **Service** | One dated run with actual times and composition | Per date |

A **service** is the unit everything sells against. It is identified by route, service date,
and departure time. Two runs of the same train on different dates are different services and
have independent inventory.

### 2.2 Structural rules

| ID | Rule | Status |
|---|---|---|
| DM-01 | A route has at least two stops and a strictly increasing sequence. | Fixed |
| DM-02 | Consecutive route stops must be distinct stations. | Fixed |
| DM-03 | A service references exactly one route and one train. | Fixed |
| DM-04 | Stop times within a service are strictly increasing in departure order. | Fixed |
| DM-05 | A service's stop set must match its route's stop set unless an explicit skip-stop variant is approved. | Proposed |
| DM-06 | A service inherits fares from its route unless service-specific fares exist. | Proposed |
| DM-07 | A train's default composition may be overridden per service, and the override is versioned. | Proposed |

### 2.3 Service identity

A service is uniquely identified by `(routeId, serviceDate, scheduledDeparture)`. This matters
because the same train can run twice a day and because a service date is not the same as a
calendar date for overnight trains (§4).

---

## 3. Intermediate stops and journey segments

### 3.1 Segment definition

Stops are numbered `0..n`. Segment `j` is the leg from stop `j-1` to stop `j`, for
`j = 1..n`. A journey from stop `a` to stop `b` (with `a < b`) occupies segments
`a+1 .. b`.

A seat occupied on segments `1..2` is free on segment `3`. This is what makes segment-based
selling possible (DQ-03).

### 3.2 Worked example

Route: Dhaka (0) → Biman (1) → Chattogram (2) → Cox's Bazar (3).

| Segment | From | To |
|---|---|---|
| 1 | Dhaka | Biman |
| 2 | Biman | Chattogram |
| 3 | Chattogram | Cox's Bazar |

| Journey | Stops | Occupied segments |
|---|---|---|
| Dhaka → Chattogram | 0 → 2 | 1, 2 |
| Biman → Cox's Bazar | 1 → 3 | 2, 3 |
| Dhaka → Cox's Bazar | 0 → 3 | 1, 2, 3 |
| Chattogram → Cox's Bazar | 2 → 3 | 3 |

Seat S1 sold Dhaka → Chattogram (segments 1, 2) can still be sold Chattogram → Cox's Bazar
(segment 3) on the same service. It cannot be sold Biman → Cox's Bazar, because segment 2
overlaps.

### 3.3 Segment rules

| ID | Rule | Status |
|---|---|---|
| SG-01 | A journey is defined by an origin stop and a destination stop with origin before destination. | Fixed |
| SG-02 | Occupancy is tracked per segment, not per whole route. | Blocked (DQ-03) |
| SG-03 | Two journeys overlap if their segment sets intersect. | Fixed |
| SG-04 | A seat is available for a journey only if every segment in the journey is free. | Fixed |
| SG-05 | Same-station origin and destination is invalid. | Fixed |
| SG-06 | Reverse-direction journeys are separate services, not negative segments. | Proposed |

**If DQ-03 rejects segment selling:** occupancy collapses to one unit per seat per service,
`segmentIndex` is fixed at `1`, and the model still works. The design degrades gracefully;
it does not need to be rebuilt.

---

## 4. Departure and arrival rules

### 4.1 Service date versus departure date

An overnight service departing 23:30 and arriving 06:10 the next day belongs to one **service
date**. All inventory, fares, and bookings attach to the service date, not the calendar date
of each stop.

| Rule | Statement | Status |
|---|---|---|
| DR-01 | Every stop time stores an absolute UTC timestamp and a day offset from the service date. | Fixed |
| DR-02 | The service date is the local date of the first departure. | Proposed |
| DR-03 | Displayed times use the operating timezone, stored times are UTC. | Fixed |
| DR-04 | A journey spanning midnight keeps one service date and one booking. | Fixed |
| DR-05 | The operating timezone is a configuration value, not a hard-coded assumption. | Fixed (A3 pending) |

### 4.2 Boarding and alighting

| Rule | Statement | Status |
|---|---|---|
| DR-06 | Boarding is permitted only at the ticketed origin stop. | Blocked (BR-06) |
| DR-07 | Alighting before the ticketed destination is permitted but does not create a refund. | Blocked (BR-07) |
| DR-08 | A boarding cut-off exists before departure. | Blocked (BR-05) |
| DR-09 | A passenger who misses the train is a no-show, governed by BR-40. | Blocked (BR-40) |

### 4.3 Disruption

| Rule | Statement | Status |
|---|---|---|
| DR-10 | A cancelled service stops selling immediately and triggers the operator-cancellation remedy. | Blocked (DQ-08) |
| DR-11 | A delayed service does not change inventory or ticket validity. | Fixed |
| DR-12 | A partially cancelled service (short turn) requires an explicit segment-level decision. | Blocked (BR-39) |

---

## 5. Coach and seat allocation

### 5.1 Composition

A service has coaches; a coach has seats. Composition is per service, because the same train
may run with different carriages.

| Rule | Statement | Status |
|---|---|---|
| CS-01 | A seat belongs to exactly one coach and one service. | Fixed |
| CS-02 | Seat numbers are unique within a coach. | Fixed |
| CS-03 | A coach has one travel class; mixed-class coaches are not modelled. | Proposed |
| CS-04 | Seat layout is presentation data and must not affect allocation logic. | Fixed |
| CS-05 | Berth or seat preference (window, lower, aisle) is an attribute, not a separate inventory. | Proposed |

### 5.2 Assigned versus unassigned

Two models are possible and DQ-10 decides:

| Model | Inventory unit | Availability query | Trade-off |
|---|---|---|---|
| **Assigned seating** | One seat per segment | Find seats free on all segments | Exact seat control; heavier writes |
| **Class quota** | Counter per class per segment | Remaining counter | Simple and fast; no seat guarantee |
| **Hybrid** | Seats for reserved classes, counters for general | Both | Most flexible, most complex |

The architecture supports all three. The model below describes assigned seating, because it is
the stricter case; the counter model is a simplification of it.

### 5.3 Quotas

| Rule | Statement | Status |
|---|---|---|
| CS-06 | A quota limits how many units of a class may be sold for a segment range. | Blocked (BR-11) |
| CS-07 | Quota consumption is decremented at hold time, not at payment. | Proposed |
| CS-08 | Quota release on expiry or cancellation is automatic. | Fixed |
| CS-09 | A quota may never exceed the physical capacity of the service. | Fixed |

---

## 6. Seat availability for overlapping segments

### 6.1 The occupancy model

One document per `(service, seat, segment)`:

| Field | Meaning |
|---|---|
| `serviceId` | The dated run |
| `seatId` | The physical seat |
| `segmentIndex` | 1..n |
| `state` | `held` or `sold` |
| `holderId` | Booking id |
| `expiresAt` | Set only for holds |

A **unique index** on `(serviceId, seatId, segmentIndex)` is the hard guarantee. Application
checks can race; this index cannot.

### 6.2 Availability matrix example

Seat S1 on a 3-segment service:

| Segment | State | Holder |
|---|---|---|
| 1 | sold | BK-1001 |
| 2 | sold | BK-1001 |
| 3 | held | BK-1002 until 10:15 |

Availability:

| Journey | Segments | Available? |
|---|---|---|
| Dhaka → Biman | 1 | No |
| Biman → Chattogram | 2 | No |
| Chattogram → Cox's Bazar | 3 | No while the hold is live |
| Dhaka → Chattogram | 1, 2 | No |
| Biman → Cox's Bazar | 2, 3 | No |

At 10:16, if BK-1002 has not paid, segment 3 is released and Chattogram → Cox's Bazar becomes
available.

### 6.3 Allocation algorithm (conceptual)

1. Resolve the journey to its segment set.
2. Query candidate seats in the requested class, excluding any seat with an occupancy record
   on any of those segments whose hold has not expired.
3. Start a transaction.
4. For each candidate seat, attempt to insert one occupancy record per segment, all with the
   same holder and the same expiry.
5. If any insert violates the unique index, the whole transaction aborts; move to the next
   candidate.
6. On success, create the booking in `Held` and commit.
7. If no candidate succeeds, return a conflict — never a partial hold.

**Partial holds are forbidden.** A booking either holds every segment for every passenger or
holds nothing.

### 6.4 Concurrency and double-booking prevention

```mermaid
sequenceDiagram
    autonumber
    participant A as Request A
    participant B as Request B
    participant DB as MongoDB

    A->>DB: Begin transaction
    B->>DB: Begin transaction
    A->>DB: Read conflicts for seat S1, segments 1-2
    B->>DB: Read conflicts for seat S1, segments 1-2
    Note over A,B: Both see no conflict
    A->>DB: Insert seat-legs (S1, 1) and (S1, 2)
    B->>DB: Insert seat-legs (S1, 1) and (S1, 2)
    DB-->>B: Duplicate key on unique index
    DB-->>A: Commit
    B->>DB: Rollback
    A-->>A: Hold created
    B-->>B: 409 unavailable
```

**Defence in depth, in order:**

| Layer | Mechanism | What it prevents |
|---|---|---|
| 1 | Availability query excludes taken seats | Most conflicts, cheaply |
| 2 | Multi-document transaction | Partial holds |
| 3 | Unique index on `(service, seat, segment)` | Two winners under a race |
| 4 | Idempotency key on booking creation | Duplicate bookings from retries |
| 5 | Hold expiry sweeper | Inventory trapped by abandonment |
| 6 | Reconciliation of booking versus occupancy | Drift after incidents |

Layers 1 and 2 are optimisation. **Layer 3 is the correctness guarantee.** Any design that
relies only on a read-then-write check is rejected.

### 6.5 Expired holds

A TTL index removes expired occupancy records eventually, but deletion is not immediate.
Therefore:

| Rule | Statement | Status |
|---|---|---|
| AV-01 | Availability queries must treat an expired hold as free even before deletion. | Fixed |
| AV-02 | A sweeper releases expired holds and marks bookings `Expired`. | Fixed |
| AV-03 | The sweeper is idempotent and safe to run concurrently. | Fixed |
| AV-04 | A seat released by expiry is immediately resellable. | Fixed |

---

## 7. Fare calculation

### 7.1 Components

| Component | Description | Status |
|---|---|---|
| Base fare | Price for the station pair and class | Required |
| Distance component | Alternative basis using cumulative distance | Blocked (BR-15) |
| Concession | Child, student, senior, freedom fighter, etc. | Blocked (BR-18) |
| Service charge | Platform or convenience fee | Blocked (BR-19) |
| Tax | Any applicable tax | Blocked (BR-21) |

### 7.2 Resolution order

1. Resolve the class for the journey.
2. Look up a station-pair fare for the exact origin and destination, if one exists.
3. Otherwise, sum segment fares or compute from distance, per the approved basis.
4. Apply concession rules to eligible passengers.
5. Add separately disclosed charges.
6. Round once, at the end, to the currency's minor unit.
7. Snapshot the fare version onto the booking.

### 7.3 Fare rules

| Rule | Statement | Status |
|---|---|---|
| FA-01 | The fare is computed server-side from the origin and destination, never from a client value. | Fixed |
| FA-02 | A fare change never alters an existing booking; the booked amount and fare version are immutable. | Fixed |
| FA-03 | A through fare may differ from the sum of segment fares. | Blocked (BR-16) |
| FA-04 | Money is stored as integer minor units; no floating point. | Fixed |
| FA-05 | Rounding happens once, after all components are applied. | Proposed |
| FA-06 | The fare breakdown is shown before payment. | Fixed |
| FA-07 | A fare must exist for every sellable class and station pair; absence blocks sale rather than defaulting to zero. | Fixed |

---

## 8. Temporary reservation and expiration

### 8.1 Hold lifecycle

```mermaid
stateDiagram-v2
    [*] --> Held: seats claimed
    Held --> Held: extended (if permitted)
    Held --> Consumed: payment verified
    Held --> Released: payment failed
    Held --> Released: passenger abandons
    Held --> Expired: TTL elapsed
    Consumed --> [*]
    Released --> [*]
    Expired --> [*]
```

### 8.2 Rules

| Rule | Statement | Status |
|---|---|---|
| HL-01 | A hold is exclusive and time-bound. | Fixed |
| HL-02 | Hold duration is CP-01, set by business decision. | Blocked (BR-22) |
| HL-03 | A hold covers every segment and every passenger in the booking atomically. | Fixed |
| HL-04 | Hold extension is permitted only if approved, and only within the payment window. | Blocked (BR-23) |
| HL-05 | Expiry releases inventory without human action. | Fixed |
| HL-06 | A hold is not a ticket and confers no travel right. | Fixed |
| HL-07 | The passenger sees the expiry time before paying. | Proposed |

### 8.3 Why holds exist

Without a hold, a passenger could pay for a seat already sold to someone else. The hold is the
bridge between "chosen" and "paid", and it is the only reason the payment redirect is safe.

---

## 9. Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Held: seats claimed
    Draft --> Abandoned: passenger leaves
    Held --> PaymentPending: payment initiated
    Held --> Expired: hold TTL elapsed
    PaymentPending --> Confirmed: verified success
    PaymentPending --> Failed: declined, cancelled, or timed out
    Failed --> Held: retry while inventory available
    Failed --> Expired: retry window closed
    Confirmed --> Cancelled: full cancellation
    Confirmed --> PartiallyRefunded: some passengers cancelled
    Confirmed --> Refunded: full refund completed
    Cancelled --> Refunded: refund completed
    PartiallyRefunded --> Refunded: remainder cancelled
    Expired --> [*]
    Abandoned --> [*]
    Refunded --> [*]
```

### 9.1 Transition guards

| From → To | Guard |
|---|---|
| Draft → Held | All seats claimed; fare computed; passenger set valid |
| Held → PaymentPending | A payment attempt exists and the hold is live |
| PaymentPending → Confirmed | Server-to-server validation returned success; amount matches |
| PaymentPending → Failed | Declined, abandoned, or CP-02 exceeded |
| Held → Expired | Now > hold expiry |
| Failed → Held | Inventory still available; retry within the window |
| Confirmed → Cancelled | Cancellation permitted by CP-05 |
| Confirmed → PartiallyRefunded | Subset cancelled and permitted |
| Any → Refunded | Sum of completed refunds equals captured amount |

### 9.2 Booking rules

| Rule | Statement | Status |
|---|---|---|
| BK-01 | A booking reference is unique, stable, and non-guessable. | Fixed |
| BK-02 | One booking has one purchaser and one or more passengers. | Fixed (A8) |
| BK-03 | One booking has one payment total, even with several passengers. | Fixed |
| BK-04 | Illegal transitions are rejected, not silently corrected. | Fixed |
| BK-05 | Every transition is audited with actor and reason. | Fixed |
| BK-06 | A confirmed booking is immutable in fare, service, and passenger identity. | Fixed |
| BK-07 | Maximum passengers per booking is CP-03. | Blocked (BR-10) |
| BK-08 | A duplicate submission yields the existing booking. | Fixed |

---

## 10. Payment lifecycle

```mermaid
stateDiagram-v2
    [*] --> Initiated
    Initiated --> Redirected: checkout URL issued
    Redirected --> Pending: passenger returned
    Redirected --> Pending: no return, awaiting IPN
    Pending --> Verified: server-to-server success
    Pending --> Declined: explicit failure
    Pending --> TimedOut: CP-02 exceeded
    Verified --> Captured
    Declined --> [*]
    TimedOut --> Reconciled
    Reconciled --> Verified: late success found
    Reconciled --> Declined: confirmed failure
    Captured --> RefundPending: refund requested
    RefundPending --> Refunded
    RefundPending --> RefundFailed
    Refunded --> [*]
```

### 10.1 Mapping to the booking

| Payment outcome | Booking outcome | Seats |
|---|---|---|
| Verified success, hold live | Confirmed | Sold |
| Verified success, hold expired | Per DQ-15 | Per DQ-15 |
| Declined | Failed | Released |
| Timed out, later verified | Confirmed or DQ-15 rule | Per outcome |
| Duplicate capture | Confirmed once | Sold once; surplus refunded |

A verified success also sets `paid: true` and `paidAt` on both the `payments` attempt and the
`bookings` document. The lifecycle states stay `Captured` and `Confirmed`; `paid` is the
explicit money-received flag.

### 10.2 Payment rules

| Rule | Statement | Status |
|---|---|---|
| PY-01 | The amount is set server-side and re-verified against the gateway. | Fixed |
| PY-02 | A browser return never confirms a booking. | Fixed |
| PY-03 | Notifications are idempotent by gateway transaction reference. | Fixed |
| PY-04 | A verified success outranks a later failure notice. | Fixed |
| PY-05 | A second capture never creates a second ticket. | Fixed |
| PY-06 | Payment success after hold expiry follows an approved rule. | Blocked (BR-25) |
| PY-07 | Refunds never exceed the captured amount. | Fixed |

---

## 11. Ticket generation

### 11.1 Issuance

A ticket is issued per passenger, only after the booking is Confirmed through verified
payment. Issuance happens in the same transaction as confirmation, or through an outbox event
that is guaranteed to be processed.

### 11.2 Ticket content

| Field | Source |
|---|---|
| Booking reference | Booking |
| Passenger name | Passenger |
| Service and travel date | Service |
| Departure and arrival | Stop times |
| Origin and destination | Booking |
| Class, coach, seat | Allocation (if assigned) |
| Amount paid | Booking snapshot |
| Issue timestamp | Issue time |
| Verification code | Generated, stored as a hash |

### 11.3 Verification code

| Rule | Statement | Status |
|---|---|---|
| TK-01 | The code is random, high-entropy, and not derivable from the booking reference. | Fixed |
| TK-02 | Only a hash of the code is stored; the plaintext appears only on the ticket. | Fixed |
| TK-03 | Verification is server-side and returns a minimal result. | Fixed |
| TK-04 | A ticket is valid only for its passenger, service, and journey. | Fixed |
| TK-05 | Reissue invalidates the previous code. | Proposed |
| TK-06 | A ticket is not transferable unless explicitly permitted. | Blocked (BR-33) |
| TK-07 | Validity period is CP-17. | Blocked (BR-47) |

### 11.4 Why store a hash

If the ticket database is read by an attacker, plaintext codes would allow forged tickets.
Storing a hash means a leaked database does not produce valid tickets.

---

## 12. Cancellation and refund rules

### 12.1 Flow

1. Passenger requests cancellation.
2. System evaluates eligibility from CP-05.
3. System computes the refund from CP-06 and shows it before confirmation.
4. On confirmation, the booking moves to Cancelled or PartiallyRefunded.
5. Seats are released.
6. A refund record is created and executed per DQ-13.
7. The passenger is notified at each terminal state.

### 12.2 Rules

| Rule | Statement | Status |
|---|---|---|
| RF-01 | Refund amount never exceeds the captured amount. | Fixed |
| RF-02 | Refund records are append-only. | Fixed |
| RF-03 | Refund is issued to the original instrument. | Blocked (BR-37) |
| RF-04 | Cancellation eligibility is defined by policy, not by the system. | Blocked (DQ-08) |
| RF-05 | A partial cancellation leaves remaining passengers untouched. | Blocked (BR-36) |
| RF-06 | Railway-initiated cancellation follows the approved remedy. | Blocked (BR-39) |
| RF-07 | Gateway fees on refunds are allocated by policy. | Blocked (BR-41) |
| RF-08 | A failed refund is surfaced to the Operator role, not retried indefinitely. | Fixed |
| RF-09 | No-show treatment is defined by policy. | Blocked (BR-40) |
| RF-10 | Released seats become available immediately. | Fixed |

---

## 13. Business rules requiring your approval

Each row is a decision only you can make. Nothing below is applied by default.

### 13.1 Service and schedule

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-01 | Booking horizon: how far ahead can a passenger book? | Determines inventory exposure and cancellation risk | 7 / 30 / 60 / 90 days |
| BR-02 | Advance booking opening time and release pattern | Creates the peak load the system must survive | Fixed time / phased / lottery |
| BR-03 | Service date definition for overnight trains | Prevents off-by-one-day booking and ticket errors | First departure date / midnight convention |
| BR-04 | Operating timezone | All times depend on it | Single zone / per-route zone |
| BR-05 | Boarding cut-off before departure | Determines when online sales stop | 5 / 15 / 30 minutes |
| BR-06 | Boarding only at ticketed origin? | Affects revenue and fairness | Strict / allow later boarding |
| BR-07 | Alighting early: refund or not? | Affects refund abuse | No refund / partial refund |
| BR-08 | Skipped-stop services | Changes segment generation | Support variants / no variants |

### 13.2 Segments and inventory

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-09 | Is segment-based selling allowed? (DQ-03) | Core model decision; affects revenue and complexity | Yes / no (whole route only) |
| BR-10 | Maximum passengers per booking (CP-03) | Group size vs scalping | 4 / 6 / 10 |
| BR-11 | Quota policy (DQ-10) | Online vs counter vs concession allocation | Defined splits / single pool |
| BR-12 | Overbooking permitted? (DQ-09) | Revenue vs passenger protection | No / limited by class / waitlist |
| BR-13 | Waitlist behaviour | Demand exceeds supply at peaks | No waitlist / FIFO / lottery |
| BR-14 | Seat assignment mandatory? | Determines whether a seat number is promised | Assigned / class only / hybrid |

### 13.3 Fares

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-15 | Fare basis | Determines the whole pricing engine | Station-pair table / distance / segment sum |
| BR-16 | Through fare vs sum of segments | Affects long-distance pricing | Through fare / segment sum / lower of both |
| BR-17 | Child age threshold and discount | Legal and revenue impact | Per national railway policy |
| BR-18 | Concession categories | Eligibility and verification | Student / senior / disabled / freedom fighter / none |
| BR-19 | Service or convenience fee | Revenue model (DQ-28) | None / fixed / percentage |
| BR-20 | Fee refundability | Consumer fairness and disputes | Refundable / non-refundable |
| BR-21 | Tax treatment | Compliance | Inclusive / exclusive / none |

### 13.4 Holds and payment

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-22 | Hold duration (CP-01) | Balances conversion against inventory lock | 5 / 10 / 15 minutes |
| BR-23 | Hold extension allowed? | Prevents abuse, may reduce abandonment | No / once / until payment window ends |
| BR-24 | Payment attempt timeout (CP-02) | Determines when reconciliation starts | 10 / 15 / 30 minutes |
| BR-25 | Late payment after expiry (DQ-15) | Money taken, seat gone — must have a rule | Auto-refund / re-accommodate / honour if available |
| BR-26 | Duplicate capture handling | Passenger trust and finance | Auto-refund / manual |
| BR-27 | Accepted payment instruments (DQ-11) | Checkout configuration | Cards / MFS / net banking / all |

### 13.5 Booking and identity

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-28 | Guest booking allowed? (DQ-16) | Conversion vs accountability | Guest / registered only / both |
| BR-29 | Identity document required? (DQ-17) | Fraud and privacy | None / recorded / verified |
| BR-30 | Purchase limit per user (CP-04) | Anti-scalping (DQ-18) | None / per day / per service |
| BR-31 | Booking for others allowed? | Group and family travel | Yes / same-account only |
| BR-32 | Name change after issue | Transferability and fraud | Not allowed / with fee / allowed |
| BR-33 | Ticket transferability | Resale and scalping | Non-transferable / allowed with reissue |

### 13.6 Cancellation and refunds

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-34 | Cancellation window (CP-05) | Revenue protection | Until departure / X hours before / none |
| BR-35 | Refund deduction rule (CP-06) | Money and fairness | Percentage tiers / flat fee / full refund |
| BR-36 | Partial cancellation allowed? | Group flexibility | Yes / whole booking only |
| BR-37 | Refund method | Operational cost | Original instrument / manual |
| BR-38 | Refund processing time | Consumer expectation | Immediate / 3–7 days / gateway-defined |
| BR-39 | Railway cancellation remedy | Legal exposure | Full refund / rebook / both |
| BR-40 | No-show treatment | Revenue vs fairness | Forfeit / partial / rebook |
| BR-41 | Who bears gateway fees on refunds | Margin | Passenger / operator / platform |
| BR-42 | Force majeure policy | Disruption handling | Full refund / credit / rebook |

### 13.7 Ticketing and boarding

| ID | Rule | Why it matters | Options |
|---|---|---|---|
| BR-43 | Ticket format (DQ-07) | Delivery and validation | PDF+QR / PNR only / app pass |
| BR-44 | Boarding recorded? | Reuse prevention and manifests | Yes / reporting only / no |
| BR-45 | Who validates tickets (RQ-01) | Role model conflict | Inspector role / Operator permission / external |
| BR-46 | Offline validation required? | Station connectivity | Online / offline cache / printed fallback |
| BR-47 | Ticket validity period (CP-17) | Retrieval and reissue | Until travel / X days after |

---

## 14. Invariants

These must hold at all times, in every design and every test.

| ID | Invariant |
|---|---|
| INV-01 | No seat is occupied twice on the same segment of the same service. |
| INV-02 | A booking holds either all required segments for all passengers or none. |
| INV-03 | A confirmed booking has exactly one verified payment matching its total. |
| INV-04 | A payment produces at most one ticket set. |
| INV-05 | Sum of refunds never exceeds the captured amount. |
| INV-06 | A released or expired hold never blocks a resale. |
| INV-07 | Every booking state change is auditable. |
| INV-08 | A ticket exists only for a confirmed booking. |
| INV-09 | Fare and service are immutable after confirmation. |
| INV-10 | Time is unambiguous: UTC storage, explicit travel date. |

---

## 15. Concurrency test scenarios

| ID | Scenario | Expected result |
|---|---|---|
| TS-01 | 100 users claim the last seat simultaneously | Exactly one hold; 99 conflicts |
| TS-02 | Two bookings claim overlapping but not identical segments | Both succeed if the overlap is empty |
| TS-03 | Two bookings claim the same seat on overlapping segments | Exactly one succeeds |
| TS-04 | Same idempotency key submitted twice | One booking, same response |
| TS-05 | Hold expires while payment is in flight | Per DQ-15, never an unrecorded state |
| TS-06 | Payment notification delivered three times | One confirmation, one ticket set |
| TS-07 | Two captures for one booking | One ticket set, surplus refunded |
| TS-08 | Sweeper and a new booking race on an expired hold | New booking wins; sweep is idempotent |
| TS-09 | Partial claim fails midway | Transaction rolls back; no seats held |
| TS-10 | Cancellation and boarding occur concurrently | One wins; the other is rejected with a clear state |

---

## 16. What still blocks this model

| Blocker | Affects |
|---|---|
| DQ-02 inventory source | Whether `SeatLeg` is authoritative or a mirror |
| DQ-03 segment selling | §3, §6 |
| DQ-06 prepaid model | §8, §9 |
| DQ-08 refund policy | §12 |
| DQ-10 seats and quotas | §5, §6 |
| DQ-15 late payment | §9, §10 |
| RQ-01 inspector role | BR-45 |
| BR-01…BR-47 | Values and eligibility throughout |

---

## 17. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial domain model: routes, services, segments, seat-leg occupancy, fare mechanics, hold and booking state machines, ticket and refund model, 47 rules for approval | Domain Analysis |
| 0.2 | 2026-12-09 | §10.1 records the `paid` / `paidAt` success flag on the payment attempt and the booking; lifecycle states are unchanged | Domain Analysis |
