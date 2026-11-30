# Product Backlog — Railway Ticket Booking System

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Product Owner and Technical Lead
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `06-ux-design.md` v0.2, `07-system-architecture.md` v0.2, `11-testing-strategy.md` v0.1, `12-implementation-roadmap.md` v0.1

---

## 0. Document control

### 0.1 Purpose

This document converts the approved requirements, user stories, use cases, business rules, workflows, UX design, architecture, security plan, testing strategy, and roadmap into a structured Agile product backlog.

### 0.2 Scope and non-goals

In scope: the product backlog hierarchy (Project → Epic → Feature → User Story → Task → Subtask), item fields, priorities, dependencies, acceptance criteria, tasks, and subtasks for the approved planning set.

Not in scope: sprint planning, release scheduling, portfolio prioritization beyond the approved epics, or implementation.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or acceptance criterion. |
| **C** | Conditional — pending a decision. |
| **B** | Blocked — pending a decision or policy value. |

### 0.4 Backlog conventions

- Hierarchy: Project → Epic → Feature → User Story → Task → Subtask.
- Every item has a unique ID, title, description, parent ID, priority (P0–P3), dependencies, estimated effort (where appropriate), status, and — for stories — acceptance criteria in Given/When/Then form.
- Priorities: P0 critical booking and payment; P1 important; P2 nice-to-have; P3 low.
- Stories are placed under features, features under epics, epics under the project.
- Tasks are engineering work items (backend, frontend, database, integration, testing) and are always linked to a user story through the parent chain.
- Subtasks are small, actionable steps under a task.

---

## 1. Backlog registry

| Level | Count |
|---|---|
| Project | 1 |
| Epics | 3 |
| Features | 13 |
| User stories | 54 |
| Tasks | 16 |
| Subtasks | 9 |

---

## 2. Project

### PRJ-001 — Railway Ticket Booking System Backlog

| Field | Content |
|---|---|
| **Unique ID** | PRJ-001 |
| **Title** | Railway Ticket Booking System Backlog |
| **Description** | Backlog for the approved planning documents of the Railway Ticket Booking System: requirements, user stories, use cases, business rules, workflows, UX design, architecture, database design, API specification, security and payment plan, testing strategy, and implementation roadmap. |
| **Parent ID** | — |
| **Priority** | P0 |
| **Dependencies** | None |
| **Estimated effort** | L |
| **Status** | Draft |

---

## 3. Epics, features, and user stories

### 3.1 Epic EVT-001 — Passenger booking lifecycle (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-001 |
| **Name** | Passenger booking lifecycle |
| **Parent ID** | PRJ-001 |

#### Feature FEAT-101 — Journey discovery and booking hold

| Field | Content |
|---|---|
| **Feature ID** | FEAT-101 |
| **Name** | Journey discovery and booking hold |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-01 | Search for journeys | P2 | Ready | AC-P-01.1 to AC-P-01.4 |
| US-P-02 | Sort and filter results | P2 | Ready | FR-03 |
| US-P-03 | Full stop list and fare breakdown | P2 | Ready | AC-P-03.1, AC-P-03.2 |

#### Feature FEAT-102 — Account and traveller management

| Field | Content |
|---|---|
| **Feature ID** | FEAT-102 |
| **Name** | Account and traveller management |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-04 | Guest booking | Pending (DQ-16) | Blocked | AC-P-02.1 |
| US-P-05 | Returning passenger sign-in | Pending (DQ-16) | Blocked | AC-P-02.2 |
| US-P-06 | Password reset | P2 | Ready | AC-P-02.3, AC-P-02.4 |
| US-P-07 | Traveller details | P2 | Ready | AC-P-02.4 |
| US-P-08 | Book for family members | Pending (conditional) | Conditional | AC-P-02.2 |
| US-P-09 | Identity verification | Pending (DQ-17) | Blocked | AC-P-02.4 |

#### Feature FEAT-103 — Booking creation and hold

| Field | Content |
|---|---|
| **Feature ID** | FEAT-103 |
| **Name** | Booking creation and hold |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-10 | Hold seats while paying | Pending (CP-01) | Conditional | AC-P-03.1, AC-P-03.3 |
| US-P-11 | See the total before paying | P0 | Ready | AC-P-03.2, AC-P-03.4 |
| US-P-12 | Add several passengers to one booking | Pending (CP-03) | Conditional | AC-P-03.3 |
| US-P-13 | Clear booking reference | P2 | Ready | AC-P-03.4 |

#### Feature FEAT-104 — Payment

| Field | Content |
|---|---|
| **Feature ID** | FEAT-104 |
| **Name** | Payment |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-14 | Pay through the gateway | P0 | Ready | AC-P-04.1, AC-P-04.2 |
| US-P-15 | Immediate payment success knowledge | P0 | Ready | AC-P-04.2, AC-P-04.4 |
| US-P-16 | Retry failed payment without re-entering details | P0 | Ready | AC-P-04.3, AC-P-04.4 |
| US-P-17 | Duplicate capture refund | Pending (DQ-13) | Conditional | AC-P-04.1, AC-10 |

#### Feature FEAT-105 — Ticket issuance and retrieval

| Field | Content |
|---|---|
| **Feature ID** | FEAT-105 |
| **Name** | Ticket issuance and retrieval |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-18 | Ticket by email | P0 | Ready | AC-P-05.1, AC-P-05.2 |
| US-P-19 | Download ticket later | P2 | Ready | AC-P-05.2 |
| US-P-20 | Ticket checkable at boarding | Pending (DQ-07) | Blocked | AC-P-05.1 |
| US-P-21 | Re-send ticket | P2 | Ready | AC-P-05.2 |

#### Feature FEAT-106 — Cancellation and refund

| Field | Content |
|---|---|
| **Feature ID** | FEAT-106 |
| **Name** | Cancellation and refund |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-22 | Cancellation information | Pending (DQ-08) | Blocked | AC-P-06.1 |
| US-P-23 | Refund to original instrument | Pending (DQ-08, DQ-13) | Blocked | AC-P-06.2, AC-P-06.3 |
| US-P-24 | Partial group cancellation | Pending (DQ-08) | Blocked | AC-P-06.2 |
| US-P-25 | Railway-initiated remedy | Pending (DQ-08) | Blocked | AC-P-06.3 |
| US-P-26 | Refund status tracking | P2 | Ready | AC-P-06.3 |

#### Feature FEAT-107 — Profile and notifications

| Field | Content |
|---|---|
| **Feature ID** | FEAT-107 |
| **Name** | Profile and notifications |
| **Parent ID** | EVT-001 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-P-27 | Update contact details | P2 | Ready | AC-P-07.1 |
| US-P-28 | Confirm new email address | P2 | Ready | AC-P-07.1 |
| US-P-29 | Booking and refund notifications | P1 | Ready | AC-P-07.2 |
| US-P-30 | Re-send missing confirmation | P2 | Ready | AC-P-07.2 |

### 3.2 Epic EVT-002 — Administration and operations (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-002 |
| **Name** | Administration and operations |
| **Parent ID** | PRJ-001 |

