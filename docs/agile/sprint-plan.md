# Sprint Plan — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-11-30

## 1. Sprint model

- Sprint length: 2 weeks.
- Provisional capacity: 16 story points per sprint (assumed 2 engineers at 8 points each).
- No sprint backlog exceeds provisional capacity without re-plan.

## 2. Sprint backlogs and goals

| Sprint | Goal | Stories | Points | Status |
|---|---|---|---|---|
| S-0 | Planning and foundation closure | — | — | Draft |
| S-1 | Catalogue, search, fares | US-P-01 (3), US-P-02 (2), US-P-03 (2), US-A-01 (5) | 12 | Draft |
| S-2 | Inventory, hold, booking | US-P-10 (5), US-P-11 (8) | 13 | Draft |
| S-3 | Payment | US-P-14 (8), US-P-15 (5) | 13 | Draft |
| S-4 | Retry and duplicate refund | US-P-16 (5), US-P-17 (5) | 10 | Draft |
| S-5 | Ticket issuance and cancellation information | US-P-18 (8), US-P-22 (5), US-P-26 (2) | 15 | Draft |
| S-6a | Administration and audit | US-A-05 (5), US-A-07 (5), US-A-09 (5) | 15 | Draft |
| S-6b | Audit and hardening | US-A-17 (5) | 5 | Draft |
| S-7 | Conditional inspector | US-T-01, US-T-05, US-T-07 | — | Conditional |

## 3. Sprint dependencies

| Sprint | Depends on |
|---|---|
| S-0 | Approved backlog |
| S-1 | S-0 |
| S-2 | S-1 |
| S-3 | S-2 |
| S-4 | S-3 |
| S-5 | S-4 |
| S-6a/b | S-5 |
| S-7 | S-6 |

## 4. Time allocations per sprint

- Development, integration, QA, bug fixing, and deployment time are estimated per milestone/sprint but no exact dates or capacity are committed.

## 5. Status

Draft for review — version 0.2. Awaiting review and approval. Sprint planning not yet executed.
