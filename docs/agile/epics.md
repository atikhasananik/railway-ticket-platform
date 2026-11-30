# Epics — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30

---

## 1. Project

| ID | Name | Parent | Objective |
|---|---|---|---|
| PRJ-001 | Railway Ticket Booking System Backlog | — | Deliver the approved railway ticket booking capability across discovery, booking, payment, ticketing, administration, and conditional inspection. |

## 2. Epic EVT-001 — Passenger booking lifecycle (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-001 |
| **Objective** | Deliver the end-to-end passenger journey: search, hold, pay, ticket, cancel/refund, notify. |
| **Scope** | Passenger-facing booking path, account/traveller management, payment, ticket issuance/retrieval, cancellation and refund information. |
| **Features** | FEAT-101 Journey discovery and booking hold; FEAT-102 Account and traveller management; FEAT-103 Booking creation and hold; FEAT-104 Payment; FEAT-105 Ticket issuance and retrieval; FEAT-106 Cancellation and refund; FEAT-107 Profile and notifications. |
| **Stories** | US-P-01 … US-P-30. |

## 3. Epic EVT-002 — Administration and operations (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-002 |
| **Objective** | Deliver admin and operator capability: catalogue, bookings, refunds, roles, parameters, reporting, reconciliation, audit. |
| **Scope** | Admin back-office, ops service, reporting, reconciliation, audit, user/role/policy management. |
| **Features** | FEAT-201 Catalogue management; FEAT-202 Booking and refund administration; FEAT-203 User, role, and policy management; FEAT-204 Reporting, reconciliation, and audit. |
| **Stories** | US-A-01 … US-A-17. |

## 4. Epic EVT-003 — Ticket inspection (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-003 |
| **Objective** | Deliver conditional ticket validation and boarding capability. |
| **Scope** | Inspector access decision (`RQ-01`), validation, boarding, invalid-ticket handling. |
| **Features** | FEAT-301 Ticket validation; FEAT-302 Boarding and invalid ticket handling. |
| **Stories** | US-T-01 … US-T-07. |

## 5. Cross-epic dependencies

- EVT-001 → EVT-002 (admin refund/repair depends on payment and booking data).
- EVT-003 → conditional on RQ-01 and RQ-05; depends on ticket model from EVT-001.
- EVT-002 → depends on booking, payment, ticket data from EVT-001.

## 6. Status

Draft for review — version 0.1. Awaiting review and approval.
