# Sprint Plan — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Scrum Master and Engineering Manager
**Inputs:** `docs/product-backlog.md`, `docs/milestones.md`, `docs/estimation-and-dependencies.md`, `docs/12-implementation-roadmap.md`

---

## 1. Sprint duration

- **Proposed sprint length:** 2 weeks.
- **Planning assumption:** 2-week sprints; capacity is treated as provisional until team size and velocity are confirmed.

## 2. Capacity

- **Provisional capacity:** 16 story points per sprint (assumed 2 engineers at 8 points each per sprint).
- **Rule applied:** no sprint backlog may exceed the provisional capacity.
- **Note:** If the real team size, availability, or skill mix differs, recompute capacity before committing.

## 3. Sprint goals and backlogs

### Sprint 0 — Planning and foundation closure

| Field | Content |
|---|---|
| **Sprint** | S-0 |
| **Weeks** | 1–2 |
| **Goal** | Finalise backlog state and start platform foundation tasks. |
| **Stories** | None (foundation tasks only). |
| **Dependencies** | Approved requirements. |
| **Deliverables** | Backlog closure, open decisions register, env/secrets baseline tasks. |
| **Acceptance criteria** | Backlog locked; foundation tasks planned from approved stories. |
| **Capacity** | — |

### Sprint 1 — Catalogue, search, and fares

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-1 | |
| **Weeks** | 3–4 | |
| **Goal** | Catalogue administration and authoritative journey search available. | |
| **Stories** | US-P-01 (3), US-P-02 (2), US-P-03 (2), US-A-01 (5) | |
| **Total points** | **12** | |
| **Tasks** | TASK-US-P-01, TASK-US-P-02, TASK-US-P-03 | |
| **Dependencies** | DQ-02, FR-01…FR-07, AC-01, AC-02. | |
| **Deliverables** | Search API returning services with availability; catalogue admin baseline. | |
| **Acceptance criteria** | AC-01, AC-02; TST search coverage. | |
| **Capacity check** | 12 ≤ 16 provisional. | |

### Sprint 2 — Booking hold

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-2 | |
| **Weeks** | 5–6 | |
| **Goal** | Seat hold and server-computed total available. | |
| **Stories** | US-P-10 (5), US-P-11 (8) | |
| **Total points** | **13** | |
| **Tasks** | TASK-US-P-10, TASK-US-P-11 (+ subtasks TASK-US-P-11-1..3). | |
| **Dependencies** | FR-16…FR-26, INV-01…INV-06, CP-01, TST-16, TST-26. | |
| **Deliverables** | Hold persistence, takeover, expiry, server-computed total, booking reference. | |
| **Acceptance criteria** | AC-03, AC-04, AC-05; invariants INV-01…INV-06; TST-16, TST-26. | |
| **Capacity check** | 13 ≤ 16 provisional. | |

### Sprint 3 — Payment

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-3 | |
| **Weeks** | 7–8 | |
| **Goal** | Payment gateway integration, validation, and success handling. | |
| **Stories** | US-P-14 (8), US-P-15 (5) | |
| **Total points** | **13** | |
| **Tasks** | TASK-US-P-14 (+ subtasks) | |
| **Dependencies** | FR-27…FR-39, DQ-12, AC-06, AC-19, TST-20, TST-21, TST-22, TST-23, TST-24. | |
| **Deliverables** | Gateway client, server-to-server validation, fail-closed behaviour, success knowledge. | |
| **Acceptance criteria** | AC-06, AC-19; TST-20, TST-21, TST-22, TST-23, TST-24. | |
| **Capacity check** | 13 ≤ 16 provisional. | |

### Sprint 4 — Payment retry and duplicate capture refund

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-4 | |
| **Weeks** | 9–10 | |
| **Goal** | Retry handling and duplicate capture refund. | |
| **Stories** | US-P-16 (5), US-P-17 (5) | |
| **Total points** | **10** | |
| **Tasks** | TASK-US-P-17 | |
| **Dependencies** | FR-33, FR-35, AC-09, AC-10, DQ-13, TST-23, TST-24, TST-29. | |
| **Deliverables** | Retry without re-entry, duplicate capture refund path. | |
| **Acceptance criteria** | AC-09, AC-10; TST-23, TST-24, TST-29. | |
| **Capacity check** | 10 ≤ 16 provisional. | |

### Sprint 5 — Ticket issuance and cancellation information

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-5 | |
| **Weeks** | 11–12 | |
| **Goal** | Ticket issuance and cancellation information. | |
| **Stories** | US-P-18 (8), US-P-22 (5), US-P-26 (2) | |
| **Total points** | **15** | |
| **Tasks** | TASK-US-P-18 (+ subtasks), TASK-US-P-22 | |
| **Dependencies** | FR-40, FR-42, FR-44, FR-45, FR-46, FR-51, FR-54, AC-11, AC-12, AC-15, AC-16, TST-26, TST-28, TST-29. | |
| **Deliverables** | Ticket issuance/retrieval path, cancellation information, refund status tracking. | |
| **Acceptance criteria** | AC-11, AC-12, AC-15, AC-16; TST-26, TST-28, TST-29. | |
| **Capacity check** | 15 ≤ 16 provisional. | |