#### Feature FEAT-201 — Catalogue management

| Field | Content |
|---|---|
| **Feature ID** | FEAT-201 |
| **Name** | Catalogue management |
| **Parent ID** | EVT-002 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-A-01 | Maintain catalogue | Pending (DQ-23) | Blocked | AC-A-01.3 |
| US-A-02 | Set fares | Pending (DQ-23) | Blocked | AC-A-01.1, AC-A-01.2 |
| US-A-03 | Fare change audit | Pending (DQ-23) | Blocked | AC-A-01.3 |
| US-A-04 | Allocate quotas | Pending (DQ-10, DQ-23) | Conditional | AC-A-01.2 |

#### Feature FEAT-202 — Booking and refund administration

| Field | Content |
|---|---|
| **Feature ID** | FEAT-202 |
| **Name** | Booking and refund administration |
| **Parent ID** | EVT-002 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-A-05 | Booking history | P1 | Ready | AC-A-02.1 |
| US-A-06 | Manual refund | Pending (DQ-13) | Blocked | AC-A-02.2 |
| US-A-07 | Controlled repair | P1 | Ready | AC-A-02.1 |
| US-A-08 | Repair attribution | P1 | Ready | AC-A-02.1, AC-A-02.2 |

#### Feature FEAT-203 — User, role, and policy management

| Field | Content |
|---|---|
| **Feature ID** | FEAT-203 |
| **Name** | User, role, and policy management |
| **Parent ID** | EVT-002 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-A-09 | Assign a role | P1 | Ready | AC-A-03.1 |
| US-A-10 | Remove access | P1 | Ready | AC-A-03.3 |
| US-A-11 | Change policy parameters | Pending (CP) | Conditional | AC-A-03.2 |
| US-A-12 | Audit parameter changes | P2 | Ready | AC-A-03.2 |
| US-A-13 | Refuse fourth role | P1 | Ready | AC-A-03.1 |

#### Feature FEAT-204 — Reporting, reconciliation, and audit

| Field | Content |
|---|---|
| **Feature ID** | FEAT-204 |
| **Name** | Reporting, reconciliation, and audit |
| **Parent ID** | EVT-002 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-A-14 | Sales and occupancy reports | P2 | Ready | AC-A-04.1 |
| US-A-15 | Settlement matching | P2 | Ready | AC-A-04.1, AC-A-04.2 |
| US-A-16 | Unmatched payments list | P2 | Ready | AC-A-04.1 |
| US-A-17 | Immutable audit | P1 | Ready | AC-A-04.2, AC-A-04.3 |

### 3.3 Epic EVT-003 — Ticket inspection (parent: PRJ-001)

| Field | Content |
|---|---|
| **Epic ID** | EVT-003 |
| **Name** | Ticket inspection |
| **Parent ID** | PRJ-001 |

#### Feature FEAT-301 — Ticket validation

| Field | Content |
|---|---|
| **Feature ID** | FEAT-301 |
| **Name** | Ticket validation |
| **Parent ID** | EVT-003 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-T-01 | Scan or enter verification code | Pending (blocked) | Blocked | AC-T-01.1, AC-T-01.2, AC-T-01.3 |
| US-T-02 | See ticket details | Pending (RQ-04) | Blocked | AC-T-01.1 |
| US-T-03 | Clear invalid result with reason | Pending (blocked) | Blocked | AC-T-01.2 |
| US-T-04 | Work when network is down | Pending (RQ-06) | Blocked | AC-T-01.3 |

#### Feature FEAT-302 — Boarding and invalid ticket handling

| Field | Content |
|---|---|
| **Feature ID** | FEAT-302 |
| **Name** | Boarding and invalid ticket handling |
| **Parent ID** | EVT-003 |

| Story ID | Title | Priority | Status | Acceptance criteria (summary) |
|---|---|---|---|---|
| US-T-05 | Record boarding | Pending (RQ-03) | Blocked | AC-T-02.1, AC-T-02.2 |
| US-T-06 | Flag suspected ticket | Pending (RQ-03, RQ-07) | Blocked | AC-T-02.3 |
| US-T-07 | Manifest counts | Pending (RQ-05) | Blocked | AC-T-02.1 |

---

## 4. User stories detail

### 4.1 EVT-001 — Passenger booking lifecycle

#### US-P-01 — Search for journeys

| Field | Content |
|---|---|
| **Unique ID** | US-P-01 |
| **Title** | Search for journeys |
| **Description** | As a passenger, I want to search for trains between two stations on a given date, so that I can see which services are available before I commit to a journey. |
| **Parent ID** | FEAT-101 |
| **Priority** | P2 |
| **Dependencies** | DQ-02 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-01.1** Given two valid stations and a date with one service, when the passenger searches, then exactly that service is returned with every field required by FR-03. - **AC-P-01.2** Given a service with two seats left in the selected class, when the passenger searches, then availability shows two and matches the inventory source within CP-07 (AC-01). - **AC-P-01.3** Given a fully sold-out service, when the passenger searches, then the service appears marked unavailable and cannot be selected (AC-02). - **AC-P-01.4** Given the inventory source is unreachable, when the passenger searches, then no stale availability is presented as live and a retry is offered (F1). |
| **Related use cases** | UC-P-01 |

#### US-P-02 — Sort and filter results

| Field | Content |
|---|---|
| **Unique ID** | US-P-02 |
| **Title** | Sort and filter results |
| **Description** | As a passenger, I want to sort and filter results by departure time, duration, fare, and class, so that I can choose the option that fits my schedule and budget. |
| **Parent ID** | FEAT-101 |
| **Priority** | P2 |
| **Dependencies** | FR-03 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-02.1** Given a result set, when the passenger sorts or filters, then the reported availability reflects the filtered set and remains authoritative (FR-03). |
| **Related use cases** | UC-P-01 |

#### US-P-03 — Full stop list and fare breakdown

| Field | Content |
|---|---|
| **Unique ID** | US-P-03 |
| **Title** | Full stop list and fare breakdown |
| **Description** | As a passenger, I want to see the full stop list and fare breakdown for a service, so that I understand what I am buying and when I will arrive. |
| **Parent ID** | FEAT-101 |
| **Priority** | P2 |
| **Dependencies** | FR-07 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-03.1** Given a selected service, when the passenger opens it, then the stop list and per-class fare breakdown are shown (FR-07). - **AC-P-03.2** Given a fare with components, when the passenger reviews it, then the breakdown sums to the server-computed total (FR-17, TST-03). |
| **Related use cases** | UC-P-01 |

#### US-P-04 — Guest booking

| Field | Content |
|---|---|
| **Unique ID** | US-P-04 |
| **Title** | Guest booking |
| **Description** | As a first-time passenger, I want to complete a booking without creating an account, so that I am not forced to register for a one-off trip. |
| **Parent ID** | FEAT-102 |
| **Priority** | Pending (DQ-16) |
| **Dependencies** | DQ-16 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-02.1** Given DQ-16 permits guest booking, when a guest completes a booking, then a ticket is issued and retrievable with reference plus purchase contact detail, and no account is created afterwards (FR-08, FR-44, AC-12). |
| **Related use cases** | UC-P-02 |

