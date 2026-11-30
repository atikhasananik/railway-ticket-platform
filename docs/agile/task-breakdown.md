# Task Breakdown — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30

## 1. Epic → Feature → Story → Task → Subtask mapping

| Epic | Feature | Story | Task(s) | Subtasks |
|---|---|---|---|---|
| EVT-001 | FEAT-103 | US-P-11 | TASK-US-P-11 | TASK-US-P-11-1, TASK-US-P-11-2, TASK-US-P-11-3 |
| EVT-001 | FEAT-104 | US-P-14 | TASK-US-P-14 | TASK-US-P-14-1, TASK-US-P-14-2, TASK-US-P-14-3 |
| EVT-001 | FEAT-104 | US-P-17 | TASK-US-P-17 | — |
| EVT-001 | FEAT-105 | US-P-18 | TASK-US-P-18 | TASK-US-P-18-1, TASK-US-P-18-2, TASK-US-P-18-3 |
| EVT-001 | FEAT-106 | US-P-22 | TASK-US-P-22 | — |
| EVT-002 | FEAT-202 | US-A-05 | TASK-US-A-05 | — |
| EVT-002 | FEAT-202 | US-A-06 | TASK-US-A-06 | — |
| EVT-002 | FEAT-202 | US-A-07 | TASK-US-A-07 | — |
| EVT-002 | FEAT-203 | US-A-09 | TASK-US-A-09 | — |
| EVT-002 | FEAT-204 | US-A-14 | TASK-US-A-14 | — |
| EVT-003 | FEAT-301 | US-T-01 | TASK-US-T-01 | — |
| EVT-003 | FEAT-302 | US-T-05 | TASK-US-T-05 | — |

## 2. Task fields and types

| Task | Type | Parent story | Priority | Status | Dependencies | Estimates |
|---|---|---|---|---|---|---|
| TASK-US-P-01 | Backend | US-P-01 | P2 | Planned | DQ-02, FR-01…FR-07 | S |
| TASK-US-P-02 | Backend | US-P-02 | P2 | Planned | FR-03 | S |
| TASK-US-P-03 | Backend | US-P-03 | P2 | Planned | FR-07, FR-17, TST-03 | M |
| TASK-US-P-10 | Backend | US-P-10 | P2 | Conditional | FR-19, FR-20, CP-01 | L |
| TASK-US-P-11 | Backend | US-P-11 | P0 | Planned | FR-17, FR-19, FR-23, AC-03…AC-05 | L |
| TASK-US-P-14 | Integration | US-P-14 | P0 | Planned | FR-27, FR-28, DQ-12, AC-06, AC-19 | L |
| TASK-US-P-17 | Backend | US-P-17 | P2 | Conditional | FR-35, AC-10, DQ-13 | M |
| TASK-US-P-18 | Integration | US-P-18 | P0 | Planned | FR-40, FR-42, FR-54, DQ-21, AC-11, AC-12 | L |
| TASK-US-P-22 | Backend | US-P-22 | P2 | Blocked | FR-46, FR-47, FR-52, AC-15, AC-16 | L |
| TASK-US-A-05 | Backend | US-A-05 | P1 | Ready | FR-61, AC-A-02.1 | M |
| TASK-US-A-06 | Backend | US-A-06 | P2 | Blocked | FR-65, FR-52, DQ-13 | L |
| TASK-US-A-07 | Backend | US-A-07 | P1 | Ready | FR-73, FR-38, AC-A-02.1 | M |
| TASK-US-A-09 | Backend | US-A-09 | P1 | Ready | FR-76, FR-79, AC-A-03.1 | M |
| TASK-US-A-14 | Backend | US-A-14 | P2 | Ready | FR-66, FR-67, FR-69, AC-14, AC-18 | L |
| TASK-US-T-01 | Backend | US-T-01 | P2 | Blocked | FR-41, FR-43, DQ-07, RQ-01, AC-T-01.1…AC-T-01.3 | L |
| TASK-US-T-05 | Backend | US-T-05 | P2 | Blocked | RQ-03, FR-43, AC-T-02.1, AC-T-02.2 | M |

## 3. Critical-path task chain

FEAT-103 (hold) → FEAT-104 (payment) → FEAT-105 (ticket issuance) → FEAT-106 (cancellation/refund) → FEAT-107 (notifications).

Corresponding execution tasks: `TASK-US-P-11` → `TASK-US-P-14` → `TASK-US-P-18` → `TASK-US-P-22`.

## 4. Critical-path subtasks

- `TASK-US-P-11-1` — hold persistence with unique seat-leg key.
- `TASK-US-P-11-2` — server-computed total guard.
- `TASK-US-P-11-3` — booking idempotency.
- `TASK-US-P-14-1` — gateway client adapter.
- `TASK-US-P-14-2` — server-to-server validation on confirm.
- `TASK-US-P-14-3` — fail-closed error handling.
- `TASK-US-P-18-1` — ticket document with code hash.
- `TASK-US-P-18-2` — email outbox enqueue.
- `TASK-US-P-18-3` — retrieval path for guests.

## 5. Splitting recommendations

| Story | Points | Recommendation |
|---|---|---|
| US-P-11 | 8 | Split hold/idempotency (3) and integration (5) under pressure. |
| US-P-14 | 8 | Split gateway adapter (5) and validation/confirm (3). |
| US-P-18 | 8 | Split issuance (5) and email delivery (3). |

## 6. Status

Draft for review — version 0.1. Awaiting review and approval.
