# 11 — Testing Strategy

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior QA Engineer and Software Architect
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1, `06-ux-design.md` v0.1, `07-system-architecture.md` v0.2, `08-database-design.md` v0.1, `09-api-specification.md` v0.1, `10-security-and-payment.md` v0.1

---

## 0. Document control

### 0.1 Purpose

This document defines the testing strategy for the Railway Ticket Booking System: which test
levels run, which areas are covered, and the concrete test scenarios with preconditions, steps,
expected results, and priorities.

It is derived from the approved requirements, business rules, workflows, API contracts, database
invariants, and security plan. It does not add new requirements; it operationalises coverage.

### 0.2 Scope and non-goals

In scope: unit, integration, API, authentication/authorization, database consistency, concurrency,
payment, IPN, expiration, cancellation/refund, end-to-end, performance, and security testing.

Not in scope: performance-test tooling implementation, penetration-test execution, load-test
infrastructure provisioning, and release sign-off. Those are tracked as activities, not scenarios.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or invariant |
| **C** | Conditional — applies only when a decision resolves a dependency |
| **B** | Blocked — cannot be finalised until a decision is answered |

### 0.4 Conventions

| Concern | Convention |
|---|---|
| Levels | Unit → Integration → API → E2E (plus security and performance as cross-cutting) |
| Coverage target | Every **M** and **B** requirement and every **F** invariant should have at least one automated check before launch |
| Blocked coverage | Requirements marked **X** are tested only to the extent possible without the decision (for example, late-payment behaviour before DQ-15) |
| Data | Real money and real inventory are never used; sandbox gateway, synthetic stations/services, deterministic fixtures |
| Environment | Local, staging, and production-like tiers; staging payment credentials from the sandbox only |
| Tooling | Framework test runner for unit/integration/API; Playwright or equivalent for E2E; security scanner for SAST/DAST; load tool for performance |

### 0.5 Test scenario format

Every scenario in this document uses:

| Field | Meaning |
|---|---|
| **Test ID** | Stable identifier, continuing the `TS-xx` sequence established in `04-business-rules.md` where a scenario already exists |
| **Preconditions** | State that must hold before the test runs |
| **Steps** | Ordered actions |
| **Expected result** | Observable outcome that proves the behaviour |
| **Priority** | `P0` critical, `P1` important, `P2` nice-to-have |

---

## 1. Scope and objectives

### 1.1 Objectives

1. Prove the booking state machine and its guards.
2. Prove seat allocation is concurrency-safe.
3. Prove payment verification and idempotency.
4. Prove refund and cancellation correctness.
5. Prove ticket issuance and retrieval.
6. Prove authentication, authorisation, and data protection.

### 1.2 Coverage map

| Requirement group | Covered by |
|---|---|
| FR-01…FR-07 Search | §3, §5 |
| FR-08…FR-15 Accounts | §4, §6 |
| FR-16…FR-26 Booking and inventory | §5, §7, §9, §10 |
| FR-27…FR-39 Payment | §8, §9, §10, §11, §12 |
| FR-40…FR-45 Ticket | §9, §10, §11 |
| FR-46…FR-53 Refund and cancellation | §10, §11, §12 |
| FR-54…FR-60 Notifications | §9 |
| FR-61…FR-74 Operations | §12, §13 |
| FR-75…FR-79 Roles and access | §4, §6, §13 |
| INV-01…INV-10 Invariants | §7, §8, §9, §10, §11, §12 |

---

## 2. Test levels

### 2.1 Unit testing

| Concern | Scenarios | Priority |
|---|---|---|
| Booking state machine transitions | Illegal transitions rejected; legal transitions allowed; guards applied | P0 |
| Segment arithmetic | Origin/destination sequence resolution; segment list construction | P0 |
| Fare computation | Breakdown sums to total; server-computed total used | P0 |
| Hold and expiry logic | Expiry boundary; takeover condition | P1 |
| Refund ceiling | Refund above capture rejected | P0 |
| Validation schemas | Field-level failures; unknown fields rejected | P1 |

### 2.2 Integration testing