#### US-P-05 — Returning passenger sign-in

| Field | Content |
|---|---|
| **Unique ID** | US-P-05 |
| **Title** | Returning passenger sign-in |
| **Description** | As a returning passenger, I want to sign in and see my past and upcoming bookings, so that I can retrieve tickets and rebook quickly. |
| **Parent ID** | FEAT-102 |
| **Priority** | Pending (DQ-16) |
| **Dependencies** | DQ-16 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-02.2** Given a registered passenger, when they sign in, then they see only their own bookings and cross-account access is denied server-side (FR-75, AC-17). |
| **Related use cases** | UC-P-02 |

#### US-P-06 — Password reset

| Field | Content |
|---|---|
| **Unique ID** | US-P-06 |
| **Title** | Password reset |
| **Description** | As a passenger, I want to reset my password by email, so that I can regain access without contacting support. |
| **Parent ID** | FEAT-102 |
| **Priority** | P2 |
| **Dependencies** | FR-10, FR-11 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-02.3** Given a reset request, when it is submitted, then the response is indistinguishable for known and unknown addresses (FR-11). - **AC-P-02.4** Given an incomplete traveller record, when the passenger continues, then the booking does not advance and the missing field is identified (FR-13). |
| **Related use cases** | UC-P-02 |

#### US-P-07 — Traveller details

| Field | Content |
|---|---|
| **Unique ID** | US-P-07 |
| **Title** | Traveller details |
| **Description** | As a passenger, I want to record each traveller's details, so that the ticket is issued in the correct name. |
| **Parent ID** | FEAT-102 |
| **Priority** | P2 |
| **Dependencies** | FR-13 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-02.4** Given an incomplete traveller record, when the passenger continues, then the booking does not advance and the missing field is identified (FR-13). |
| **Related use cases** | UC-P-02 |

#### US-P-08 — Book for family members

| Field | Content |
|---|---|
| **Unique ID** | US-P-08 |
| **Title** | Book for family members |
| **Description** | As a passenger, I want to book for family members who are travelling without me, so that one payment covers the group. |
| **Parent ID** | FEAT-102 |
| **Priority** | Pending (conditional) |
| **Dependencies** | FR-15, CP-03 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-P-02.2** Given a booking for others, when it is created, then purchaser and travellers are distinct parties (FR-15). |
| **Related use cases** | UC-P-02 |

#### US-P-09 — Identity verification

| Field | Content |
|---|---|
| **Unique ID** | US-P-09 |
| **Title** | Identity verification |
| **Description** | As a passenger whose identity must be verified, I want to submit my document once, so that I do not repeat it for every booking. |
| **Parent ID** | FEAT-102 |
| **Priority** | Pending (DQ-17) |
| **Dependencies** | DQ-17 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-02.4** Given a pending identity verification, when the policy permits, then the booking advances; otherwise it holds (DQ-17). |
| **Related use cases** | UC-P-02 |

#### US-P-10 — Hold seats while paying

| Field | Content |
|---|---|
| **Unique ID** | US-P-10 |
| **Title** | Hold seats while paying |
| **Description** | As a passenger, I want to reserve my selected seats for a short period while I pay, so that another buyer cannot take them mid-checkout. |
| **Parent ID** | FEAT-103 |
| **Priority** | Pending (CP-01) |
| **Dependencies** | FR-19, FR-20, CP-01 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-P-03.1** Given one remaining unit and two simultaneous attempts, when both reach payment, then exactly one hold exists and the other is refused (AC-04, NFR-06). - **AC-P-03.3** Given a hold created at T, when CP-01 elapses without payment, then the hold is released and the unit becomes available (AC-05, FR-20). |
| **Related use cases** | UC-P-03 |

#### US-P-11 — See the total before paying

| Field | Content |
|---|---|
| **Unique ID** | US-P-11 |
| **Title** | See the total before paying |
| **Description** | As a passenger, I want to see the total price before paying, so that there are no surprises at the payment page. |
| **Parent ID** | FEAT-103 |
| **Priority** | P0 |
| **Dependencies** | FR-17, FR-23 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-03.2** Given a tampered client-side total, when the booking is created, then the server-computed total is used and the tampered value is discarded (AC-03, FR-17). - **AC-P-03.4** Given the same booking request submitted twice, when both arrive, then one booking reference exists and both responses point to it (FR-23). |
| **Related use cases** | UC-P-03 |

#### US-P-12 — Add several passengers to one booking

| Field | Content |
|---|---|
| **Unique ID** | US-P-12 |
| **Title** | Add several passengers to one booking |
| **Description** | As a passenger, I want to add several passengers to one booking, so that my group travels together on one payment. |
| **Parent ID** | FEAT-103 |
| **Priority** | Pending (CP-03) |
| **Dependencies** | FR-15, CP-03 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-P-03.3** Given a hold created at T, when CP-01 elapses without payment, then the hold is released and the unit becomes available (AC-05, FR-20). |
| **Related use cases** | UC-P-03 |

#### US-P-13 — Clear booking reference

| Field | Content |
|---|---|
| **Unique ID** | US-P-13 |
| **Title** | Clear booking reference |
| **Description** | As a passenger, I want a clear booking reference, so that I can quote it to support or at the station. |
| **Parent ID** | FEAT-103 |
| **Priority** | P2 |
| **Dependencies** | FR-21, FR-23 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-03.4** Given a booking request submitted twice, when both arrive, then one booking reference exists and both responses point to it (FR-23). |
| **Related use cases** | UC-P-03 |

#### US-P-14 — Pay through the gateway

| Field | Content |
|---|---|
| **Unique ID** | US-P-14 |
| **Title** | Pay through the gateway |
| **Description** | As a passenger, I want to pay with my preferred instrument on a secure gateway page, so that I do not share card details with the booking site. |
| **Parent ID** | FEAT-104 |
| **Priority** | P0 |
| **Dependencies** | FR-27, FR-28, DQ-12 |
| **Estimated effort** | L |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-04.1** Given a verified successful capture, when validation completes, then the booking is Confirmed and exactly one ticket per passenger is issued (AC-11). - **AC-P-04.2** Given a browser return without server-to-server success, when the passenger lands on the site, then no ticket is issued and the status states confirmation is in progress (AC-06). |
| **Related use cases** | UC-P-04 |

#### US-P-15 — Immediate payment success knowledge

| Field | Content |
|---|---|
| **Unique ID** | US-P-15 |
| **Title** | Immediate payment success knowledge |
| **Description** | As a passenger, I want to know immediately whether my payment succeeded, so that I am not left unsure whether I have a ticket. |
| **Parent ID** | FEAT-104 |
| **Priority** | P0 |
| **Dependencies** | FR-31, FR-32 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-04.2** Given a browser return without server-to-server success, when the passenger lands on the site, then no ticket is issued and the status states confirmation is in progress (AC-06). - **AC-P-04.4** Given the same success notification delivered three times, when all are processed, then one ticket and one payment record exist (AC-07). |
| **Related use cases** | UC-P-04 |

