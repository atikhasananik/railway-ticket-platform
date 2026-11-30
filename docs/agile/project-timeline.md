# Project Timeline — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-11-30

## 1. Timeline overview

| Phase | Milestone | Sprint(s) | Theme |
|---|---|---|---|
| Phase 0 | MS-0 | S-0 | Planning closure |
| Phase 1 | MS-1 | S-1 | Security, identity, platform baseline |
| Phase 2 | MS-2 | S-2 | Catalogue, search, fares |
| Phase 3 | MS-3 | S-3 | Inventory, holds, booking |
| Phase 4 | MS-4 | S-4 | Payment |
| Phase 5 | MS-5 | S-5 | Tickets, notifications, cancellation/refund |
| Phase 6 | MS-6 | S-6a/b | Operations, reporting, hardening, launch readiness |
| Phase 7 | MS-7 | S-7 | Conditional inspection |

## 2. Releases

| Release | Content | Trigger |
|---|---|---|
| R-0 | Planning complete; backlog locked | End of S-0 |
| R-1 | Booking path MVP | After S-5 |
| R-2 | Launch readiness | After S-6b |

## 3. Testing and deployment time per milestone

| Milestone | Required testing | Deployment expectation |
|---|---|---|
| MS-0 | None | Planning docs only. |
| MS-1 | TST-11/13/35 | Staging deploy auth/audit baseline. |
| MS-2 | Search/API, TST-33 | Staging deploy catalogue/search. |
| MS-3 | Concurrency, TST-16/26 | Staging deploy hold. |
| MS-4 | Payment/IPN, TST-20…29 | Staging deploy gateway validation. |
| MS-5 | E2E, refund, TST-26/28/29 | Staging deploy ticket/cancel. |
| MS-6 | Admin, hardening, TST-13/33/34/35 | Production readiness deploy. |
| MS-7 | Conditional TST-35 | Conditional deploy. |

## 4. Critical path and dependencies

Critical path: MS-3 → MS-4 → MS-5 → MS-6 (hold → payment → ticket/cancel → launch readiness); payment confirmation chain gates release.

## 5. Status

Draft for review — version 0.2. Awaiting review and approval. No exact completion dates committed.
