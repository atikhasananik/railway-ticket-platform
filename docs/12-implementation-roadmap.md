# 12 — Implementation Roadmap

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Engineering Lead
**Inputs:** `01-project-discovery.md` … `11-testing-strategy.md` (all planning documents in `docs/`)

---

## 0. Document control

### 0.1 Purpose

This document is the final architecture review output and the milestone-based development
roadmap for the Railway Ticket Booking System. It consolidates cross-document findings and
translates them into ordered delivery milestones.

### 0.2 Final architecture review summary

The approved design set is internally coherent at the architectural level: the data model
(`08`) and API contracts (`09`) agree on the same entities and invariants, the security plan
(`10`) and testing strategy (`11`) are consistent with the requirements and workflows, and the
Better Auth decision (`D12`) is reflected across discovery, architecture, database, API, security,
and testing documents.

Cross-document findings:

| # | Area | Finding | Severity |
|---|---|---|---|
| F-01 | Requirements | No explicit requirement for the logout-all or session-list revocation endpoints; these exist only in the API and UX docs | Low |
| F-02 | Requirements | No explicit requirement for API-level rate-limit policy values; only the behaviour (`429`) is fixed | Low |
| F-03 | Requirements | No explicit requirement for guest ticket-retrieval rate limiting | Low |
| F-04 | Requirements | Missing requirement for merchant-side risk handling once merchant onboarding completes | Medium |
| F-05 | Decisions | Better Auth database sessions resolve the custom-session design (AD-03) without contradiction | Resolved |
| F-06 | Decisions | JWT rejected for the product path (AD-03); Better Auth is configured for database sessions | Resolved |
| F-07 | Decisions | Refund execution mode (DQ-13), late-payment rule (DQ-15), refund policy (DQ-08) remain open | Medium |
| F-08 | Database | Better Auth user document must remain compatible with the custom `users` shape (email, emailVerified, status, role, profile, security) | Medium |
| F-09 | Database | `parameters` effective-dated resolution and retention redaction are policy-driven; values not yet set | Low |
| F-10 | API | `POST /api/v1/bookings` is modelled under Seat reservations while the resource is a booking; acceptable given the hold-as-booking design, but should be documented once | Low |
| F-11 | API | Error code set extended with `token_invalid`, `email_already_exists`, `idempotency_conflict` beyond the base taxonomy | Low |
| F-12 | Security | SSLCommerz verification items needing confirmation remain open (refund API, verify signing, risk semantics, SecurePay) | Medium |
| F-13 | Security | Penetration test and production TLS certificate validation remain ahead of launch | Medium |
| F-14 | Testing | `04` concurrency scenarios (TS-01…TS-10) and `11` strategy scenarios (TST-01…TST-35) overlap conceptually but are distinct documents | Low |
| F-15 | Edge cases | Unhandled by any test yet: EMI transactions, third-party bookings, railway-initiated cancellation remedy, chargeback handling, notification preferences | Medium |

### 0.3 Missing requirements

1. Requirement for refund-approval identity check (FR-77) once refund execution mode is fixed.
2. Requirement for merchant risk-level handling (once merchant onboarding completes).
3. Requirement for notification retry observability metrics (FR-57) at the alerting level.
4. Requirement for API availability target beyond booking path (NFR-20 covers degrade behaviour).

### 0.4 Conflicting decisions

| Conflict | Resolution |
|---|---|
| Custom session design vs Better Auth | Better Auth database sessions; custom semantics retained (F-05/F-06 resolved) |
| JWT vs opaque sessions | JWT rejected (AD-03) |
| Hold = booking in `Held` vs separate holds collection | No separate collection (DB-08) |
| Refund states on payment vs refunds collection | Refund lifecycle lives in `refunds`; payment stays `Captured` (documented in `08` §6.3) |

### 0.5 Database design problems

None blocking, with three notes: Better Auth user-shape compatibility (F-08), sparse-index null
discipline already added, and immutable-version constraints on fares/parameters.

### 0.6 API inconsistencies

Minor and deliberate: hold creation modelled under reservations; error code set additions; auth
endpoint naming. No endpoint duplicates were found in the final inventory.

### 0.7 Security risks

Residual: merchant credential handling, TLS termination point, rate-limit values, IPN source
validation completeness, secret rotation, pen-test pending. All are tracked in `10` and the
open-decision list.

### 0.8 Unhandled edge cases

Late payment (DQ-15), overbooking/waitlist (DQ-09), chargebacks (G-06), notification preferences
(G-12), account deletion (G-07), EMI, third-party bookings, railway-initiated cancellation
(BR-39/BR-42).

### 0.9 Implementation dependencies

- Better Auth with database sessions backed by the official MongoDB driver.
- MongoDB replica set for multi-document transactions.
- SSLCommerz merchant account (sandbox verified; live pending).
- Email provider selection (DQ-21).
- Policy parameter values (CP-01…CP-18) from business owners.

