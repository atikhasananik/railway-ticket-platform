# Milestones — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Engineering Lead
**Inputs:** `docs/product-backlog.md`, `docs/12-implementation-roadmap.md`, `docs/11-testing-strategy.md`

---

## 1. Milestone model

Execution milestones map to the implementation milestones of the approved roadmap:

| Execution milestone | Implementation milestone | Theme |
|---|---|---|
| MS-0 | — | Planning and foundation closure |
| MS-1 | M1 | Security, identity, and platform baseline |
| MS-2 | M2 | Catalogue, search, and fares |
| MS-3 | M3 | Inventory, holds, and booking |
| MS-4 | M4 | Payment |
| MS-5 | M5 | Tickets, notifications, cancellation, and refund |
| MS-6 | M6 | Operations, reporting, hardening, launch readiness |
| MS-7 | M7 | Ticket inspection and boarding (conditional) |

---

## 2. Milestone detail

### MS-0 — Planning and foundation closure

| Field | Content |
|---|---|
| **Objective** | Finalise the approved backlog and foundation decisions before implementation. |
| **Features / stories** | Backlog closure; foundation tasks. |
| **Dependencies** | Approved requirements and decisions. |
| **Deliverables** | Locked backlog, open decisions list, environment/secrets requirements. |
| **Acceptance criteria** | Planning source of truth confirmed; critical decisions unresolved are listed. |
| **Testing** | None (planning milestone). |

### MS-1 — Security, identity, and platform baseline

| Field | Content |
|---|---|
| **Objective** | Establish authenticated identity, authorisation, audit, logging, and platform baseline. |
| **Features / stories** | FEAT-102 (account and traveller management), FEAT-203 (user, role, policy), FEAT-204 (reporting, reconciliation, audit). |
| **Stories** | US-A-09, US-P-06, US-P-09, US-A-17. |
| **Dependencies** | D11, D12, security plan, M1 dependencies. |
| **Deliverables** | Better Auth database sessions, RBAC, audit baseline, logging, problem+json error contract. |
| **Acceptance criteria** | TST-11, TST-13, TST-35; security plan areas 1–8; FR-09…FR-12, FR-76…FR-79, FR-68. |
| **Testing** | Unit, integration, API, authN/authZ, security. |

### MS-2 — Catalogue, search, and fares

| Field | Content |
|---|---|
| **Objective** | Deliver catalogue administration and authoritative journey search. |
| **Features / stories** | FEAT-101, FEAT-201. |
| **Stories** | US-P-01, US-P-02, US-P-03, US-A-01, US-A-02, US-A-03, US-A-04. |
| **Dependencies** | DQ-02, DQ-19, FR-01…FR-07, AC-01, AC-02. |
| **Deliverables** | Catalogue API, search API returning services with availability, fare reads. |
| **Acceptance criteria** | AC-01, AC-02; TST search coverage; FR-01…FR-07. |
| **Testing** | API, performance (TST-33), database consistency. |

### MS-3 — Inventory, holds, and booking

| Field | Content |
|---|---|
| **Objective** | Deliver seat hold and booking creation with server-computed total. |
| **Features / stories** | FEAT-103. |
| **Stories** | US-P-10, US-P-11, US-P-12, US-P-13. |
| **Dependencies** | CP-01, FR-16…FR-26, INV-01…INV-06, TS-01…TS-10, TST-06, TST-08, TST-16…TST-19. |
| **Deliverables** | Hold persistence, takeover, expiry, server-computed total, booking reference. |
| **Acceptance criteria** | AC-03, AC-04, AC-05; invariants INV-01…INV-06; TST-06, TST-16, TST-17, TST-18, TST-19. |
| **Testing** | Concurrency, integration, API, DB consistency, unit. |

### MS-4 — Payment