#### US-P-16 — Retry failed payment without re-entering details

| Field | Content |
|---|---|
| **Unique ID** | US-P-16 |
| **Title** | Retry failed payment without re-entering details |
| **Description** | As a passenger whose payment failed, I want to retry without re-entering my details, so that a transient failure does not cost me the seats. |
| **Parent ID** | FEAT-104 |
| **Priority** | P0 |
| **Dependencies** | FR-33, FR-24 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-04.3** Given a failed attempt, when the passenger retries, then traveller details are preserved and a new transaction reference is used (AC-09). - **AC-P-04.4** Given the same success notification delivered three times, when all are processed, then one ticket and one payment record exist (AC-07). |
| **Related use cases** | UC-P-04 |

#### US-P-17 — Duplicate capture refund

| Field | Content |
|---|---|
| **Unique ID** | US-P-17 |
| **Title** | Duplicate capture refund |
| **Description** | As a passenger who was charged twice, I want the duplicate amount returned automatically, so that I am not out of pocket. |
| **Parent ID** | FEAT-104 |
| **Priority** | Pending (DQ-13) |
| **Dependencies** | FR-35, DQ-13 |
| **Estimated effort** | M |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-P-04.1** Given a verified successful capture, when validation completes, then the booking is Confirmed and exactly one ticket per passenger is issued (AC-11). - **Given a duplicate capture, when it is detected, then the surplus is refunded (AC-10, FR-35).** |
| **Related use cases** | UC-P-04 |

#### US-P-18 — Ticket by email

| Field | Content |
|---|---|
| **Unique ID** | US-P-18 |
| **Title** | Ticket by email |
| **Description** | As a passenger, I want my ticket by email immediately after payment, so that I can travel without collecting anything. |
| **Parent ID** | FEAT-105 |
| **Priority** | P0 |
| **Dependencies** | FR-40, FR-54, DQ-21 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-05.1** Given a Confirmed booking, when the passenger retrieves the ticket, then every field in FR-42 is present and the verification code resolves (AC-11). - **AC-P-05.2** Given a hard-bounced confirmation email, when the passenger retrieves with reference and contact detail, then the ticket is shown and downloadable (AC-12). |
| **Related use cases** | UC-P-05 |

#### US-P-19 — Download ticket later

| Field | Content |
|---|---|
| **Unique ID** | US-P-19 |
| **Title** | Download ticket later |
| **Description** | As a passenger, I want to download my ticket again later, so that a lost or deleted email does not stop my journey. |
| **Parent ID** | FEAT-105 |
| **Priority** | P2 |
| **Dependencies** | FR-44 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-05.2** Given a hard-bounced confirmation email, when the passenger retrieves with reference and contact detail, then the ticket is shown and downloadable (AC-12). |
| **Related use cases** | UC-P-05 |

#### US-P-20 — Ticket checkable at boarding

| Field | Content |
|---|---|
| **Unique ID** | US-P-20 |
| **Title** | Ticket checkable at boarding |
| **Description** | As a passenger, I want my ticket to be checkable at boarding, so that staff can confirm it is genuine. |
| **Parent ID** | FEAT-105 |
| **Priority** | Pending (DQ-07) |
| **Dependencies** | DQ-07, FR-43 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-05.1** Given a Confirmed ticket, when the passenger retrieves it, then the verification code resolves (AC-11). |
| **Related use cases** | UC-P-05 |

#### US-P-21 — Re-send ticket

| Field | Content |
|---|---|
| **Unique ID** | US-P-21 |
| **Title** | Re-send ticket |
| **Description** | As a passenger, I want to re-send the ticket to myself, so that I can recover it on another device. |
| **Parent ID** | FEAT-105 |
| **Priority** | P2 |
| **Dependencies** | FR-45 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-05.2** Given a confirmation not received, when the passenger triggers a resend, then it is subject to rate limits (FR-45). |
| **Related use cases** | UC-P-05 |

#### US-P-22 — Cancellation information

| Field | Content |
|---|---|
| **Unique ID** | US-P-22 |
| **Title** | Cancellation information |
| **Description** | As a passenger, I want to see whether my booking can be cancelled and what I would get back, so that I can decide with full information. |
| **Parent ID** | FEAT-106 |
| **Priority** | Pending (DQ-08) |
| **Dependencies** | FR-46, FR-47, AC-15 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-06.1** Given an eligible booking, when cancellation is requested, then the rule and refund amount are shown before confirmation and no refund exceeds the captured amount (AC-15). |
| **Related use cases** | UC-P-06 |

#### US-P-23 — Refund to original instrument

| Field | Content |
|---|---|
| **Unique ID** | US-P-23 |
| **Title** | Refund to original instrument |
| **Description** | As a passenger, I want to cancel and receive the refund to my original instrument, so that I do not have to chase the money. |
| **Parent ID** | FEAT-106 |
| **Priority** | Pending (DQ-08, DQ-13) |
| **Dependencies** | FR-48, FR-51, DQ-13 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-06.2** Given a partially cancelled booking, when one passenger is cancelled, then the remaining passengers keep valid tickets and the booking is Partially Refunded (FR-49). - **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted, then it is rejected and existing records are unchanged (AC-16). |
| **Related use cases** | UC-P-06 |

#### US-P-24 — Partial group cancellation

| Field | Content |
|---|---|
| **Unique ID** | US-P-24 |
| **Title** | Partial group cancellation |
| **Description** | As a passenger travelling in a group, I want to cancel only some travellers, so that the rest can still travel. |
| **Parent ID** | FEAT-106 |
| **Priority** | Pending (DQ-08) |
| **Dependencies** | FR-49, DQ-08 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-06.2** Given a partially cancelled booking, when one passenger is cancelled, then the remaining passengers keep valid tickets and the booking is Partially Refunded (FR-49). |
| **Related use cases** | UC-P-06 |

#### US-P-25 — Railway-initiated remedy

| Field | Content |
|---|---|
| **Unique ID** | US-P-25 |
| **Title** | Railway-initiated remedy |
| **Description** | As a passenger whose train was cancelled by the railway, I want the applicable remedy applied automatically, so that I do not have to claim it. |
| **Parent ID** | FEAT-106 |
| **Priority** | Pending (DQ-08) |
| **Dependencies** | FR-50, DQ-08 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted, then it is rejected (AC-16). |
| **Related use cases** | UC-P-06 |

#### US-P-26 — Refund status tracking

| Field | Content |
|---|---|
| **Unique ID** | US-P-26 |
| **Title** | Refund status tracking |
| **Description** | As a passenger, I want to track my refund status, so that I know when to expect the money. |
| **Parent ID** | FEAT-106 |
| **Priority** | P2 |
| **Dependencies** | FR-51 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted, then it is rejected and existing records are unchanged (AC-16). |
| **Related use cases** | UC-P-06 |

#### US-P-27 — Update contact details