| Concern | Scenarios | Priority |
|---|---|---|
| Transaction atomicity | Partial seat-claim rollback leaves no holds | P0 |
| Hold takeover | Expired hold replaced atomically | P1 |
| Repository behaviour | Unique index enforcement surfaces as conflict | P0 |

### 2.3 API testing

| Concern | Scenarios | Priority |
|---|---|---|
| Endpoint contracts | Status codes, problem+json errors, payloads | P1 |
| Idempotency | Key reuse with different payload → `409`; replay → same outcome | P0 |
| Error mapping | Zod failure → `400 validation_failed` with field errors | P1 |

### 2.4 Authentication and authorisation testing

| Concern | Scenarios | Priority |
|---|---|---|
| Login/logout/reset | Session lifecycle, revocation, reset | P0 |
| RBAC | Forbidden role combination → `403`; fourth role rejected | P0 |
| Ownership | Cross-account booking access denied and audited | P0 |

### 2.5 Database consistency testing

| Concern | Scenarios | Priority |
|---|---|---|
| Invariants | INV-01…INV-10 hold after each critical write | P0 |

---

## 3. Unit testing

### TST-01 — Illegal booking state transition is rejected

| Field | Value |
|---|---|
| **Test ID** | TST-01 |
| **Preconditions** | Booking exists in a source state from the domain state machine |
| **Steps** | Attempt the illegal transition through the domain service |
| **Expected result** | Transition rejected; no state change; audit not written for a rejected transition |
| **Priority** | P0 |

### TST-02 — Segment arithmetic resolves the correct segment set

| Field | Value |
|---|---|
| **Test ID** | TST-02 |
| **Preconditions** | Route with known stop sequence |
| **Steps** | Compute segments for origin/destination pairs, including multi-segment journeys |
| **Expected result** | Correct segment indexes (`originSeq+1 … destinationSeq`); no off-by-one |
| **Priority** | P0 |

### TST-03 — Fare breakdown sums to the server-computed total

| Field | Value |
|---|---|
| **Test ID** | TST-03 |
| **Preconditions** | Fare version with components |
| **Steps** | Resolve fare and sum components |
| **Expected result** | Sum equals `amountMinor`; booking total equals snapshot total |
| **Priority** | P0 |

### TST-04 — Refund ceiling rejects over-capture refunds

| Field | Value |
|---|---|
| **Test ID** | TST-04 |
| **Preconditions** | Captured amount and prior refunds |
| **Steps** | Request refund above remaining capture |
| **Expected result** | Refund rejected; sum never exceeds capture |
| **Priority** | P0 |

### TST-05 — Validation rejects unknown fields

| Field | Value |
|---|---|
| **Test ID** | TST-05 |
| **Preconditions** | Valid request shape |
| **Steps** | Submit body with unknown field |
| **Expected result** | `400 validation_failed` with field errors; unknown field not persisted |
| **Priority** | P1 |

---

## 4. Integration testing

### TST-06 — Partial seat-claim failure rolls back completely

| Field | Value |
|---|---|
| **Test ID** | TST-06 |
| **Preconditions** | Claim transaction with at least two segments where the second insert fails |
| **Steps** | Execute claim |
| **Expected result** | Transaction aborts; no seat legs or booking hold remain |
| **Priority** | P0 |

### TST-07 — Expired hold is taken over by a new claim

| Field | Value |
|---|---|
| **Test ID** | TST-07 |
| **Preconditions** | Expired held leg exists |
| **Steps** | New claim on same seat/segment |
| **Expected result** | Conditional takeover succeeds; old booking cannot confirm |
| **Priority** | P1 |

---

## 5. API testing

### TST-08 — Booking creation returns hold and conflict semantics

| Field | Value |
|---|---|
| **Test ID** | TST-08 |
| **Preconditions** | Service with availability; idempotency key unused |
| **Steps** | `POST /api/v1/bookings` |
| **Expected result** | `201` with booking `Held` and `holdExpiresAt`; `409` when unavailable |
| **Priority** | P0 |

### TST-09 — Payment initiation requires a held booking and active attempt

