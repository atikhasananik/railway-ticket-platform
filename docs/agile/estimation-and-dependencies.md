# Estimation and Dependencies — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Scrum Master and Engineering Manager
**Inputs:** `docs/product-backlog.md`, `docs/sprint-plan.md`, `docs/milestones.md`, `docs/roadmap.md`, `02-requirements.md` (`docs/02-requirements.md`)

---

## 1. Estimation method

- **Story points:** Fibonacci values 1, 2, 3, 5, 8, 13. No other values are used.
- **Effort:** T-shirt sizes (S, M, L) recorded separately on tasks; not the same scale as points.
- **Precision:** Estimates are provisional, not exact. They should be re-estimated after spike evidence.

## 2. Estimation assumptions

1. Story points cover the approved user story end to end where a decision is resolved; where a story is blocked or conditional, the estimate is partial or pending.
2. Points assume normal system complexity for the approved stack (MongoDB driver, Better Auth, SSLCommerz, outbox) unless a dependency forces additional work.
3. Blocked stories (pending DQ/RQ/CP) are excluded from committed capacity until decisions resolve.

## 3. Story point assignments

| Sprint | Stories | Points |
|---|---|---|
| S-1 | US-P-01 (3), US-P-02 (2), US-P-03 (2), US-A-01 (5) | 12 |
| S-2 | US-P-10 (5), US-P-11 (8) | 13 |
| S-3 | US-P-14 (8), US-P-15 (5) | 13 |
| S-4 | US-P-16 (5), US-P-17 (5) | 10 |
| S-5 | US-P-18 (8), US-P-22 (5), US-P-26 (2) | 15 |
| S-6a | US-A-05 (5), US-A-07 (5), US-A-09 (5) | 15 |
| S-6b | US-A-17 (5) | 5 |

## 4. Key story estimates and rationale

| Story ID | Title | Points | T-shirt effort | Complexity | Rationale |
|---|---|---|---|---|---|
| US-P-11 | See the total before paying | 8 | L | High | Booking hold, idempotency, server-computed total, DB transaction and unique constraints. |
| US-P-14 | Pay through the gateway | 8 | L | High | SSLCommerz session, server-to-server validation, IPN, fail-closed. |
| US-P-18 | Ticket by email | 8 | L | High | Ticket issuance, verification code, email outbox, retrieval. |
| US-P-10 | Hold seats while paying | 5 | L | Medium-high | Hold, takeover, expiry release. |
| US-P-17 | Duplicate capture refund | 5 | M | Medium | Duplicate capture detection and refund ceiling. |
| US-P-15 | Immediate payment success knowledge | 5 | M | Medium | Notification handling, success precedence. |
| US-P-16 | Retry failed payment | 5 | M | Medium | Retry without re-entry, failure handling. |
| US-P-22 | Cancellation information | 5 | M | Medium | Eligibility, refund display, bounded refund. |

## 5. Technical complexity

| Area | Stories | Complexity |
|---|---|---|
| Journey search and catalogue | US-P-01 to US-P-03, US-A-01 to US-A-04 | Low to medium |
| Booking hold and total | US-P-10, US-P-11, US-P-12, US-P-13 | Medium to high |
| Payment | US-P-14 to US-P-17 | High |
| Ticket and notification | US-P-18 to US-P-21, US-P-27 to US-P-30 | Medium to high |
| Cancellation and refund | US-P-22 to US-P-26 | Medium-high |
| Administration | US-A-05 to US-A-17 | Medium |

## 6. Risks and dependencies

| Risk / dependency | Affected stories | Mitigation |
|---|---|---|
| DQ-02 inventory source | US-P-01, US-P-03 | Resolve before S-2 commitment. |
| DQ-12 merchant/sandbox | US-P-14, US-P-17 | Resolve before Sprint 3. |
| DQ-13 refund execution | US-P-17, US-P-23, US-A-06 | Resolve before refund work. |
| RQ-01 inspector access | US-T-01 to US-T-07 | Conditional; hold until decision. |
| CP-01 hold TTL | US-P-10, US-P-11 | Policy value needed. |
| CP-05/CP-06 refund policy | US-P-22, US-P-23, US-P-24 | Policy value needed. |

## 7. Splitting recommendations

| Story | Points | Recommendation |
|---|---|---|
| US-P-11 | 8 | Split into backend hold/idempotency (3) and frontend/integration (5) if capacity pressure continues. |
| US-P-14 | 8 | Split into integration adapter (5) and backend validation/confirm (3). |
| US-P-18 | 8 | Split into ticket issuance backend (5) and email integration (3). |

## 8. Too-large stories and flags

- No story exceeds the Fibonacci ceiling of 13 points among estimated stories; the largest estimated items are 8 points and recommended for splitting.

## 9. Uncertain estimates and open decisions

- Blocked stories pending RQ-01, DQ-07, DQ-08, DQ-10, DQ-13, DQ-15, DQ-16, DQ-21, DQ-23, DQ-26, CP-01, CP-02, CP-03, CP-05, CP-06, CP-17 carry pending status and should not be committed.
- Conditional stories (pending CP/DQ) should be re-estimated after decision.

## 10. Capacity

- Provisional sprint capacity: 16 points per 2-week sprint.
- Planned committed points per sprint: S-1 12, S-2 13, S-3 13, S-4 10, S-5 15, S-6a 15, S-6b 5 — all within provisional capacity except S-6 (split).

## 11. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial estimation and dependency register | Scrum Master / Engineering Manager |