| Field | Content |
|---|---|
| **Unique ID** | US-P-27 |
| **Title** | Update contact details |
| **Description** | As a passenger, I want to update my contact details, so that my tickets reach me. |
| **Parent ID** | FEAT-107 |
| **Priority** | P2 |
| **Dependencies** | FR-12 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-07.1** Given an email change, when the new address is not confirmed, then the old address remains the delivery address (FR-12). |
| **Related use cases** | UC-P-07 |

#### US-P-28 — Confirm new email address

| Field | Content |
|---|---|
| **Unique ID** | US-P-28 |
| **Title** | Confirm new email address |
| **Description** | As a passenger, I want to confirm a new email address before it is used, so that a typo does not cost me my ticket. |
| **Parent ID** | FEAT-107 |
| **Priority** | P2 |
| **Dependencies** | FR-12 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-07.1** Given an email change, when the new address is not confirmed, then the old address remains the delivery address (FR-12). |
| **Related use cases** | UC-P-07 |

#### US-P-29 — Booking and refund notifications

| Field | Content |
|---|---|
| **Unique ID** | US-P-29 |
| **Title** | Booking and refund notifications |
| **Description** | As a passenger, I want the booking confirmation and any refund outcome by email, so that I have a record without logging in. |
| **Parent ID** | FEAT-107 |
| **Priority** | P1 |
| **Dependencies** | FR-54, FR-56, DQ-20 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-07.2** Given the email provider is down, when a booking is confirmed, then the booking succeeds, the send is queued, and the failure is visible to the operator (AC-13). |
| **Related use cases** | UC-P-07 |

#### US-P-30 — Re-send missing confirmation

| Field | Content |
|---|---|
| **Unique ID** | US-P-30 |
| **Title** | Re-send missing confirmation |
| **Description** | As a passenger, I want to resend a missing confirmation, so that I can recover without contacting support. |
| **Parent ID** | FEAT-107 |
| **Priority** | P2 |
| **Dependencies** | FR-45 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-P-07.2** Given a confirmation not received, when the passenger triggers a resend, then it is subject to rate limits (FR-45). |
| **Related use cases** | UC-P-07 |

### 4.2 EVT-002 — Administration and operations

#### US-A-01 — Maintain catalogue

| Field | Content |
|---|---|
| **Unique ID** | US-A-01 |
| **Title** | Maintain catalogue |
| **Description** | As an admin, I want to maintain stations, routes, and services, so that passengers can search and book the correct journeys. |
| **Parent ID** | FEAT-201 |
| **Priority** | Pending (DQ-23) |
| **Dependencies** | DQ-23 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-A-01.3** Given any fare change, when the audit trail is queried, then author, time, previous value, and new value are present (AC-18). |
| **Related use cases** | UC-A-01 |

#### US-A-02 — Set fares

| Field | Content |
|---|---|
| **Unique ID** | US-A-02 |
| **Title** | Set fares |
| **Description** | As an admin, I want to set fares per service and class, so that the amount charged matches the approved tariff. |
| **Parent ID** | FEAT-201 |
| **Priority** | Pending (DQ-23) |
| **Dependencies** | FR-63, DQ-23 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-A-01.1** Given a fare change effective tomorrow, when a booking is made today, then the old fare applies and the booking records the fare version in force (NFR-26, AC-21). - **AC-A-01.2** Given a quota above capacity, when it is saved, then the change is rejected (FR-64). |
| **Related use cases** | UC-A-01 |

#### US-A-03 — Fare change audit

| Field | Content |
|---|---|
| **Unique ID** | US-A-03 |
| **Title** | Fare change audit |
| **Description** | As an admin, I want every fare change recorded with author and previous value, so that a disputed price can be explained. |
| **Parent ID** | FEAT-201 |
| **Priority** | Pending (DQ-23) |
| **Dependencies** | FR-68, AC-18 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-A-01.3** Given any fare change, when the audit trail is queried, then author, time, previous value, and new value are present (AC-18). |
| **Related use cases** | UC-A-01 |

#### US-A-04 — Allocate quotas

| Field | Content |
|---|---|
| **Unique ID** | US-A-04 |
| **Title** | Allocate quotas |
| **Description** | As an admin, I want to allocate quotas without exceeding capacity, so that inventory cannot be oversold by configuration. |
| **Parent ID** | FEAT-201 |
| **Priority** | Pending (conditional) |
| **Dependencies** | FR-64, DQ-10, DQ-23 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-A-01.2** Given a quota above capacity, when it is saved, then the change is rejected (FR-64). |
| **Related use cases** | UC-A-01 |

#### US-A-05 — Booking history

| Field | Content |
|---|---|
| **Unique ID** | US-A-05 |
| **Title** | Booking history |
| **Description** | As an admin, I want to find any booking and see its full history, so that I can answer a passenger or investigate a problem. |
| **Parent ID** | FEAT-202 |
| **Priority** | P1 |
| **Dependencies** | FR-61 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-02.1** Given a booking in Payment Pending, when an authorised user repairs it, then a reason is required and the history distinguishes the repair from system transitions (AC-22). |
| **Related use cases** | UC-A-02 |

#### US-A-06 — Manual refund

| Field | Content |
|---|---|
| **Unique ID** | US-A-06 |
| **Title** | Manual refund |
| **Description** | As an admin, I want to issue a refund manually with a recorded reason, so that exceptions can be resolved when automation fails. |
| **Parent ID** | FEAT-202 |
| **Priority** | Pending (DQ-13) |
| **Dependencies** | FR-65, FR-52, DQ-13 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-A-02.2** Given a manual refund, when it is saved, then it appears in the refund ledger and counts toward the captured-amount ceiling (FR-52). |
| **Related use cases** | UC-A-02 |

#### US-A-07 — Controlled repair

| Field | Content |
|---|---|
| **Unique ID** | US-A-07 |
| **Title** | Controlled repair |
| **Description** | As an admin, I want to perform a controlled repair on a stuck booking, so that a passenger is not left in limbo. |
| **Parent ID** | FEAT-202 |
| **Priority** | P1 |
| **Dependencies** | FR-73, FR-38 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-02.1** Given a booking in Payment Pending, when an authorised user repairs it, then a reason is required and the actor is recorded (AC-22). |
| **Related use cases** | UC-A-02 |

#### US-A-08 — Repair attribution

| Field | Content |
|---|---|
| **Unique ID** | US-A-08 |
| **Title** | Repair attribution |
| **Description** | As an admin, I want repairs and refunds attributed to me with a reason, so that the action is defensible in an audit. |
| **Parent ID** | FEAT-202 |
| **Priority** | P1 |
| **Dependencies** | FR-68, FR-73 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-02.1** Given a repair, when it is applied, then it is recorded separately from system transitions and attributes the actor (FR-68, AC-22). - **AC-A-02.2** Given a manual refund, when it is saved, then it appears in the ledger and counts toward the ceiling (FR-52). |
| **Related use cases** | UC-A-02 |

#### US-A-09 — Assign a role