| Field | Value |
|---|---|
| **Test ID** | TST-09 |
| **Preconditions** | Booking in a state other than `Held` |
| **Steps** | `POST /api/v1/bookings/{ref}/payments` |
| **Expected result** | `422 state_not_permitted`; no attempt created |
| **Priority** | P0 |

### TST-10 — Error responses use problem+json

| Field | Value |
|---|---|
| **Test ID** | TST-10 |
| **Preconditions** | An error condition is triggered |
| **Steps** | Trigger validation/authorisation/not-found error |
| **Expected result** | RFC 7807 body with `type`, `title`, `status`, `detail`, `instance`, `code`, `correlationId` |
| **Priority** | P1 |

---

## 6. Authentication and authorisation testing

### TST-11 — Login issues a session and logout revokes it

| Field | Value |
|---|---|
| **Test ID** | TST-11 |
| **Preconditions** | Active account, valid credentials |
| **Steps** | Login → read session → logout |
| **Expected result** | Session created; subsequent protected call succeeds; after logout `401 authentication_failed` |
| **Priority** | P0 |

### TST-12 — Password reset revokes other sessions and consumes token once

| Field | Value |
|---|---|
| **Test ID** | TST-12 |
| **Preconditions** | Account with two sessions; reset token issued |
| **Steps** | Reset with token → reuse token again |
| **Expected result** | Reset succeeds once; reuse rejected; other sessions revoked |
| **Priority** | P1 |

### TST-13 — Fourth role is rejected and cross-account access is denied

| Field | Value |
|---|---|
| **Test ID** | TST-13 |
| **Preconditions** | Admin user exists |
| **Steps** | Attempt to assign a fourth role; attempt passenger access to another's booking |
| **Expected result** | Role assignment rejected; cross-account access `403 authorisation_denied` and audited |
| **Priority** | P0 |

---

## 7. Database consistency testing

### TST-14 — Invariants hold after critical writes

| Field | Value |
|---|---|
| **Test ID** | TST-14 |
| **Preconditions** | Booking, payment, refund, ticket states as applicable |
| **Steps** | Perform critical writes; run invariant checks |
| **Expected result** | INV-01…INV-10 hold: no double occupancy, all-or-none holds, one verified payment per confirmation, refund ceiling, audit, ticket-only-if-confirmed, immutability, time semantics |
| **Priority** | P0 |

### TST-15 — Money and fare snapshots agree

| Field | Value |
|---|---|
| **Test ID** | TST-15 |
| **Preconditions** | Booking with fare snapshot and payment capture |
| **Steps** | Read booking totals and payment captured amounts |
| **Expected result** | `paidAmountMinor == totalMinor`; refund sum ≤ captured |
| **Priority** | P0 |

---

## 8. Concurrent seat reservation testing

### TST-16 — 100 users claim the last seat simultaneously

| Field | Value |
|---|---|
| **Test ID** | TST-16 |
| **Preconditions** | One inventory unit left; 100 concurrent claims |
| **Steps** | Run concurrent claims |
| **Expected result** | Exactly one hold succeeds; 99 receive `409 resource_unavailable` |
| **Priority** | P0 |

### TST-17 — Same seat, overlapping segments

| Field | Value |
|---|---|
| **Test ID** | TST-17 |
| **Preconditions** | Seat already held on overlapping segments |
| **Steps** | Concurrent claims |
| **Expected result** | Exactly one succeeds; overlapping segments never double-held |
| **Priority** | P0 |

### TST-18 — Idempotency replay under concurrency

| Field | Value |
|---|---|
| **Test ID** | TST-18 |
| **Preconditions** | Idempotency key used once |
| **Steps** | Concurrent identical submissions |
| **Expected result** | One booking created; both receive the same response |
| **Priority** | P0 |

### TST-19 — Sweeper and new claim race on expired hold

| Field | Value |
|---|---|
| **Test ID** | TST-19 |
| **Preconditions** | Hold expires while sweeper and claim run |
| **Steps** | Trigger sweeper and claim concurrently |
| **Expected result** | New claim wins via takeover; sweep is idempotent; no lost seat |
| **Priority** | P1 |

---

## 9. Payment success and failure testing

### TST-20 — Successful payment confirms booking atomically