### Sprint 6 — Administration, notifications, hardening, launch readiness

| Field | Content |
|---|---|
| **Sprint** | S-6 |
| **Weeks** | 13–14 |
| **Goal** | Administration capability, notifications, audit, and launch readiness hardening. |
| **Stories** | US-A-05 (5), US-A-07 (5), US-A-09 (5), US-A-17 (5) |
| **Total points** | **20** |
| **Tasks** | TASK-US-A-05, TASK-US-A-07, TASK-US-A-09 |
| **Dependencies** | FR-61, FR-68, FR-73, FR-76, FR-79, AC-18, TST-13, TST-33, TST-34, TST-35. |
| **Deliverables** | Admin booking history/repair, role enforcement, immutable audit, hardening evidence. |
| **Acceptance criteria** | AC-18; TST-13, TST-33, TST-34, TST-35. |
| **Capacity check** | 20 > 16 provisional — split into S-6a and S-6b or trim. |

> **Note:** Sprint 6 exceeds the provisional capacity of 16 points. It must be trimmed or split before commitment; the plan below resolves this by splitting.

### Sprint 6a — Administration and audit

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-6a | |
| **Weeks** | 13–14 | |
| **Goal** | Admin booking history, repair, and role enforcement. | |
| **Stories** | US-A-05 (5), US-A-07 (5), US-A-09 (5) | |
| **Total points** | **15** | |
| **Deliverables** | Admin booking history/repair, role assignment enforcement. | |
| **Acceptance criteria** | FR-61, FR-73, FR-79; TST-13. | |

### Sprint 6b — Audit and hardening

| Field | Content | Value |
|---|---|---|
| **Sprint** | S-6b | |
| **Weeks** | 15–16 | |
| **Goal** | Immutable audit and security hardening evidence. | |
| **Stories** | US-A-17 (5) | |
| **Total points** | **5** | |
| **Deliverables** | Audit implementation, hardening tasks. | |
| **Acceptance criteria** | FR-68, AC-18; TST-35. | |

### Sprint 7 — Ticket inspection (conditional)

| Field | Content |
|---|---|
| **Sprint** | S-7 |
| **Weeks** | 17–18 |
| **Goal** | Conditional ticket inspection and boarding capability. |
| **Stories** | US-T-01, US-T-05, US-T-07 |
| **Total points** | — |
| **Deliverables** | Inspector module, validation, boarding record. |
| **Acceptance criteria** | Conditional on RQ-01 and RQ-05. |

---

## 4. Sprint dependencies

| Sprint | Depends on | Notes |
|---|---|---|
| S-0 | Approved backlog | — |
| S-1 | S-0 | Auth and catalogue/search foundations. |
| S-2 | S-1 | Hold requires catalogue/search reads. |
| S-3 | S-2 | Payment requires hold. |
| S-4 | S-3 | Ticket requires confirmed booking from payment. |
| S-5 | S-4 | Cancellation/refund requires confirmed booking. |
| S-6a/b | S-5 | Admin requires booking/payment/ticket data. |
| S-7 | S-6 | Inspector requires ticket model. |

---

## 5. Deliverables per sprint

| Sprint | Deliverables |
|---|---|
| S-0 | Planning closure, foundation task plan. |
| S-1 | Search API, catalogue baseline; auth/audit/logging baseline tasks started. |
| S-2 | Hold capability, server-computed total; INV checks. |
| S-3 | Payment gateway validation, fail-closed; success knowledge. |
| S-4 | Retry, duplicate capture refund. |
| S-5 | Ticket issuance, cancellation information, refund status. |
| S-6a | Admin booking history/repair, role enforcement. |
| S-6b | Audit, hardening. |
| S-7 | Conditional inspector capability. |

---

## 6. Sprint acceptance criteria summary

| Sprint | Acceptance criteria |
|---|---|
| S-0 | Planning source of truth confirmed. |
| S-1 | AC-01, AC-02; auth baseline. |
| S-2 | AC-03, AC-04, AC-05; INV-01…INV-06; TST-16, TST-26. |
| S-3 | AC-06, AC-19; TST-20–TST-24. |
| S-4 | AC-09, AC-10; TST-23, TST-24, TST-29. |
| S-5 | AC-11, AC-12, AC-15, AC-16; TST-26, TST-28, TST-29. |
| S-6a | FR-61, FR-73, FR-79; TST-13. |
| S-6b | FR-68, AC-18; TST-35. |
| S-7 | Conditional; RQ-01, RQ-05. |

---

## 7. Capacity and scope control

- No sprint backlog exceeds the provisional capacity of 16 points (S-6 originally did; split into S-6a/S-6b).
- Blocked stories remain excluded until decisions resolve.
- No work outside the approved backlog is planned.

---

## 8. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial sprint plan: 2-week sprints, provisional capacity, S-0 through S-7, dependencies, deliverables, acceptance criteria | Scrum Master / Engineering Manager |