| Field | Content |
|---|---|
| **Unique ID** | US-A-09 |
| **Title** | Assign a role |
| **Description** | As an admin, I want to assign one of the three roles to a user, so that access matches responsibility. |
| **Parent ID** | FEAT-203 |
| **Priority** | P1 |
| **Dependencies** | FR-76, FR-79 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-03.1** Given a role assignment, when it is saved, then only Passenger, Operator, or Admin is accepted and the change is audited (FR-76, FR-79). |
| **Related use cases** | UC-A-03 |

#### US-A-10 — Remove access

| Field | Content |
|---|---|
| **Unique ID** | US-A-10 |
| **Title** | Remove access |
| **Description** | As an admin, I want to remove access promptly, so that a departing staff member cannot act on bookings. |
| **Parent ID** | FEAT-203 |
| **Priority** | P1 |
| **Dependencies** | FR-78 |
| **Estimated effort** | S |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-03.3** Given access is revoked, when the user next acts, then the session is no longer valid (FR-78). |
| **Related use cases** | UC-A-03 |

#### US-A-11 — Change policy parameters

| Field | Content |
|---|---|
| **Unique ID** | US-A-11 |
| **Title** | Change policy parameters |
| **Description** | As an admin, I want to change policy parameters such as hold duration and purchase limits, so that operations can adapt without a deployment. |
| **Parent ID** | FEAT-203 |
| **Priority** | Pending (CP) |
| **Dependencies** | FR-70, AC-21, CP-01, CP-02, CP-03 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Acceptance criteria** | - **AC-A-03.2** Given a parameter change effective today, when a new booking is created, then the new value applies and the booking records it (AC-21). - **AC-A-03.3** Given access is revoked, when the user next acts, then the session is no longer valid (FR-78). |
| **Related use cases** | UC-A-03 |

#### US-A-12 — Audit parameter changes

| Field | Content |
|---|---|
| **Unique ID** | US-A-12 |
| **Title** | Audit parameter changes |
| **Description** | As an admin, I want every parameter change effective-dated and audited, so that past bookings remain explainable. |
| **Parent ID** | FEAT-203 |
| **Priority** | P2 |
| **Dependencies** | FR-70, AC-21 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-03.2** Given a parameter change effective today, when a new booking is created, then the new value applies and the booking records it (AC-21). |
| **Related use cases** | UC-A-03 |

#### US-A-13 — Refuse fourth role

| Field | Content |
|---|---|
| **Unique ID** | US-A-13 |
| **Title** | Refuse fourth role |
| **Description** | As an admin, I want the system to refuse a fourth role, so that the agreed access model cannot drift. |
| **Parent ID** | FEAT-203 |
| **Priority** | P1 |
| **Dependencies** | FR-79, D11 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-03.1** Given a role assignment, when it is saved, then only Passenger, Operator, or Admin is accepted and the change is audited (FR-76, FR-79). |
| **Related use cases** | UC-A-03 |

#### US-A-14 — Sales and occupancy reports

| Field | Content |
|---|---|
| **Unique ID** | US-A-14 |
| **Title** | Sales and occupancy reports |
| **Description** | As an admin, I want sales, refund, and occupancy reports for a date range, so that I can report performance. |
| **Parent ID** | FEAT-204 |
| **Priority** | P2 |
| **Dependencies** | FR-66 |
| **Estimated effort** | L |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). |
| **Related use cases** | UC-A-04 |

#### US-A-15 — Settlement matching

| Field | Content |
|---|---|
| **Unique ID** | US-A-15 |
| **Title** | Settlement matching |
| **Description** | As an admin, I want to match gateway settlements to bookings, so that I can prove revenue and find discrepancies. |
| **Parent ID** | FEAT-204 |
| **Priority** | P2 |
| **Dependencies** | FR-67, DQ-14, AC-14 |
| **Estimated effort** | L |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). - **AC-A-04.2** Given a mismatched settlement, when the report is produced, then the difference is shown and no source record is altered. |
| **Related use cases** | UC-A-04 |

#### US-A-16 — Unmatched payments list

| Field | Content |
|---|---|
| **Unique ID** | US-A-16 |
| **Title** | Unmatched payments list |
| **Description** | As an admin, I want a list of unmatched payments with reasons, so that I can resolve exceptions systematically. |
| **Parent ID** | FEAT-204 |
| **Priority** | P2 |
| **Dependencies** | FR-67 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). |
| **Related use cases** | UC-A-04 |

#### US-A-17 — Immutable audit

| Field | Content |
|---|---|
| **Unique ID** | US-A-17 |
| **Title** | Immutable audit |
| **Description** | As an admin, I want an immutable audit trail, so that I can defend any decision to an auditor. |
| **Parent ID** | FEAT-204 |
| **Priority** | P1 |
| **Dependencies** | FR-68, FR-69, AC-18 |
| **Estimated effort** | L |
| **Status** | Ready |
| **Acceptance criteria** | - **AC-A-04.3** Given any audit query, when results are returned, then entries cannot be edited or deleted by any role (AC-18). - **AC-A-04.2** Given a mismatched settlement, when the report is produced, then the difference is shown and no source record is altered. |
| **Related use cases** | UC-A-04 |

### 4.3 EVT-003 — Ticket inspection

#### US-T-01 — Scan or enter verification code

| Field | Content |
|---|---|
| **Unique ID** | US-T-01 |
| **Title** | Scan or enter verification code |
| **Description** | As a ticket inspector, I want to scan or enter a ticket's verification code, so that I can confirm it is genuine without trusting the printed document. |
| **Parent ID** | FEAT-301 |
| **Priority** | Pending (blocked) |
| **Dependencies** | FR-41, FR-43, DQ-07, RQ-01 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-01.1** Given a Confirmed ticket, when the code is validated, then the response includes booking reference, passenger name, service, travel date, class, and a valid result (FR-42, FR-43). - **AC-T-01.2** Given a forged or altered code, when it is validated, then the result is invalid and no booking data is returned. - **AC-T-01.3** Given a Cancelled booking, when its code is validated, then the result states the booking is not valid for travel. |
| **Related use cases** | UC-T-01 |

#### US-T-02 — See ticket details

| Field | Content |
|---|---|
| **Unique ID** | US-T-02 |
| **Title** | See ticket details |
| **Description** | As a ticket inspector, I want to see the journey, class, and passenger name on a valid ticket, so that I can check the person is on the right train. |
| **Parent ID** | FEAT-301 |
| **Priority** | Pending (RQ-04) |
| **Dependencies** | FR-42, RQ-04 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-01.1** Given a Confirmed ticket, when the code is validated, then the response includes booking reference, passenger name, service, travel date, class, and a valid result (FR-42, FR-43). |
| **Related use cases** | UC-T-01 |

#### US-T-03 — Clear invalid result with reason

| Field | Content |
|---|---|
| **Unique ID** | US-T-03 |
| **Title** | Clear invalid result with reason |
| **Description** | As a ticket inspector, I want a clear invalid result with a reason, so that I can act without guessing. |
| **Parent ID** | FEAT-301 |
| **Priority** | Pending (blocked) |
| **Dependencies** | FR-43, DQ-07 |
| **Estimated effort** | S |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-01.2** Given a forged or altered code, when it is validated, then the result is invalid and no booking data is returned. |
| **Related use cases** | UC-T-01 |