| Field | Value |
|---|---|
| **Test ID** | TST-20 |
| **Preconditions** | Held booking, gateway validation returns `VALID` with matching amount/currency |
| **Steps** | Process payment confirmation |
| **Expected result** | Booking `Confirmed`; seats `sold`; tickets issued; outbox event written; audit written; all in one transaction |
| **Priority** | P0 |

### TST-21 — Declined payment releases hold and moves booking to `Failed`

| Field | Value |
|---|---|
| **Test ID** | TST-21 |
| **Preconditions** | Held booking, validation returns decline |
| **Steps** | Process decline |
| **Expected result** | Booking `Failed`; hold released; retry permitted within window |
| **Priority** | P0 |

### TST-22 — Amount mismatch rejects confirmation

| Field | Value |
|---|---|
| **Test ID** | TST-22 |
| **Preconditions** | Booking total known |
| **Steps** | Gateway validation returns different amount |
| **Expected result** | Confirmation rejected; no ticket; flagged for reconciliation |
| **Priority** | P0 |

### TST-23 — Duplicate capture produces one ticket and refund of surplus

| Field | Value |
|---|---|
| **Test ID** | TST-23 |
| **Preconditions** | Booking already `Confirmed` with one capture |
| **Steps** | Second capture verified |
| **Expected result** | One ticket set; surplus recorded and refunded through normal path |
| **Priority** | P0 |

---

## 10. Duplicate IPN testing

### TST-24 — Duplicate notification delivers one confirmation

| Field | Value |
|---|---|
| **Test ID** | TST-24 |
| **Preconditions** | Payment already confirmed |
| **Steps** | Deliver same IPN notification three times |
| **Expected result** | One confirmation, one ticket set; later deliveries recorded as duplicates, no state change |
| **Priority** | P0 |

### TST-25 — Late success after hold expiry follows policy

| Field | Value |
|---|---|
| **Test ID** | TST-25 |
| **Preconditions** | Hold expired; payment later verified |
| **Steps** | Process late success |
| **Expected result** | Booking not confirmed on stale hold; `lateSuccess` outcome recorded; policy applied (DQ-15) |
| **Priority** | P1 |

---

## 11. Booking expiration testing

### TST-26 — Hold expiry releases inventory without intervention

| Field | Value |
|---|---|
| **Test ID** | TST-26 |
| **Preconditions** | Held booking with `holdExpiresAt` |
| **Steps** | Pass expiry time |
| **Expected result** | Booking `Expired`; leg released; seat available again; sweeper idempotent |
| **Priority** | P0 |

### TST-27 — Abandoned hold does not block resale

| Field | Value |
|---|---|
| **Test ID** | TST-27 |
| **Preconditions** | Expired hold |
| **Steps** | New booking claims seat after expiry |
| **Expected result** | New booking wins; old booking terminal |
| **Priority** | P1 |

---

## 12. Cancellation and refund testing

### TST-28 — Cancellation shows refund and applies policy

| Field | Value |
|---|---|
| **Test ID** | TST-28 |
| **Preconditions** | Eligible confirmed booking |
| **Steps** | Request cancellation |
| **Expected result** | Refund computed from CP-06; never exceeds capture; booking transitions correctly |
| **Priority** | P0 |

### TST-29 — Refund never exceeds captured amount

| Field | Value |
|---|---|
| **Test ID** | TST-29 |
| **Preconditions** | Partial refunds already applied |
| **Steps** | Request further refund beyond remaining capture |
| **Expected result** | Rejected; sum of refunds ≤ captured (RF-01, RF-07) |
| **Priority** | P0 |

---

## 13. End-to-end testing

### TST-30 — Critical booking-to-ticket journey

| Field | Value |
|---|---|
| **Test ID** | TST-30 |
| **Preconditions** | Registered passenger, sandbox gateway, available seat, fare exists |
| **Steps** | Search → detail → select → hold → pay → confirm → ticket → retrieve |
| **Expected result** | End-to-end booking confirmed, ticket issued and retrievable, email queued |
| **Priority** | P0 |

### TST-31 — Guest booking-to-ticket journey

