# Product Backlog — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-11-30
**Author:** Senior Product Manager / Agile Project Manager
**Inputs:** `docs/requirements/`, `docs/architecture/`, `docs/database/`, `docs/api/`, `docs/agile/`

---

## 1. Purpose

This document is the **complete product backlog** for the Railway Ticket Booking System, expressed through the hierarchy:

**Project → Epic → Feature → User Story → Task → Subtask**

It consolidates the approved requirements, user stories, business rules, workflows, UX design, architecture, database design, API specification, security/payment plan, testing strategy, implementation roadmap, and Agile delivery documents into one backlog view.

## 2. Backlog registry

| Level | Count |
|---|---|
| Project | 1 |
| Epics | 3 |
| Features | 13 |
| User stories | 54 |
| Tasks | 16 |
| Subtasks | 9 |

## 3. Complete product backlog by epic

### Epic EVT-001 — Passenger booking lifecycle (P0 core; P1/P2 enhancements)

**Business objective:** Enable a passenger to discover, hold, pay, receive, and manage cancellation/refund/notifications for a railway journey end to end.

**Features:** FEAT-101 (journey discovery and booking hold), FEAT-102 (account and traveller management), FEAT-103 (booking creation and hold), FEAT-104 (payment), FEAT-105 (ticket issuance and retrieval), FEAT-106 (cancellation and refund), FEAT-107 (profile and notifications).

**Stories and acceptance criteria:** See `docs/agile/user-stories.md` (US-P-01…US-P-30). Critical paths:
- US-P-11: server-computed total and idempotency (AC-P-03.2…AC-P-03.4).
- US-P-14: SSLCommerz pay + fail-closed (AC-P-04.1…AC-P-04.2).
- US-P-18: ticket issuance/email (AC-P-05.1…AC-P-05.2; pending DQ-21).

**Tasks and subtasks:** TASK-US-P-11 (+ subtasks 1–3), TASK-US-P-14 (+ subtasks 1–3), TASK-US-P-17, TASK-US-P-18 (+ subtasks 1–3), TASK-US-P-22.

**Dependencies and risks:** FR-16…FR-26, FR-27…FR-39, FR-40…FR-60, CP-01, DQ-07/08/13/16/21; risks: hold-expiry race, fail-closed payment, refund ceiling, email delivery.

**Priority:** P0 core (US-P-11, US-P-14, US-P-18); P1/P2 enhancements (US-P-01…03, US-P-27…30).

### Epic EVT-002 — Administration and operations (P1 core for ops; P2 enhancements)

**Business objective:** Enable admin/operator operation over catalogue, bookings, refunds, reporting, audit.

**Features:** FEAT-201 (catalogue), FEAT-202 (booking/refund administration), FEAT-203 (user, role, policy management), FEAT-204 (reporting, reconciliation, audit).

**Stories and acceptance criteria:** See `docs/agile/user-stories.md` (US-A-01…US-A-17).

**Tasks:** TASK-US-A-05, TASK-US-A-06, TASK-US-A-07, TASK-US-A-09, TASK-US-A-14.

**Priority:** P1 for booking history/repair and role enforcement; P2 for fares/catalogue/audit/reporting.

### Epic EVT-003 — Ticket inspection (conditional; P2 pending decisions)

**Business objective:** Conditional inspector capability for ticket validation and boarding.

**Features:** FEAT-301 (ticket validation), FEAT-302 (boarding and invalid ticket handling).

**Stories:** US-T-01…US-T-07; tasks TASK-US-T-01, TASK-US-T-05.

**Priority:** Conditional on RQ-01 and RQ-05; blocked pending decisions.

## 4. Requirement coverage areas mapped to backlog

- Authentication and user management: US-P-04…09, US-A-09…13, tasks `TASK-US-A-09`.
- Stations, trains, routes, schedules, coaches: catalogue domain (US-A-01…02, US-P-01…03).
- Seat availability, reservations, bookings: US-P-10…13, tasks `TASK-US-P-11`.
- SSLCommerz payments: US-P-14…17, tasks `TASK-US-P-14`, `TASK-US-P-17`.
- Tickets and QR verification: US-P-18…20, US-T-01; tasks `TASK-US-P-18`, `TASK-US-T-01`.
- Cancellations and refunds: US-P-22…26, tasks `TASK-US-P-22`; unresolved policy (`DQ-08`, `DQ-13`).
- Notifications: US-P-29…30, task `TASK-US-P-18`.
- Dashboards: US-A-14, task `TASK-US-A-14`.

## 5. MVP scope

MVP = critical booking and payment path: journey search (US-P-01…03), hold + server-computed total (US-P-11), SSLCommerz payment (US-P-14), ticket issuance (US-P-18), plus baseline auth/admin audit/reporting required to operate it.

## 6. Future release scope

- Conditional ticket inspection (EVT-003).
- Full admin catalogue/fares/quotas.
- Partial group cancellation, railway-initiated remedies, manual admin refunds.
- Retention and notification preferences.

## 7. Missing work and unresolved requirements

- No invented policies: cancellation/refund/railway rules remain open (`DQ-07`, `DQ-08`, `DQ-13`, `CP-01…CP-18`).
- Missing items: foundation epic, operator stories, no-show, chargeback, notification preference management, retention, waitlist (see `docs/agile/product-backlog.md` missing work).

## 8. Duplicates

Refund execution overlap: US-P-23 vs US-A-06; tasks TASK-US-P-22 vs TASK-US-A-06.

## 9. Traceability

FR → AC → US → UC → TST maintained across requirements, stories, tasks, and testing strategy.

## 10. Status

Draft for review — version 0.2. Awaiting review and approval.