#### US-T-04 — Work when network is down

| Field | Content |
|---|---|
| **Unique ID** | US-T-04 |
| **Title** | Work when network is down |
| **Description** | As a ticket inspector, I want to work when the network is down, so that boarding is not delayed by connectivity. |
| **Parent ID** | FEAT-301 |
| **Priority** | Pending (RQ-06) |
| **Dependencies** | RQ-06 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-01.3** Given a Cancelled booking, when its code is validated, then the result states the booking is not valid for travel. |
| **Related use cases** | UC-T-01 |

#### US-T-05 — Record boarding

| Field | Content |
|---|---|
| **Unique ID** | US-T-05 |
| **Title** | Record boarding |
| **Description** | As a ticket inspector, I want to record that a ticket has been used, so that the same ticket cannot be reused on another journey. |
| **Parent ID** | FEAT-302 |
| **Priority** | Pending (RQ-03) |
| **Dependencies** | RQ-03, FR-43 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-02.1** Given a validated ticket, when boarding is recorded, then one boarding event exists with time, service, and inspector, and a repeat attempt creates no second event. - **AC-T-02.2** Given an already-used ticket, when it is validated again, then it shows as used with the first boarding details. |
| **Related use cases** | UC-T-02 |

#### US-T-06 — Flag suspected ticket

| Field | Content |
|---|---|
| **Unique ID** | US-T-06 |
| **Title** | Flag suspected ticket |
| **Description** | As a ticket inspector, I want to flag a suspected invalid or duplicated ticket with a note, so that the case can be reviewed later. |
| **Parent ID** | FEAT-302 |
| **Priority** | Pending (RQ-03, RQ-07) |
| **Dependencies** | RQ-03, RQ-07 |
| **Estimated effort** | S |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-02.3** Given a flag without a note, when it is submitted, then it is rejected. |
| **Related use cases** | UC-T-02 |

#### US-T-07 — Manifest counts

| Field | Content |
|---|---|
| **Unique ID** | US-T-07 |
| **Title** | Manifest counts |
| **Description** | As a ticket inspector, I want to see how many passengers on my service have boarded, so that I can reconcile the manifest. |
| **Parent ID** | FEAT-302 |
| **Priority** | Pending (RQ-05) |
| **Dependencies** | RQ-05, FR-43 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Acceptance criteria** | - **AC-T-02.1** Given a validated ticket, when boarding is recorded, then one boarding event exists with time, service, and inspector, and a repeat attempt creates no second event. |
| **Related use cases** | UC-T-02 |

---

## 5. Tasks and subtasks

Tasks are engineering work items linked to a user story through the parent chain.

### 5.1 Tasks for EVT-001 — Passenger booking lifecycle

#### TASK-US-P-01 — Implement journey search

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-01 |
| **Title** | Implement journey search backend |
| **Description** | Backend implementation of the journey search use case: station validation, inventory query, result mapping to the API contract. |
| **Parent ID** | US-P-01 |
| **Priority** | P2 |
| **Dependencies** | DQ-02, FR-01 to FR-07 |
| **Estimated effort** | M |
| **Status** | Planned |
| **Type** | Backend |

#### TASK-US-P-02 — Implement sort and filter

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-02 |
| **Title** | Implement result sorting and filtering |
| **Description** | Backend support for sorting and filtering result sets while preserving authoritative availability. |
| **Parent ID** | US-P-02 |
| **Priority** | P2 |
| **Dependencies** | FR-03 |
| **Estimated effort** | S |
| **Status** | Planned |
| **Type** | Backend |

#### TASK-US-P-03 — Implement fare breakdown

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-03 |
| **Title** | Implement fare breakdown computation |
| **Description** | Backend computation of fare components and their sum equal to the server-computed total. |
| **Parent ID** | US-P-03 |
| **Priority** | P2 |
| **Dependencies** | FR-07, FR-17, TST-03 |
| **Estimated effort** | M |
| **Status** | Planned |
| **Type** | Backend |

#### TASK-US-P-10 — Implement seat hold

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-10 |
| **Title** | Implement seat hold and release |
| **Description** | Backend implementation of hold creation, takeover, and expiry release. |
| **Parent ID** | US-P-10 |
| **Priority** | Pending (CP-01) |
| **Dependencies** | FR-19, FR-20, CP-01 |
| **Estimated effort** | L |
| **Status** | Conditional |
| **Type** | Backend |

#### TASK-US-P-11 — Implement booking hold with server-computed total

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-11 |
| **Title** | Implement booking hold and server-computed total |
| **Description** | Backend implementation of booking hold, server-computed total, and idempotency of booking creation. |
| **Parent ID** | US-P-11 |
| **Priority** | P0 |
| **Dependencies** | FR-17, FR-19, FR-23, AC-03, AC-04, AC-05 |
| **Estimated effort** | L |
| **Status** | Planned |
| **Type** | Backend |

**Subtasks for TASK-US-P-11**

| Subtask ID | Title | Description | Parent Task | Status |
|---|---|---|---|---|
| TASK-US-P-11-1 | Add hold persistence with unique seat-leg key | Add reservation document keyed by service, seat, and segment. | TASK-US-P-11 | Planned |
| TASK-US-P-11-2 | Add server-computed total guard | Reject client-supplied totals and compute server-side. | TASK-US-P-11 | Planned |
| TASK-US-P-11-3 | Add booking idempotency | Enforce one booking per idempotency key. | TASK-US-P-11 | Planned |

#### TASK-US-P-14 — Implement payment initiation and validation

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-14 |
| **Title** | Implement payment gateway integration |
| **Description** | Integration implementation: SSLCommerz session creation, server-to-server validation, redirect handling, and fail-closed behaviour. |
| **Parent ID** | US-P-14 |
| **Priority** | P0 |
| **Dependencies** | FR-27 to FR-39, DQ-12, AC-06, AC-19 |
| **Estimated effort** | L |
| **Status** | Planned |
| **Type** | Integration |

**Subtasks for TASK-US-P-14**

| Subtask ID | Title | Description | Parent Task | Status |
|---|---|---|---|---|
| TASK-US-P-14-1 | Add gateway client adapter | Typed SSLCommerz client with retries. | TASK-US-P-14 | Planned |
| TASK-US-P-14-2 | Add server-to-server validation on confirm | Never rely on the browser return. | TASK-US-P-14 | Planned |
| TASK-US-P-14-3 | Add fail-closed error handling | No confirmation without verification (NFR-20). | TASK-US-P-14 | Planned |

#### TASK-US-P-17 — Implement duplicate capture refund

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-17 |
| **Title** | Implement duplicate capture refund |
| **Description** | Backend implementation of duplicate capture detection and surplus refund. |
| **Parent ID** | US-P-17 |
| **Priority** | Pending (DQ-13) |
| **Dependencies** | FR-35, AC-10, DQ-13 |
| **Estimated effort** | M |
| **Status** | Conditional |
| **Type** | Backend |