| Field | Content |
|---|---|
| **Objective** | Deliver SSLCommerz integration, server-side validation, idempotency, retry, and duplicate capture refund. |
| **Features / stories** | FEAT-104, FEAT-105, FEAT-106 (payment portion). |
| **Stories** | US-P-14, US-P-15, US-P-16, US-P-17, US-P-18, US-P-22, US-P-23, US-P-24, US-P-25, US-P-26. |
| **Dependencies** | DQ-11, DQ-12, DQ-13, DQ-15, FR-27…FR-39, FR-35, AC-03, AC-06, AC-07, AC-09, AC-10, AC-11, AC-15, AC-16, AC-19; TST-20…TST-29. |
| **Deliverables** | Gateway client, validation, IPN, idempotency, refund ceiling, ticket issuance. |
| **Acceptance criteria** | AC-03, AC-06, AC-07, AC-09, AC-10, AC-11, AC-15, AC-16, AC-19; TST-20, TST-21, TST-22, TST-23, TST-24, TST-25, TST-28, TST-29. |
| **Testing** | Payment, IPN, idempotency, E2E, DB consistency. |

### MS-5 — Tickets, notifications, cancellation, and refund

| Field | Content |
|---|---|
| **Objective** | Deliver ticket retrieval, notifications, cancellation, and refund flows. |
| **Features / stories** | FEAT-105, FEAT-106, FEAT-107. |
| **Stories** | US-P-18, US-P-19, US-P-20, US-P-21, US-P-22, US-P-23, US-P-24, US-P-25, US-P-26, US-P-27, US-P-28, US-P-29, US-P-30. |
| **Dependencies** | DQ-07, DQ-08, DQ-16, DQ-21, FR-40…FR-60, FR-46…FR-53, AC-11…AC-16, AC-13. |
| **Deliverables** | Ticket issuance/retrieval, email outbox, cancellation/refund, notification preferences. |
| **Acceptance criteria** | AC-11, AC-12, AC-13, AC-15, AC-16; TST-26, TST-28, TST-29, TST-30. |
| **Testing** | E2E, payment, refund, DB consistency. |

### MS-6 — Operations, reporting, hardening, launch readiness

| Field | Content |
|---|---|
| **Objective** | Deliver administration, reporting, audit, security hardening, performance, and launch readiness. |
| **Features / stories** | FEAT-202, FEAT-203, FEAT-204. |
| **Stories** | US-A-05, US-A-06, US-A-07, US-A-08, US-A-09, US-A-11, US-A-12, US-A-13, US-A-14, US-A-15, US-A-16, US-A-17. |
| **Dependencies** | FR-61…FR-74, NFR-01…NFR-26, NFR-34; TST-13, TST-33, TST-34, TST-35. |
| **Deliverables** | Back-office capability, reconciliation, reports, audit, security hardening, performance evidence. |
| **Acceptance criteria** | FR-61…FR-74, AC-14, AC-17, AC-18, AC-22; TST-13, TST-33, TST-34, TST-35. |
| **Testing** | API, admin, E2E, security, performance. |

### MS-7 — Ticket inspection and boarding (conditional)

| Field | Content |
|---|---|
| **Objective** | Deliver ticket inspection and boarding capability when RQ-01 and RQ-05 resolve. |
| **Features / stories** | FEAT-301, FEAT-302. |
| **Stories** | US-T-01, US-T-02, US-T-03, US-T-04, US-T-05, US-T-06, US-T-07. |
| **Dependencies** | RQ-01, RQ-05, DQ-07, FR-43, FR-74. |
| **Deliverables** | Inspector module, validation, boarding record. |
| **Acceptance criteria** | Conditional on RQ-01 and RQ-05; TST-35. |
| **Testing** | Conditional security and E2E. |

---

## 3. Milestone completion criteria

- All milestone acceptance criteria pass in staging.
- Required test suites pass (critical booking and payment scenarios per testing strategy).
- Launch readiness items from the security plan and implementation roadmap are closed or explicitly waived.
- Conditional milestones hold no implementation start before decision resolution.