---

## 1. Milestone-based development roadmap

Milestones are ordered by dependency. No implementation starts in this phase.

### M1 — Security, identity, and platform baseline

| Element | Content |
|---|---|
| **Objective** | Establish authenticated identity, authorisation, error handling, audit, logging, and secret management before any business feature ships. |
| **Features** | Better Auth integration; auth endpoints (`09` §2); session management; RBAC; problem+json; audit; logging; env/secrets. |
| **Dependencies** | D12, D11, FR-09…FR-12, FR-78, NFR-08, NFR-09, NFR-22, NFR-23, security plan §1–§8. |
| **Expected deliverables** | Auth module implemented per `09`; audit and logging wiring; security baseline. |
| **Acceptance criteria** | Auth flows pass TST-11, TST-13; RBAC enforced; no secrets in logs; problem+json used; sessions revoke. |
| **Testing requirements** | Unit + integration + API + authN/authZ + security: TST-01…TST-15 subset (TST-11, TST-13, TST-15, TST-35), plus security plan tests. |

### M2 — Catalogue, search, and fares

| Element | Content |
|---|---|
| **Objective** | Deliver reference data, journey search, fare resolution, and seat-class availability reads. |
| **Features** | Stations, trains, routes, schedules, services, coaches, seats, fares, search endpoint. |
| **Dependencies** | DQ-02 (inventory source), DQ-28 (fee disclosure), DQ-19 (languages), FR-01…FR-07, AC-01, AC-02, TST-33. |
| **Expected deliverables** | Search endpoint returns services with stops, fares, availability. |
| **Acceptance criteria** | FR-01…FR-07 verified; AC-01 (authoritative availability) and AC-02 (sold out visible) pass. |
| **Testing requirements** | API tests for search; performance test TST-33; database consistency for fares. |

### M3 — Inventory, holds, and booking lifecycle

| Element | Content |
|---|---|
| **Objective** | Deliver seat-leg occupancy, holds, booking state machine, and booking lifecycle APIs. |
| **Features** | `seatLegs`, claim transaction, takeover, sweeper, bookings read/cancel/repair. |
| **Dependencies** | DQ-03 (segments), DQ-10 (seats/quotas), CP-01, FR-16…FR-26, INV-01…INV-06, TS-01…TS-10, TST-06, TST-08, TST-16…TST-19. |
| **Expected deliverables** | Booking creation with hold; lifecycle transitions; concurrency safety. |
| **Acceptance criteria** | INV-01…INV-06 hold; TS-16 (100-way claim) and TS-09 (rollback) pass; FR-16…FR-26 covered. |
| **Testing requirements** | Concurrency, integration, API, DB consistency, unit: TST-06, TST-08, TST-16, TST-17, TST-18, TST-19. |

### M4 — Payment integration and idempotency

| Element | Content |
|---|---|
| **Objective** | Deliver SSLCommerz initialization, server-side validation, IPN handling, idempotency, and duplicate-capture protection. |
| **Features** | Payment initiation, validation API, IPN, events, refunds, duplicate capture. |
| **Dependencies** | D12, DQ-11 (instruments), DQ-12 (merchant/sandbox), DQ-13 (refund), DQ-15 (late payment), FR-27…FR-39, FR-31/32/35/36, security plan §9–§13, AC-03, AC-10, AC-19, TST-20, TST-22, TST-23, TST-24. |
| **Expected deliverables** | Payment state machine wiring; IPN endpoint; refund path. |
| **Acceptance criteria** | FR-27…FR-39 verified; AC-03 (amount mismatch reject), AC-10 (duplicate capture), AC-19 (fail closed) pass; IPN duplicate → one confirmation (TST-24). |
| **Testing requirements** | Payment, IPN, idempotency, DB consistency: TST-20, TST-21, TST-22, TST-23, TST-24, TST-25, TST-09. |

### M5 — Tickets, notifications, cancellation, refunds

| Element | Content |
|---|---|
| **Objective** | Deliver ticket issuance/retrieval/re-send, email outbox/notifications, and cancellation/refund flows. |
| **Features** | Tickets, outbox email, cancel, refund, notifications. |
| **Dependencies** | DQ-07 (ticket format), DQ-16 (guest), DQ-20/21 (email), CP-05/06/15/17 (policy), FR-40…FR-60, FR-46…FR-53, AC-12, AC-13, AC-15, AC-16, TST-26, TST-28, TST-29, TST-30, TST-31, TST-32. |
| **Expected deliverables** | Ticket lifecycle and delivery wiring; refund execution per DQ-13. |
| **Acceptance criteria** | FR-40…FR-60 verified where decisions fixed; AC-12/13/15/16 pass; refund ceiling (TST-28, TST-29). |
| **Testing requirements** | E2E, payment, refund, DB consistency: TST-26, TST-28, TST-29, TST-30, TST-31, TST-32, TST-15, TST-24. |