#### TASK-US-P-18 — Implement ticket issuance and delivery

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-18 |
| **Title** | Implement ticket issuance and email delivery |
| **Description** | Backend implementation of ticket issuance, verification code, and transactional email enqueue; integration with email provider. |
| **Parent ID** | US-P-18 |
| **Priority** | P0 |
| **Dependencies** | FR-40, FR-42, FR-54, DQ-21, AC-11, AC-12 |
| **Estimated effort** | L |
| **Status** | Planned |
| **Type** | Integration |

**Subtasks for TASK-US-P-18**

| Subtask ID | Title | Description | Parent Task | Status |
|---|---|---|---|---|
| TASK-US-P-18-1 | Add ticket document with code hash | One ticket per passenger after verified payment. | TASK-US-P-18 | Planned |
| TASK-US-P-18-2 | Add email outbox enqueue | Transactional outbox pattern (FR-56). | TASK-US-P-18 | Planned |
| TASK-US-P-18-3 | Add retrieval path for guests | Reference plus contact detail (FR-44). | TASK-US-P-18 | Planned |

#### TASK-US-P-22 — Implement cancellation and refund flow

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-P-22 |
| **Title** | Implement cancellation and refund backend |
| **Description** | Backend implementation of cancellation eligibility, refund computation, and bounded refund execution. |
| **Parent ID** | US-P-22 |
| **Priority** | Pending (DQ-08) |
| **Dependencies** | FR-46 to FR-53, FR-52, AC-15, AC-16 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Type** | Backend |

### 5.2 Tasks for EVT-002 — Administration and operations

#### TASK-US-A-05 — Implement booking history query

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-A-05 |
| **Title** | Implement booking history query |
| **Description** | Backend implementation of booking lookup by reference, email, or phone with full history. |
| **Parent ID** | US-A-05 |
| **Priority** | P1 |
| **Dependencies** | FR-61, AC-22 |
| **Estimated effort** | M |
| **Status** | Planned |
| **Type** | Backend |

#### TASK-US-A-06 — Implement manual refund

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-A-06 |
| **Title** | Implement manual refund |
| **Description** | Backend implementation of manual refund with mandatory reason and captured-amount ceiling. |
| **Parent ID** | US-A-06 |
| **Priority** | Pending (DQ-13) |
| **Dependencies** | FR-65, FR-52, DQ-13, AC-A-02.2 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Type** | Backend |

#### TASK-US-A-07 — Implement controlled repair

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-A-07 |
| **Title** | Implement controlled repair |
| **Description** | Backend implementation of controlled repair with mandatory reason and no confirm-without-verified-payment override. |
| **Parent ID** | US-A-07 |
| **Priority** | P1 |
| **Dependencies** | FR-73, FR-38, AC-A-02.1 |
| **Estimated effort** | M |
| **Status** | Planned |
| **Type** | Backend |

#### TASK-US-A-09 — Implement role assignment

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-A-09 |
| **Title** | Implement role assignment enforcement |
| **Description** | Backend implementation of role assignment, revocation, and fourth-role refusal. |
| **Parent ID** | US-A-09 |
| **Priority** | P1 |
| **Dependencies** | FR-76, FR-79, AC-A-03.1 |
| **Estimated effort** | M |
| **Status** | Ready |
| **Type** | Backend |

#### TASK-US-A-14 — Implement reconciliation and reporting

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-A-14 |
| **Title** | Implement reconciliation and reporting |
| **Description** | Backend implementation of settlement matching, unmatched items, reports, and immutable audit reads. |
| **Parent ID** | US-A-14 |
| **Priority** | P2 |
| **Dependencies** | FR-66, FR-67, FR-69, AC-14, AC-18 |
| **Estimated effort** | L |
| **Status** | Ready |
| **Type** | Backend |

### 5.3 Tasks for EVT-003 — Ticket inspection

#### TASK-US-T-01 — Implement ticket validation

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-T-01 |
| **Title** | Implement ticket validation backend |
| **Description** | Backend implementation of ticket verification code resolution and result mapping. |
| **Parent ID** | US-T-01 |
| **Priority** | Pending (blocked) |
| **Dependencies** | FR-41, FR-43, DQ-07, RQ-01, AC-T-01.1, AC-T-01.2, AC-T-01.3 |
| **Estimated effort** | L |
| **Status** | Blocked |
| **Type** | Backend |

#### TASK-US-T-05 — Implement boarding record

| Field | Content |
|---|---|
| **Unique ID** | TASK-US-T-05 |
| **Title** | Implement boarding record backend |
| **Description** | Backend implementation of boarding event recording, idempotency, and manifest update. |
| **Parent ID** | US-T-05 |
| **Priority** | Pending (RQ-03) |
| **Dependencies** | RQ-03, FR-43, AC-T-02.1, AC-T-02.2 |
| **Estimated effort** | M |
| **Status** | Blocked |
| **Type** | Backend |

---

## 6. Missing work

The following work is recognised as missing from the current planning set and should be added as backlog items when decisions allow:

| Item | Description | Affected stories |
|---|---|---|
| Foundation engineering epic | CI/CD, observability, secrets rotation, deployment automation, performance baseline beyond booking path. | Cross-cutting; roadmap M6 |
| Operator role stories | No Operator stories exist at use case level (gap G-01), although SRS FR-71 to FR-74 define operator functions. | UC-A-* |
| No-show handling | No requirement defines no-show behaviour (gap G-08). | UC-P-06 |
| Chargeback handling | No requirement covers chargebacks (gap G-06). | UC-P-04, UC-A-02 |
| Notification preference management | FR-59 covers language, not opt-in or channel choice (gap G-12). | UC-P-07 |
| Retention and data-subject requests | NFR-11 retention without erasure process (gap G-07). | Cross-cutting |
| Waitlist handling | Sold-out demand handling undefined beyond DQ-09 (gap G-10). | UC-P-01 |

---

## 7. Duplicated tasks

The refund execution work is currently described by two stories with overlapping engineering:

- `US-P-23` (passenger refund via cancellation) and `US-A-06` (admin manual refund) both trace to refund execution mechanics (FR-48, FR-51, FR-52, DQ-13).

The task layer partially duplicates this:

- `TASK-US-P-22` covers cancellation and refund backend flow.
- `TASK-US-A-06` covers manual refund backend.

Recommendation: keep the cancellation/refund task as the primary execution task and treat the admin manual refund task as a configuration/override of it, rather than creating parallel engineering tasks for the same mechanics.

---

## 8. Traceability summary

| Story | Use case | Requirements | Acceptance criteria |
|---|---|---|---|
| US-P-01 to US-P-30 | UC-P-01 to UC-P-07 | FR-01 to FR-79 | AC-01 to AC-22 |
| US-A-01 to US-A-17 | UC-A-01 to UC-A-04 | FR-61 to FR-79 | AC-14 to AC-22 |
| US-T-01 to US-T-07 | UC-T-01 to UC-T-02 | FR-41 to FR-43, RQ-01 | AC-11 to AC-18 |

---

## 9. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial product backlog: project, epics, features, 54 user stories, 16 tasks, critical-path subtasks, missing work, duplicates, traceability | Product Owner / Technical Lead |
