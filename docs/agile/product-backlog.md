# Product Backlog — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30

## 1. Backlog registry

| Level | Count |
|---|---|
| Project | 1 |
| Epics | 3 |
| Features | 13 |
| User stories | 54 |
| Tasks | 16 |
| Subtasks | 9 |

## 2. Hierarchy

Project (PRJ-001) → Epic (EVT-001…003) → Feature (FEAT-101…107, FEAT-201…204, FEAT-301…302) → User Story (US-P/A/T-…) → Task → Subtask.

## 3. Conventions and fields

- Every item has a unique ID, title, description, parent, priority (P0–P3), status (Backlog/Ready/Conditional/Blocked), dependencies, and estimates where applicable.
- Priorities: P0 critical booking and payment; P1 important; P2 nice-to-have; P3 low.
- Stories: Ready / Conditional / Blocked.
- Tasks: Backend / Frontend / Database / Integration / Testing; linked to parent story.

## 4. Missing work

| Item | Description | Affected stories |
|---|---|---|
| Foundation engineering epic | CI/CD, observability, secrets rotation, deployment automation, performance baseline. | Cross-cutting; roadmap M6 |
| Operator role stories | No Operator stories at use case level (gap G-01). | UC-A-* |
| No-show handling | Undefined (gap G-08). | UC-P-06 |
| Chargeback handling | Undefined (gap G-06). | UC-P-04, UC-A-02 |
| Notification preference management | FR-59 covers language, not opt-in/channel choice (gap G-12). | UC-P-07 |
| Retention and data-subject requests | Undefined (gap G-07). | Cross-cutting |
| Waitlist handling | Undefined beyond DQ-09 (gap G-10). | UC-P-01 |

## 5. Duplicates

- Refund execution overlap: `US-P-23` (passenger refund) and `US-A-06` (admin manual refund) both trace to refund mechanics (FR-48, FR-51, FR-52, DQ-13). Task layer partially duplicates: `TASK-US-P-22` (cancellation/refund flow) and `TASK-US-A-06` (manual refund).

## 6. Traceability summary

| Story group | Use cases | Requirements | Acceptance criteria |
|---|---|---|---|
| US-P-01…US-P-30 | UC-P-01…UC-P-07 | FR-01…FR-79 | AC-01…AC-22 |
| US-A-01…US-A-17 | UC-A-01…UC-A-04 | FR-61…FR-79 | AC-14…AC-22 |
| US-T-01…US-T-07 | UC-T-01…UC-T-02 | FR-41, FR-43, RQ-01 | AC-11…AC-18 |

## 7. Status

Draft for review — version 0.1. Awaiting review and approval.
