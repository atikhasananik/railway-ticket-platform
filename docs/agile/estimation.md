# Estimation — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Author:** Senior Agile Delivery Manager
**Inputs:** `docs/agile/product-backlog.md`, `docs/agile/task-breakdown.md`, `docs/agile/epics.md`, `docs/12-implementation-roadmap.md`, `docs/estimation-and-dependencies.md`

---

## 1. Estimation method

- Fibonacci story points: 1, 2, 3, 5, 8, 13.
- Points are provisional estimates, not exact durations.
- Complexity (low / medium / high) and effort (S / M / L) recorded alongside points.

## 2. Story point assignments (approved estimates)

| Story | Title | Points | Complexity | Rationale |
|---|---|---|---|---|
| US-P-01 | Search for journeys | 3 | Low-medium | Catalogue + search reads. |
| US-P-02 | Sort and filter results | 2 | Low | Result-set handling. |
| US-P-03 | Full stop list and fare breakdown | 2 | Low-medium | Fare reads. |
| US-P-10 | Hold seats while paying | 5 | Medium-high | Hold, takeover, expiry. |
| US-P-11 | See the total before paying | 8 | High | Hold, idempotency, server-computed total, DB transaction. |
| US-P-14 | Pay through the gateway | 8 | High | SSLCommerz, fail-closed, IPN. |
| US-P-15 | Immediate payment success knowledge | 5 | Medium | Success precedence, notifications. |
| US-P-16 | Retry failed payment | 5 | Medium | Retry without re-entry. |
| US-P-17 | Duplicate capture refund | 5 | Medium | Duplicate detection, refund ceiling. |
| US-P-18 | Ticket by email | 8 | High | Issuance, outbox, retrieval. |
| US-P-22 | Cancellation and refund flow | 5 | Medium-high | Eligibility, bounded refund. |
| US-A-05 | Booking history | 5 | Medium | Admin query. |
| US-A-07 | Controlled repair | 5 | Medium | Repair workflow. |
| US-A-09 | Role assignment | 5 | Medium | RBAC. |
| US-A-14 | Reconciliation and reporting | 8 | High | Settlement matching, audit. |

## 3. Too-large stories and splitting proposals

| Story | Points | Split into | Rationale |
|---|---|---|---|
| US-P-11 | 8 | Hold + idempotency backend (3) / integration (5) | Hold, idempotency, server-computed total span persistence and API. |
| US-P-14 | 8 | Gateway adapter (5) / validation and confirm (3) | Integration + validation are distinct concerns. |
| US-P-18 | 8 | Issuance backend (5) / email delivery (3) | Ticket issuance and outbox/email are separable. |
| US-A-14 | 8 | Reporting (5) / reconciliation/audit (3) | Reporting vs. reconciliation/audit separation. |

## 4. Technical dependencies

| Dependency | From | To | Type |
|---|---|---|---|
| Hold → Payment | US-P-11 / TASK-US-P-11 → US-P-14 / TASK-US-P-14 | Booking hold must exist before payment | Data/state |
| Payment → Ticket | US-P-14 / TASK-US-P-14 → US-P-18 / TASK-US-P-18 | Confirmed booking required before ticket issuance | State transition |
| Ticket → Inspection | US-T-01 → FEAT-301 | Inspector depends on ticket model | Conditional |
| Admin → Booking/Payment/Ticket | US-A-05…A-14 → booking/payment/ticket data | Admin features consume downstream data | Read models |

## 5. Parallelizable tasks

- Admin reporting (`TASK-US-A-14`) and audit tasks can proceed in parallel with passenger-facing booking work once data models exist.
- Database tasks (index/constraint design) can be prepared in parallel with backend module scaffolding.
- Frontend tasks for read-only catalogue screens can parallelize with backend search tasks where contracts are stable.

## 6. Critical-path tasks

- `TASK-US-P-11` → `TASK-US-P-14` → `TASK-US-P-18` → `TASK-US-P-22` — critical path through booking hold, payment, ticket issuance, cancellation/refund.
- Highest-risk critical segment: payment confirmation chain (server-validated, fail-closed, idempotent) — gates release per testing strategy.

## 7. Milestones and estimates

- MS-0: planning closure (est. 0 points of development).
- MS-1: security/auth baseline (est. small).
- MS-2: catalogue/search/fares.
- MS-3: inventory/hold/booking.
- MS-4: payment.
- MS-5: ticket/cancel/refund/notifications.
- MS-6: operations/reporting/hardening/launch.
- MS-7: conditional inspection.

## 8. Sprint roadmap and time allocations

- Sprints S-0…S-7, two-week duration, provisional capacity 16 points/sprint.
- Time allocations per milestone (approximate, no exact dates): development, integration, QA, bug fixing, deployment.

## 9. Unknowns

- Team size, daily availability, target deadline not yet provided — to be asked.

## 10. Status

Draft for review — version 0.1. Awaiting review and approval.