| Field | Value |
|---|---|
| **Test ID** | TST-31 |
| **Preconditions** | Guest checkout permitted (DQ-16) |
| **Steps** | Search → hold → pay → confirm → retrieve by reference + contact |
| **Expected result** | Booking confirmed; ticket retrievable without account |
| **Priority** | P1 |

### TST-32 — Payment failure recovery journey

| Field | Value |
|---|---|
| **Test ID** | TST-32 |
| **Preconditions** | Held booking, decline or timeout |
| **Steps** | Decline / expiry → retry |
| **Expected result** | Booking `Failed`; retry creates new attempt without re-entry of passenger data |
| **Priority** | P1 |

---

## 14. Performance and security testing

### TST-33 — Search latency within budget

| Field | Value |
|---|---|
| **Test ID** | TST-33 |
| **Preconditions** | Populated catalogue |
| **Steps** | Measure search p95 against CP-08 |
| **Expected result** | Within CP-08 budget |
| **Priority** | P1 |

### TST-34 — Availability concurrency target

| Field | Value |
|---|---|
| **Test ID** | TST-34 |
| **Preconditions** | NFR-06 concurrency test |
| **Steps** | 100+ simultaneous attempts on one unit |
| **Expected result** | No double occupancy; ≤1% error rate; NFR-06 |
| **Priority** | P0 |

### TST-35 — Security regression set

| Field | Value |
|---|---|
| **Test ID** | TST-35 |
| **Preconditions** | Staging environment |
| **Steps** | Auth abuse, injection, XSS, secret exposure, payment tampering attempts |
| **Expected result** | Rejections at validation/auth layers; no secrets in logs/output |
| **Priority** | P0 |

---

## 15. Critical booking and payment scenarios (prioritised)

The following scenarios are **P0** and gate release:

| Test ID | Scenario | Area | Priority |
|---|---|---|---|
| TST-08 | Booking create returns hold / conflict | Booking | P0 |
| TST-16 | 100 users claim last seat | Concurrency | P0 |
| TST-20 | Successful payment confirms atomically | Payment | P0 |
| TST-22 | Amount mismatch rejects confirmation | Payment | P0 |
| TST-23 | Duplicate capture → one ticket + refund | Payment | P0 |
| TST-24 | Duplicate IPN → one confirmation | Payment/IPN | P0 |
| TST-26 | Hold expiry releases inventory | Expiration | P0 |
| TST-28 | Cancellation/refund bounded | Refund | P0 |
| TST-30 | Critical E2E booking-to-ticket | E2E | P0 |

Additional **P1** scenarios: TST-01, TST-04, TST-06, TST-09, TST-12, TST-13, TST-15, TST-17, TST-18, TST-19, TST-21, TST-25, TST-27, TST-29, TST-31, TST-32, TST-33, TST-34, TST-35.

---

## 16. Traceability

| Test area | Requirement coverage |
|---|---|
| Unit | FR-16…FR-26, FR-27…FR-39, FR-46…FR-53, INV-01…INV-10 |
| Integration | FR-19, FR-20, FR-22, FR-31, INV-01…INV-05 |
| API | FR-22, FR-44, FR-61…FR-74, NFR-08, NFR-09 |
| AuthN/AuthZ | FR-09…FR-12, FR-75…FR-79, NFR-09 |
| DB consistency | INV-01…INV-10, RF-01, RF-07 |
| Concurrency | FR-19, NFR-06, TS-01…TS-10, INV-01…INV-06 |
| Payment | FR-27…FR-39, FR-31, FR-32, FR-35, FR-36, AC-03, AC-10, AC-19 |
| IPN | FR-31, FR-32, FR-37, PY-03, PY-04 |
| Expiration | FR-20, AV-01, AV-02, CP-01, FR-33, FR-34 |
| Cancellation/refund | FR-44…FR-53, RF-01…RF-09, AC-15, AC-16 |
| E2E | OBJ-01, OBJ-02, OBJ-03, OBJ-05, NFR-06 |
| Performance/security | NFR-01…NFR-07, NFR-08…NFR-10, NFR-22…NFR-26 |

---

## 17. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial testing strategy: levels, areas, scenario format, 35 scenarios, critical booking/payment prioritisation | QA / Architecture |
