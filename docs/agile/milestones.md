# Milestones — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-11-30

## 1. Milestone model

| Milestone | Implementation milestone | Sprint | Theme |
|---|---|---|---|
| MS-0 | — | S-0 | Planning and foundation closure |
| MS-1 | M1 | S-1 | Security, identity, platform baseline |
| MS-2 | M2 | S-2 | Catalogue, search, fares |
| MS-3 | M3 | S-3 | Inventory, holds, booking |
| MS-4 | M4 | S-4 | Payment |
| MS-5 | M5 | S-5 | Tickets, notifications, cancellation/refund |
| MS-6 | M6 | S-6a/b | Operations, reporting, hardening, launch readiness |
| MS-7 | M7 | S-7 | Conditional ticket inspection |

## 2. Milestone objectives and deliverables

| Milestone | Objective | Deliverables | Acceptance |
|---|---|---|---|
| MS-0 | Planning closure | Backlog lock, decisions | Planning source of truth confirmed. |
| MS-1 | Security, identity, platform baseline | Auth/audit/logging baseline; Better Auth database sessions; RBAC. | TST-11/13/35; FR-09…12, FR-68…79. |
| MS-2 | Catalogue, search, fares | Catalogue API, search API with availability, fare reads. | AC-01/02; FR-01…07. |
| MS-3 | Inventory, holds, booking | Hold persistence, takeover, expiry, server-computed total, idempotency. | AC-03…05; INV-01…06. |
| MS-4 | Payment | Gateway client, fail-closed validation, IPN, refund ceiling. | AC-06/19; TST-20…24. |
| MS-5 | Tickets, notifications, cancellation/refund | Issuance, outbox, cancellation/refund, notifications. | AC-11…16; TST-26/28/29. |
| MS-6 | Operations, reporting, hardening, launch | Admin, reporting, audit, hardening, performance. | FR-61…74; AC-14/17/18/22. |
| MS-7 | Conditional inspection | Inspector module, validation, boarding. | Conditional on RQ-01/RQ-05. |

## 3. Milestone dependencies

MS-0 → MS-1 → MS-2 → MS-3 → MS-4 → MS-5 → MS-6 → MS-7 (conditional).

## 4. Status

Draft for review — version 0.2. Awaiting review and approval.
