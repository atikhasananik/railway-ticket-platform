# Engineering Roadmap — Railway Ticket Booking System

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Engineering Lead
**Inputs:** `docs/product-backlog.md`, `docs/12-implementation-roadmap.md`, `docs/11-testing-strategy.md`, `docs/02-requirements.md`

---

## 0. Document control

| Item | Value |
|---|---|
| **Document** | Engineering Roadmap |
| **Version** | 0.1 |
| **Status** | Draft for review |
| **Date** | 2026-11-30 |
| **Author** | Senior Engineering Lead |
| **Inputs** | Product backlog, implementation roadmap, testing strategy, requirements |

---

## 1. Purpose and source of truth

This document converts the approved product backlog into an execution sequence.

The approved project documentation remains the source of truth:

- Requirements: `02-requirements.md`
- User stories: `03-user-stories.md`
- Use cases: `use-cases.md`
- User stories detail: `user-stories.md`
- Business rules: `04-business-rules.md`
- Workflows: `05-workflows-and-edge-cases.md`
- UX design: `06-ux-design.md`
- Architecture: `07-system-architecture.md`
- Database design: `08-database-design.md`
- API specification: `09-api-specification.md`
- Security and payment: `10-security-and-payment.md`
- Testing strategy: `11-testing-strategy.md`
- Implementation roadmap: `12-implementation-roadmap.md`
- Product backlog: `product-backlog.md`

No new requirements are created during execution without approval.

---

## 2. Engineering project management rules applied

The following engineering project management rules are applied to this roadmap:

1. The approved project documentation is the source of truth.
2. Before implementing any feature: find its Epic, User Story, Acceptance Criteria, Task, and Subtasks.
3. Confirm dependencies are complete.
4. Work only on approved backlog items.
5. Update task status as work progresses.
6. Never mark incomplete work as done.
7. Run required tests before marking tasks complete.
8. Update documentation when implementation decisions change.
9. Never silently change scope or architecture.
10. Report blockers and request approval for scope changes.

Statuses used:

| Status | Meaning |
|---|---|
| **Backlog** | Accepted for planning, not started. |
| **Ready** | Approved and ready to be pulled into a sprint. |
| **In Progress** | Work started. |
| **In Review** | Implementation complete, awaiting review. |
| **Testing** | Implementation and review complete; test execution in progress. |
| **Done** | Complete and verified. |
| **Blocked** | Waiting on a dependency or decision. |

Traceability is maintained from requirements → implementation → tests.

---

## 3. Roadmap structure

The execution roadmap is organised into phases that map to the implementation milestones:

| Phase | Execution milestone | Implementation milestone | Primary backlog epics |
|---|---|---|---|
| Phase 0 | MS-0 | — | Planning and foundation closure |
| Phase 1 | MS-1 | M1 | Security, identity, platform baseline |
| Phase 2 | MS-2 | M2 | Catalogue, search, fares |
| Phase 3 | MS-3 | M3 | Inventory, holds, booking |
| Phase 4 | MS-4 | M4 | Payment |
| Phase 5 | MS-5 | M5 | Tickets, notifications, cancellation and refund |
| Phase 6 | MS-6 | M6 | Operations, reporting, hardening, launch readiness |
| Phase 7 | MS-7 | M7 | Ticket inspection (conditional) |

---

## 4. Milestones and sprint alignment

| Milestone | Implementation milestone | Sprint(s) | Primary stories | Deliverables |
|---|---|---|---|---|
| MS-0 | — | Sprint 0 | — | Backlog closure, foundation tasks |
| MS-1 | M1 | Sprint 1 | US-A-09, US-P-06, US-A-17 | Auth/session, audit, logging baseline |
| MS-2 | M2 | Sprint 2 | US-P-01, US-P-02, US-P-03, US-A-01 | Catalogue and authoritative search |
| MS-3 | M3 | Sprint 3 | US-P-10, US-P-11 | Seat hold and server-computed total |
| MS-4 | M4 | Sprint 4 | US-P-14, US-P-15, US-P-16, US-P-17 | Payment gateway, validation, retry, duplicate refund |
| MS-5 | M5 | Sprint 5 | US-P-18, US-P-22, US-P-26, US-P-27, US-P-29 | Ticket issuance, cancellation information, notifications |
| MS-6 | M6 | Sprint 6 | US-A-05, US-A-07, US-A-09, US-A-14, US-A-17 | Administration, reporting, audit, hardening |
| MS-7 | M7 | Sprint 7 | US-T-01, US-T-05, US-T-07 | Ticket inspection and boarding (conditional) |

---

## 5. Critical path

The critical path runs through the passenger booking lifecycle:

FEAT-103 (booking hold) → FEAT-104 (payment) → FEAT-105 (ticket issuance) → FEAT-106 (cancellation and refund) → FEAT-107 (notifications).

Corresponding milestones:

MS-3 (hold) → MS-4 (payment) → MS-5 (ticket and cancellation/refund) → MS-6 (launch readiness).

The payment confirmation chain (IPN validation, idempotency, fail-closed) is the highest-risk critical segment and gates release per the testing strategy.

---

## 6. Dependencies between milestones

| Milestone | Depends on | Blocks |
|---|---|---|
| MS-0 | Approved backlog and decisions | MS-1 |
| MS-1 | D11, D12, security plan | MS-2 |
| MS-2 | DQ-02, DQ-19, FR-01…FR-07 | MS-3 |
| MS-3 | CP-01, INV-01…INV-06, TS-01…TS-10 | MS-4 |
| MS-4 | DQ-11, DQ-12, DQ-13, DQ-15, FR-27…FR-39, FR-35 | MS-5 |
| MS-5 | DQ-07, DQ-08, DQ-16, DQ-21, FR-40…FR-60, FR-46…FR-53 | MS-6 |
| MS-6 | FR-61…FR-74, NFR-01…NFR-26, NFR-34 | MS-7 (conditional) |
| MS-7 | RQ-01, RQ-05, DQ-07, FR-43, FR-74 | Release |

---

## 7. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial engineering roadmap aligned to approved product backlog and milestones; engineering project management rules applied | Senior Engineering Lead |