### M6 — Operations, reporting, hardening, and launch readiness

| Element | Content |
|---|---|
| **Objective** | Deliver admin back-office, reconciliation, reports, audit, performance/security hardening, and release readiness. |
| **Features** | Admin endpoints, reconciliation, reports, audit query, security hardening, performance validation. |
| **Dependencies** | FR-61…FR-74, FR-66/67/70, NFR-01…NFR-07, NFR-22…NFR-26, security plan, TST-33, TST-34, TST-35, admin tests. |
| **Expected deliverables** | Back-office capability, reconciliation, reports, security baseline, performance evidence. |
| **Acceptance criteria** | FR-61…FR-74 covered; AC-17, AC-18, AC-21, AC-22 pass; performance/security tests pass. |
| **Testing requirements** | API, admin, E2E, security, performance: TST-13, TST-33, TST-34, TST-35, plus E2E admin flows. |

### M7 — Inspector and boarding (conditional)

| Element | Content |
|---|---|
| **Objective** | Deliver ticket validation and boarding manifest only if RQ-01 and RQ-05 resolve. |
| **Features** | Inspector endpoints, validation, boarding record. |
| **Dependencies** | RQ-01, RQ-03, RQ-05, FR-43, FR-74, UXD-11, tests TST-20…TST-35 subset. |
| **Expected deliverables** | Inspector module per `09`. |
| **Acceptance criteria** | Conditional on decisions; no implementation before resolution. |
| **Testing requirements** | Conditional security + E2E tests. |

---

## 2. Milestone ordering and gating

| Milestone | Gates before start | Gates before completion |
|---|---|---|
| M1 | Critical decisions D11, D12 resolved (done); FR-09…FR-12 values pending (CP) | TST-11, TST-13, TST-35 pass in staging |
| M2 | DQ-02 resolved (inventory source) | FR-01…FR-07 pass; TST-33 pass |
| M3 | DQ-03, DQ-10 resolved; CP-01 set | INV + concurrency + booking tests pass |
| M4 | DQ-11/12 (instruments/merchant), DQ-13, DQ-15 resolved | Payment + IPN tests pass |
| M5 | DQ-07, DQ-16, DQ-20/21, CP-05/06 pass | Ticket/refund/E2E tests pass |
| M6 | FR-61…FR-74 values pending (DQ-23) | Operations/security/performance tests pass |
| M7 | RQ-01, RQ-05 resolved | Conditional; no start before resolution |

---

## 3. Decisions requiring approval

Critical decisions blocking completion of planning and early milestones:

| Ref | Decision | Blocks |
|---|---|---|
| RQ-01 | Ticket Inspector: fourth role, Operator permission, or external actor | M7, security/authorization design |
| DQ-07 | Ticket format and validation | M5, security (boarding), testing (TST-30) |
| DQ-08 | Cancellation/refund policy and partial cancellation | M5, M6, refund tests |
| DQ-10 | Assigned seats vs class quotas | M3, concurrency design, UX (P-04) |
| DQ-13 | Refund execution by API or manually | M4, M5, refund security |
| DQ-15 | Late payment success rule | M4, M5, IPN/late-success tests |
| DQ-16 | Guest booking | M2/M5, API ownership tests, E2E TST-31 |
| DQ-23 | Back-office scope | M6, admin requirements |
| DQ-26 | Retention | M6, security data protection |
| CP-01 | Hold TTL | M3, expiration tests |
| CP-02 | Payment timeout | M4, payment tests |
| CP-03 | Max passengers | M3, booking validation |
| CP-17 | Ticket validity | M5, ticket tests |
| CP-13/14 | Retention periods | M6, data protection |
| Merchant onboarding | SSLCommerz live/sandbox KYC, credentials | M4, M6 |
| TLS termination | Proxy vs origin | Security plan |

---

## 4. Final architecture review verdict

- **Architecture:** coherent; separate services per bounded context with the approved stack is consistent across documents. The modular monolith (AD-01) was superseded by AD-13 on 2026-11-30.
- **Critical path:** M1 → M2 → M3 → M4 → M5 → M6 (M7 conditional).
- **Highest risk areas:** payment confirmation (FR-30/36, IPN, validation), inventory concurrency (FR-19/NFR-06), refund ceiling, audit immutability, secret handling.
- **Planning complete only when:** critical decisions (RQ-01, DQ-07, DQ-08, DQ-10, DQ-13, DQ-15, DQ-16, DQ-23, DQ-26) are resolved by the business owner and the pending security confirmations with SSLCommerz are answered.

---

## 5. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial implementation roadmap: final architecture review, cross-document findings, milestones M1–M7, decisions requiring approval | Engineering Lead |
