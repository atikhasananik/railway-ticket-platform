# Project Timeline — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Scrum Master and Engineering Manager
**Inputs:** `docs/sprint-plan.md`, `docs/milestones.md`, `docs/roadmap.md`, `docs/product-backlog.md`

---

## 1. Timeline overview

| Phase | Milestone | Sprint(s) | Weeks | Key deliverable |
|---|---|---|---|---|
| Phase 0 | MS-0 | S-0 | 1–2 | Planning closure |
| Phase 1 | MS-1 | S-1 | 3–4 | Security, identity, platform baseline |
| Phase 2 | MS-2 | S-2 | 5–6 | Catalogue, search, fares, hold |
| Phase 3 | MS-3 | S-3 | 7–8 | Payment |
| Phase 4 | MS-4 | S-4 | 9–10 | Retry and duplicate refund |
| Phase 5 | MS-5 | S-5 | 11–12 | Ticket issuance, cancellation information |
| Phase 6 | MS-6 | S-6a, S-6b | 13–16 | Administration, audit, hardening |
| Phase 7 | MS-7 | S-7 | 17–18 | Conditional inspector |

## 2. Gantt-style timeline

```
Weeks:   1-2   3-4   5-6   7-8   9-10  11-12 13-14 15-16 17-18
--------------------------------------------------------------------
MS-0      [#####]
MS-1        [#####]
MS-2           [#####]
MS-3              [#####]
MS-4                 [#####]
MS-5                      [#####]
MS-6a                       [#####]
MS-6b                            [#####]
MS-7                                [#####]
```

- MS-0 occupies Sprint 0 (weeks 1–2).
- MS-1 occupies Sprint 1 (weeks 3–4).
- MS-2 occupies Sprints 2 (weeks 5–6).
- MS-3 occupies S-3 (weeks 7–8).
- MS-4 occupies S-4 (weeks 9–10).
- MS-5 occupies S-5 (weeks 11–12).
- MS-6 occupies S-6a/S-6b (weeks 13–16).
- MS-7 occupies S-7 (weeks 17–18, conditional).

## 3. Release milestones

| Release | Content | Trigger |
|---|---|---|
| R-0 | Planning complete; backlog locked | End of Sprint 0 |
| R-1 | Booking path MVP | After Sprint 5 (ticket and cancellation information) |
| R-2 | Launch readiness | After Sprint 6b |

## 4. Testing and deployment time per milestone

| Milestone | Required testing | Deployment expectation |
|---|---|---|
| MS-0 | None | Planning documentation only. |
| MS-1 | TST-11, TST-13, TST-35 | Staging deploy for auth/audit baseline. |
| MS-2 | Search/API tests, TST-33 | Staging deploy for catalogue/search. |
| MS-3 | TST-16, TST-26, concurrency tests | Staging deploy for hold. |
| MS-4 | TST-20–TST-24, payment/IPN tests | Staging deploy for gateway validation. |
| MS-5 | TST-26, TST-28, TST-29, E2E | Staging deploy for ticket/cancel. |
| MS-6 | TST-13, TST-33, TST-34, TST-35, admin tests | Production readiness deploy. |
| MS-7 | Conditional TST-35 | Conditional deploy. |

**Estimated testing time per sprint:** within each sprint for implemented stories; critical payment/booking scenarios additionally in dedicated test sprints before release.

**Estimated deployment time:** staging per milestone (same artefacts promoted to production at release R-2); forward migration before new instances.

## 5. Critical path and dependencies

- Critical path: MS-3 → MS-4 → MS-5 → MS-6 (booking hold → payment → ticket/cancel → launch readiness).
- Sprint N+1 depends on Sprint N deliverables where shared state or contracts are involved.

## 6. Open inputs

- Story point estimates and effort assignments from `docs/estimation-and-dependencies.md`.
- Real velocity and team capacity (unknown; provisional plan used).

## 7. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial project timeline: milestone/sprint mapping, Gantt view, release milestones, testing and deployment estimates | Scrum Master / Engineering Manager |
