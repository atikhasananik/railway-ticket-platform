# User Stories — Railway Ticket Booking System

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Business Analyst
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1

---

## 0. Document control

### 0.1 Purpose

This document holds the user stories for the Railway Ticket Booking System. Each story carries the required fields: Story ID, user story, business value, priority, acceptance criteria using Given/When/Then, and related use case IDs.

### 0.2 Scope and non-goals

In scope: user stories mapped to the use cases in `docs/use-cases.md`.

Not in scope: implementation tasks, test scenarios (see `11-testing-strategy.md`), release planning (see `12-implementation-roadmap.md`).

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or acceptance criterion. |
| **C** | Conditional — pending a decision. |
| **B** | Blocked — pending a decision or policy value. |

### 0.4 Conventions

- Story identifiers continue the identifiers already used in `03-user-stories.md` (for example, `US-P-01`).
- Acceptance criteria must be specific, measurable, and testable; they use the Given/When/Then form and carry the same identifiers as the SRS acceptance criteria (for example, `AC-P-01.1`).

---

## 1. Passenger user stories

### 1.1 Stories for UC-P-01 — Search for a journey

#### US-P-01 — Search for journeys

| Field | Content |
|---|---|
| **Story ID** | US-P-01 |
| **User story** | As a passenger, I want to search for trains between two stations on a given date, so that I can see which services are available before I commit to a journey. |
| **Business value** | Turns demand into an actionable view before any booking commitment; underpins authoritative availability display. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-P-01.1** Given two valid stations and a date with one service, when the passenger searches, then exactly that service is returned with every field required by FR-03. - **AC-P-01.2** Given a service with two seats left in the selected class, when the passenger searches, then availability shows two and matches the inventory source within CP-07 (AC-01). - **AC-P-01.3** Given a fully sold-out service, when the passenger searches, then the service appears marked unavailable and cannot be selected (AC-02). - **AC-P-01.4** Given the inventory source is unreachable, when the passenger searches, then no stale availability is presented as live and a retry is offered (F1). |
| **Related use case IDs** | UC-P-01 |

#### US-P-02 — Sort and filter results

| Field | Content |
|---|---|
| **Story ID** | US-P-02 |
| **User story** | As a passenger, I want to sort and filter results by departure time, duration, fare, and class, so that I can choose the option that fits my schedule and budget. |
| **Business value** | Lets the passenger narrow choices without losing the authoritative availability semantics. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-02.1** Given a result set, when the passenger sorts or filters, then the reported availability reflects the filtered set and remains authoritative (FR-03). |
| **Related use case IDs** | UC-P-01 |

#### US-P-03 — Full stop list and fare breakdown

| Field | Content |
|---|---|
| **Story ID** | US-P-03 |
| **User story** | As a passenger, I want to see the full stop list and fare breakdown for a service, so that I understand what I am buying and when I will arrive. |
| **Business value** | Supports the price-is-never-a-surprise design principle and FR-07. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-03.1** Given a selected service, when the passenger opens it, then the stop list and per-class fare breakdown are shown (FR-07). - **AC-P-03.2** Given a fare with components, when the passenger reviews it, then the breakdown sums to the server-computed total (FR-17, TST-03). |
| **Related use case IDs** | UC-P-01 |

### 1.2 Stories for UC-P-02 — Create an account or continue as guest

#### US-P-04 — Guest booking

| Field | Content |
|---|---|
| **Story ID** | US-P-04 |
| **User story** | As a first-time passenger, I want to complete a booking without creating an account, so that I am not forced to register for a one-off trip. |
| **Business value** | Removes registration friction for low-commitment bookings; bounded by DQ-16. |
| **Priority** | Pending (blocked by DQ-16) |
| **Acceptance criteria** | - **AC-P-02.1** Given DQ-16 permits guest booking, when a guest completes a booking, then a ticket is issued and retrievable with reference plus purchase contact detail, and no account is created afterwards (FR-08, FR-44, AC-12). |
| **Related use case IDs** | UC-P-02 |

#### US-P-05 — Returning passenger sign-in

| Field | Content |
|---|---|
| **Story ID** | US-P-05 |
| **User story** | As a returning passenger, I want to sign in and see my past and upcoming bookings, so that I can retrieve tickets and rebook quickly. |
| **Business value** | Supports fast rebooking and ticket retrieval; pending the account/guest mix (DQ-16). |
| **Priority** | Pending (blocked by DQ-16) |
| **Acceptance criteria** | - **AC-P-02.2** Given a registered passenger, when they sign in, then they see only their own bookings and cross-account access is denied server-side (FR-75, AC-17). |
| **Related use case IDs** | UC-P-02 |

#### US-P-06 — Password reset

| Field | Content |
|---|---|
| **Story ID** | US-P-06 |
| **User story** | As a passenger, I want to reset my password by email, so that I can regain access without contacting support. |
| **Business value** | Reduces support load for credential loss. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-02.3** Given a reset request, when it is submitted, then the response is indistinguishable for known and unknown addresses (FR-11). - **AC-P-02.4** Given an incomplete traveller record, when the passenger continues, then the booking does not advance and the missing field is identified (FR-13). |
| **Related use case IDs** | UC-P-02 |

#### US-P-07 — Traveller details

| Field | Content |
|---|---|
| **Story ID** | US-P-07 |
| **User story** | As a passenger, I want to record each traveller's details, so that the ticket is issued in the correct name. |
| **Business value** | Ensures ticket issuance matches the travelling party (FR-13). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-02.4** Given an incomplete traveller record, when the passenger continues, then the booking does not advance and the missing field is identified (FR-13). |
| **Related use case IDs** | UC-P-02 |

#### US-P-08 — Book for family members

| Field | Content |
|---|---|
| **Story ID** | US-P-08 |
| **User story** | As a passenger, I want to book for family members who are travelling without me, so that one payment covers the group. |
| **Business value** | One payment for group travel; pending DQ-16 and CP-03. |
| **Priority** | Pending (conditional) |
| **Acceptance criteria** | - **AC-P-02.2** Given a booking for others, when it is created, then purchaser and travellers are distinct parties (FR-15). |
| **Related use case IDs** | UC-P-02 |

#### US-P-09 — Identity verification

| Field | Content |
|---|---|
| **Story ID** | US-P-09 |
| **User story** | As a passenger whose identity must be verified, I want to submit my document once, so that I do not repeat it for every booking. |
| **Business value** | Reduces repeated verification burden; pending DQ-17. |
| **Priority** | Pending (blocked by DQ-17) |
| **Acceptance criteria** | - **AC-P-02.4** Given a pending identity verification, when the policy permits, then the booking advances; otherwise it holds (DQ-17). |
| **Related use case IDs** | UC-P-02 |

### 1.3 Stories for UC-P-03 — Create a booking and hold inventory

#### US-P-10 — Hold seats while paying

| Field | Content |
|---|---|
| **Story ID** | US-P-10 |
| **User story** | As a passenger, I want to reserve my selected seats for a short period while I pay, so that another buyer cannot take them mid-checkout. |
| **Business value** | Prevents double-selling while supporting the payment flow (FR-19, FR-20). |
| **Priority** | Pending (conditional on CP-01) |
| **Acceptance criteria** | - **AC-P-03.3** Given a hold created at T, when CP-01 elapses without payment, then the hold is released and the unit becomes available (AC-05, FR-20). - **AC-P-03.1** Given one remaining unit and two simultaneous attempts, when both reach payment, then exactly one hold exists and the other is refused (AC-04, NFR-06). |
| **Related use case IDs** | UC-P-03 |

#### US-P-11 — See the total before paying

| Field | Content |
|---|---|
| **Story ID** | US-P-11 |
| **User story** | As a passenger, I want to see the total price before paying, so that there are no surprises at the payment page. |
| **Business value** | Supports the price-integrity requirement (FR-17, AC-03). |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-P-03.2** Given a tampered client-side total, when the booking is created, then the server-computed total is used and the tampered value is discarded (AC-03, FR-17). - **AC-P-03.4** Given the same booking request submitted twice, when both arrive, then one booking reference exists and both responses point to it (FR-23). |
| **Related use case IDs** | UC-P-03 |

#### US-P-12 — Add several passengers to one booking

| Field | Content |
|---|---|
| **Story ID** | US-P-12 |
| **User story** | As a passenger, I want to add several passengers to one booking, so that my group travels together on one payment. |
| **Business value** | One payment for group travel (FR-15); pending CP-03. |
| **Priority** | Pending (conditional) |
| **Acceptance criteria** | - **AC-P-03.3** Given a hold created at T, when CP-01 elapses without payment, then the hold is released and the unit becomes available (AC-05, FR-20). |
| **Related use case IDs** | UC-P-03 |

#### US-P-13 — Clear booking reference

| Field | Content |
|---|---|
| **Story ID** | US-P-13 |
| **User story** | As a passenger, I want a clear booking reference, so that I can quote it to support or at the station. |
| **Business value** | Enables support and ticket retrieval (FR-21, FR-44). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-03.4** Given a booking request submitted twice, when both arrive, then one booking reference exists and both responses point to it (FR-23). |
| **Related use case IDs** | UC-P-03 |

### 1.4 Stories for UC-P-04 — Pay through SSLCommerz

#### US-P-14 — Pay through the gateway

| Field | Content |
|---|---|
| **Story ID** | US-P-14 |
| **User story** | As a passenger, I want to pay with my preferred instrument on a secure gateway page, so that I do not share card details with the booking site. |
| **Business value** | Reduces PCI exposure and supports FR-28. |
| **Priority** | P0 |
| **Acceptance criteria** | - **AC-P-04.1** Given a verified successful capture, when validation completes, then the booking is Confirmed and exactly one ticket per passenger is issued (AC-11). - **AC-P-04.2** Given a browser return without server-to-server success, when the passenger lands on the site, then no ticket is issued and the status states confirmation is in progress (AC-06). |
| **Related use case IDs** | UC-P-04 |

#### US-P-15 — Immediate payment success knowledge

| Field | Content |
|---|---|
| **Story ID** | US-P-15 |
| **User story** | As a passenger, I want to know immediately whether my payment succeeded, so that I am not left unsure whether I have a ticket. |
| **Business value** | Reduces payment anxiety and supports FR-32. |
| **Priority** | P0 |
| **Acceptance criteria** | - **AC-P-04.2** Given a browser return without server-to-server success, when the passenger lands on the site, then no ticket is issued and the status states confirmation is in progress (AC-06). - **AC-P-04.4** Given the same success notification delivered three times, when all are processed, then one ticket and one payment record exist (AC-07). |
| **Related use case IDs** | UC-P-04 |

#### US-P-16 — Retry failed payment without re-entering details

| Field | Content |
|---|---|
| **Story ID** | US-P-16 |
| **User story** | As a passenger whose payment failed, I want to retry without re-entering my details, so that a transient failure does not cost me the seats. |
| **Business value** | Supports FR-33 and preserves traveller details (AC-09). |
| **Priority** | P0 |
| **Acceptance criteria** | - **AC-P-04.3** Given a failed attempt, when the passenger retries, then traveller details are preserved and a new transaction reference is used (AC-09). - **AC-P-04.4** Given the same success notification delivered three times, when all are processed, then one ticket and one payment record exist (AC-07). |
| **Related use case IDs** | UC-P-04 |

#### US-P-17 — Duplicate capture refund

| Field | Content |
|---|---|
| **Story ID** | US-P-17 |
| **User story** | As a passenger who was charged twice, I want the duplicate amount returned automatically, so that I am not out of pocket. |
| **Business value** | Protects revenue and trust; pending DQ-13. |
| **Priority** | Pending (conditional on DQ-13) |
| **Acceptance criteria** | - **AC-P-04.1** Given a verified successful capture, when validation completes, then the booking is Confirmed and exactly one ticket per passenger is issued (AC-11). - **Given a duplicate capture, when it is detected, then the surplus is refunded (AC-10, FR-35).** |
| **Related use case IDs** | UC-P-04 |

### 1.5 Stories for UC-P-05 — Receive and retrieve the ticket

#### US-P-18 — Ticket by email

| Field | Content |
|---|---|
| **Story ID** | US-P-18 |
| **User story** | As a passenger, I want my ticket by email immediately after payment, so that I can travel without collecting anything. |
| **Business value** | Immediate delivery reduces support load (FR-54, FR-56). |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-P-05.1** Given a Confirmed booking, when the passenger retrieves the ticket, then every field in FR-42 is present and the verification code resolves (AC-11). - **AC-P-05.2** Given a hard-bounced confirmation email, when the passenger retrieves with reference and contact detail, then the ticket is shown and downloadable (AC-12). |
| **Related use case IDs** | UC-P-05 |

#### US-P-19 — Download ticket later

| Field | Content |
|---|---|
| **Story ID** | US-P-19 |
| **User story** | As a passenger, I want to download my ticket again later, so that a lost or deleted email does not stop my journey. |
| **Business value** | Provides a recovery path without support intervention (FR-44). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-05.2** Given a hard-bounced confirmation email, when the passenger retrieves with reference and contact detail, then the ticket is shown and downloadable (AC-12). |
| **Related use case IDs** | UC-P-05 |

#### US-P-20 — Ticket checkable at boarding

| Field | Content |
|---|---|
| **Story ID** | US-P-20 |
| **User story** | As a passenger, I want my ticket to be checkable at boarding, so that staff can confirm it is genuine. |
| **Business value** | Supports operational boarding integrity; pending DQ-07. |
| **Priority** | Pending (blocked by DQ-07) |
| **Acceptance criteria** | - **AC-P-05.1** Given a Confirmed ticket, when the passenger retrieves it, then the verification code resolves (AC-11). |
| **Related use case IDs** | UC-P-05 |

#### US-P-21 — Re-send ticket

| Field | Content |
|---|---|
| **Story ID** | US-P-21 |
| **User story** | As a passenger, I want to re-send the ticket to myself, so that I can recover it on another device. |
| **Business value** | Enables recovery within rate limits (FR-45). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-05.2** Given a confirmation not received, when the passenger triggers a resend, then it is subject to rate limits (FR-45). |
| **Related use case IDs** | UC-P-05 |

### 1.6 Stories for UC-P-06 — Cancel and obtain refund

#### US-P-22 — Cancellation information

| Field | Content |
|---|---|
| **Story ID** | US-P-22 |
| **User story** | As a passenger, I want to see whether my booking can be cancelled and what I would get back, so that I can decide with full information. |
| **Business value** | Supports informed cancellation (FR-46, FR-47, AC-15). |
| **Priority** | Pending (blocked by DQ-08) |
| **Acceptance criteria** | - **AC-P-06.1** Given an eligible booking, when cancellation is requested, then the rule and refund amount are shown before confirmation and no refund exceeds the captured amount (AC-15). |
| **Related use case IDs** | UC-P-06 |

#### US-P-23 — Refund to original instrument

| Field | Content |
|---|---|
| **Story ID** | US-P-23 |
| **User story** | As a passenger, I want to cancel and receive the refund to my original instrument, so that I do not have to chase the money. |
| **Business value** | Completes the money path; pending DQ-08 and DQ-13. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-P-06.2** Given a partially cancelled booking, when one passenger is cancelled, then the remaining passengers keep valid tickets and the booking is Partially Refunded (FR-49). |
| **Related use case IDs** | UC-P-06 |

#### US-P-24 — Partial group cancellation

| Field | Content |
|---|---|
| **Story ID** | US-P-24 |
| **User story** | As a passenger travelling in a group, I want to cancel only some travellers, so that the rest can still travel. |
| **Business value** | Partial refund support (FR-49); pending DQ-08. |
| **Priority** | Pending (blocked by DQ-08) |
| **Acceptance criteria** | - **AC-P-06.2** Given a partially cancelled booking, when one passenger is cancelled, then the remaining passengers keep valid tickets and the booking is Partially Refunded (FR-49). |
| **Related use case IDs** | UC-P-06 |

#### US-P-25 — Railway-initiated remedy

| Field | Content |
|---|---|
| **Story ID** | US-P-25 |
| **User story** | As a passenger whose train was cancelled by the railway, I want the applicable remedy applied automatically, so that I do not have to claim it. |
| **Business value** | Automates remedy handling (FR-50); pending DQ-08. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted, then it is rejected (AC-16). |
| **Related use case IDs** | UC-P-06 |

#### US-P-26 — Refund status tracking

| Field | Content |
|---|---|
| **Story ID** | US-P-26 |
| **User story** | As a passenger, I want to track my refund status, so that I know when to expect the money. |
| **Business value** | Supports FR-51 notifications. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-06.3** Given refunds totalling the captured amount, when another refund is attempted, then it is rejected and existing records are unchanged (AC-16). |
| **Related use case IDs** | UC-P-06 |

### 1.7 Stories for UC-P-07 — Manage profile and notifications

#### US-P-27 — Update contact details

| Field | Content |
|---|---|
| **Story ID** | US-P-27 |
| **User story** | As a passenger, I want to update my contact details, so that my tickets reach me. |
| **Business value** | Keeps delivery addresses current (FR-12). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-07.1** Given an email change, when the new address is not confirmed, then the old address remains the delivery address (FR-12). |
| **Related use case IDs** | UC-P-07 |

#### US-P-28 — Confirm new email address

| Field | Content |
|---|---|
| **Story ID** | US-P-28 |
| **User story** | As a passenger, I want to confirm a new email address before it is used, so that a typo does not cost me my ticket. |
| **Business value** | Protects delivery integrity (FR-12). |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-07.1** Given an email change, when the new address is not confirmed, then the old address remains the delivery address (FR-12). |
| **Related use case IDs** | UC-P-07 |

#### US-P-29 — Booking and refund notifications by email

| Field | Content |
|---|---|
| **Story ID** | US-P-29 |
| **User story** | As a passenger, I want the booking confirmation and any refund outcome by email, so that I have a record without logging in. |
| **Business value** | Supports FR-54 and FR-51 notifications. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-P-07.2** Given the email provider is down, when a booking is confirmed, then the booking succeeds, the send is queued, and the failure is visible to the operator (AC-13). |
| **Related use case IDs** | UC-P-07 |

#### US-P-30 — Re-send missing confirmation

| Field | Content |
|---|---|
| **Story ID** | US-P-30 |
| **User story** | As a passenger, I want to resend a missing confirmation, so that I can recover without contacting support. |
| **Business value** | Supports FR-45 resend limits. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-P-07.2** Given a confirmation not received, when the passenger triggers a resend, then it is subject to rate limits (FR-45). |
| **Related use case IDs** | UC-P-07 |

---

## 2. Administration and operations user stories

### 2.1 Stories for UC-A-01 — Manage services, schedules, fares, and quotas

#### US-A-01 — Maintain catalogue

| Field | Content |
|---|---|
| **Story ID** | US-A-01 |
| **User story** | As an admin, I want to maintain stations, routes, and services, so that passengers can search and book the correct journeys. |
| **Business value** | Keeps the catalogue authoritative (FR-62). |
| **Priority** | Pending (blocked by DQ-23) |
| **Acceptance criteria** | - **AC-A-01.3** Given any fare change, when the audit trail is queried, then author, time, previous value, and new value are present (AC-18). |
| **Related use case IDs** | UC-A-01 |

#### US-A-02 — Set fares

| Field | Content |
|---|---|
| **Story ID** | US-A-02 |
| **User story** | As an admin, I want to set fares per service and class, so that the amount charged matches the approved tariff. |
| **Business value** | Controls revenue (FR-63). |
| **Priority** | Pending (blocked by DQ-23) |
| **Acceptance criteria** | - **AC-A-01.1** Given a fare change effective tomorrow, when a booking is made today, then the old fare applies and the booking records the fare version in force (NFR-26, AC-21). - **AC-A-01.2** Given a quota above capacity, when it is saved, then the change is rejected (FR-64). |
| **Related use case IDs** | UC-A-01 |

#### US-A-03 — Fare change audit

| Field | Content |
|---|---|
| **Story ID** | US-A-03 |
| **User story** | As an admin, I want every fare change recorded with author and previous value, so that a disputed price can be explained. |
| **Business value** | Supports disputed-price resolution (FR-68, AC-18). |
| **Priority** | Pending (blocked by DQ-23) |
| **Acceptance criteria** | - **AC-A-01.3** Given any fare change, when the audit trail is queried, then author, time, previous value, and new value are present (AC-18). |
| **Related use case IDs** | UC-A-01 |

#### US-A-04 — Allocate quotas

| Field | Content |
|---|---|
| **Story ID** | US-A-04 |
| **User story** | As an admin, I want to allocate quotas without exceeding capacity, so that inventory cannot be oversold by configuration. |
| **Business value** | Prevents overselling (FR-64, FR-19). |
| **Priority** | Pending (conditional on DQ-10, DQ-23) |
| **Acceptance criteria** | - **AC-A-01.2** Given a quota above capacity, when it is saved, then the change is rejected (FR-64). |
| **Related use case IDs** | UC-A-01 |

### 2.2 Stories for UC-A-02 — Administer bookings and refunds

#### US-A-05 — Booking history

| Field | Content |
|---|---|
| **Story ID** | US-A-05 |
| **User story** | As an admin, I want to find any booking and see its full history, so that I can answer a passenger or investigate a problem. |
| **Business value** | Supports dispute handling and FR-61. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-02.1** Given a booking in Payment Pending, when an authorised user repairs it, then a reason is required and the history distinguishes the repair from system transitions (AC-22). |
| **Related use case IDs** | UC-A-02 |

#### US-A-06 — Manual refund

| Field | Content |
|---|---|
| **Story ID** | US-A-06 |
| **User story** | As an admin, I want to issue a refund manually with a recorded reason, so that exceptions can be resolved when automation fails. |
| **Business value** | Provides an exception path (FR-65); pending DQ-13. |
| **Priority** | Pending (blocked by DQ-13) |
| **Acceptance criteria** | - **AC-A-02.2** Given a manual refund, when it is saved, then it appears in the refund ledger and counts toward the captured-amount ceiling (FR-52). |
| **Related use case IDs** | UC-A-02 |

#### US-A-07 — Controlled repair

| Field | Content |
|---|---|
| **Story ID** | US-A-07 |
| **User story** | As an admin, I want to perform a controlled repair on a stuck booking, so that a passenger is not left in limbo. |
| **Business value** | Resolves stuck bookings (FR-38, FR-73). |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-02.1** Given a booking in Payment Pending, when an authorised user repairs it, then a reason is required and the actor is recorded (AC-22). |
| **Related use case IDs** | UC-A-02 |

#### US-A-08 — Repair attribution

| Field | Content |
|---|---|
| **Story ID** | US-A-08 |
| **User story** | As an admin, I want repairs and refunds attributed to me with a reason, so that the action is defensible in an audit. |
| **Business value** | Supports FR-68 and AC-22. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-02.1** Given a repair, when it is applied, then it is recorded separately from system transitions and attributes the actor (FR-68, AC-22). - **AC-A-02.2** Given a manual refund, when it is saved, then it appears in the ledger and counts toward the ceiling (FR-52). |
| **Related use case IDs** | UC-A-02 |

### 2.3 Stories for UC-A-03 — Manage users, roles, and policy parameters

#### US-A-09 — Assign a role

| Field | Content |
|---|---|
| **Story ID** | US-A-09 |
| **User story** | As an admin, I want to assign one of the three roles to a user, so that access matches responsibility. |
| **Business value** | Enforces the three-role model (FR-79, D11). |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-03.1** Given a role assignment, when it is saved, then only Passenger, Operator, or Admin is accepted and the change is audited (FR-76, FR-79). |
| **Related use case IDs** | UC-A-03 |

#### US-A-10 — Remove access

| Field | Content |
|---|---|
| **Story ID** | US-A-10 |
| **User story** | As an admin, I want to remove access promptly, so that a departing staff member cannot act on bookings. |
| **Business value** | Supports FR-78. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-03.3** Given access is revoked, when the user next acts, then the session is no longer valid (FR-78). |
| **Related use case IDs** | UC-A-03 |

#### US-A-11 — Change policy parameters

| Field | Content |
|---|---|
| **Story ID** | US-A-11 |
| **User story** | As an admin, I want to change policy parameters such as hold duration and purchase limits, so that operations can adapt without a deployment. |
| **Business value** | Supports effective-dated configuration (FR-70, AC-21). |
| **Priority** | Pending (conditional on CP values) |
| **Acceptance criteria** | - **AC-A-03.2** Given a parameter change effective today, when a new booking is created, then the new value applies and the booking records it (AC-21). - **AC-A-03.3** Given access is revoked, when the user next acts, then the session is no longer valid (FR-78). |
| **Related use case IDs** | UC-A-03 |

#### US-A-12 — Audit parameter changes

| Field | Content |
|---|---|
| **Story ID** | US-A-12 |
| **User story** | As an admin, I want every parameter change effective-dated and audited, so that past bookings remain explainable. |
| **Business value** | Supports FR-70 and AC-21. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-A-03.2** Given a parameter change effective today, when a new booking is created, then the new value applies and the booking records it (AC-21). |
| **Related use case IDs** | UC-A-03 |

#### US-A-13 — Refuse fourth role

| Field | Content |
|---|---|
| **Story ID** | US-A-13 |
| **User story** | As an admin, I want the system to refuse a fourth role, so that the agreed access model cannot drift. |
| **Business value** | Protects the three-role boundary (FR-79, D11). |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-03.1** Given a role assignment, when it is saved, then only Passenger, Operator, or Admin is accepted and the change is audited (FR-76, FR-79). |
| **Related use case IDs** | UC-A-03 |

### 2.4 Stories for UC-A-04 — Report, reconcile, and audit

#### US-A-14 — Sales and occupancy reports

| Field | Content |
|---|---|
| **Story ID** | US-A-14 |
| **User story** | As an admin, I want sales, refund, and occupancy reports for a date range, so that I can report performance. |
| **Business value** | Supports FR-66. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). |
| **Related use case IDs** | UC-A-04 |

#### US-A-15 — Settlement matching

| Field | Content |
|---|---|
| **Story ID** | US-A-15 |
| **User story** | As an admin, I want to match gateway settlements to bookings, so that I can prove revenue and find discrepancies. |
| **Business value** | Supports FR-67 and AC-14. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). - **AC-A-04.2** Given a mismatched settlement, when the report is produced, then the difference is shown and no source record is altered. |
| **Related use case IDs** | UC-A-04 |

#### US-A-16 — Unmatched payments list

| Field | Content |
|---|---|
| **Story ID** | US-A-16 |
| **User story** | As an admin, I want a list of unmatched payments with reasons, so that I can resolve exceptions systematically. |
| **Business value** | Supports FR-67. |
| **Priority** | P2 |
| **Acceptance criteria** | - **AC-A-04.1** Given a period with bookings and refunds, when the reconciliation report runs, then every verified payment and refund is matched or listed as an exception (AC-14). |
| **Related use case IDs** | UC-A-04 |

#### US-A-17 — Immutable audit

| Field | Content |
|---|---|
| **Story ID** | US-A-17 |
| **User story** | As an admin, I want an immutable audit trail, so that I can defend any decision to an auditor. |
| **Business value** | Supports FR-68 and AC-18. |
| **Priority** | P1 |
| **Acceptance criteria** | - **AC-A-04.3** Given any audit query, when results are returned, then entries cannot be edited or deleted by any role (AC-18). - **AC-A-04.2** Given a mismatched settlement, when the report is produced, then the difference is shown and no source record is altered. |
| **Related use case IDs** | UC-A-04 |

---

## 3. Ticket inspector user stories

### 3.1 Stories for UC-T-01 — Validate a ticket at boarding

#### US-T-01 — Scan or enter verification code

| Field | Content |
|---|---|
| **Story ID** | US-T-01 |
| **User story** | As a ticket inspector, I want to scan or enter a ticket's verification code, so that I can confirm it is genuine without trusting the printed document. |
| **Business value** | Supports genuine-ticket verification (FR-43); pending DQ-07 and RQ-01. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-T-01.1** Given a Confirmed ticket, when the code is validated, then the response includes booking reference, passenger name, service, travel date, class, and a valid result (FR-42, FR-43). - **AC-T-01.2** Given a forged or altered code, when it is validated, then the result is invalid and no booking data is returned. - **AC-T-01.3** Given a Cancelled booking, when its code is validated, then the result states the booking is not valid for travel. |
| **Related use case IDs** | UC-T-01 |

#### US-T-02 — See ticket details on valid ticket

| Field | Content |
|---|---|
| **Story ID** | US-T-02 |
| **User story** | As a ticket inspector, I want to see the journey, class, and passenger name on a valid ticket, so that I can check the person is on the right train. |
| **Business value** | Supports boarding checks (FR-42); pending RQ-04. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-T-01.1** Given a Confirmed ticket, when the code is validated, then the response includes booking reference, passenger name, service, travel date, class, and a valid result (FR-42, FR-43). |
| **Related use case IDs** | UC-T-01 |

#### US-T-03 — Clear invalid result with reason

| Field | Content |
|---|---|
| **Story ID** | US-T-03 |
| **User story** | As a ticket inspector, I want a clear invalid result with a reason, so that I can act without guessing. |
| **Business value** | Supports decision-making at boarding; pending DQ-07. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-T-01.2** Given a forged or altered code, when it is validated, then the result is invalid and no booking data is returned. |
| **Related use case IDs** | UC-T-01 |

#### US-T-04 — Work when network is down

| Field | Content |
|---|---|
| **Story ID** | US-T-04 |
| **User story** | As a ticket inspector, I want to work when the network is down, so that boarding is not delayed by connectivity. |
| **Business value** | Supports the RQ-06 offline fallback. |
| **Priority** | Pending (blocked by RQ-06) |
| **Acceptance criteria** | - **AC-T-01.3** Given a Cancelled booking, when its code is validated, then the result states the booking is not valid for travel. |
| **Related use case IDs** | UC-T-01 |

### 3.2 Stories for UC-T-02 — Record boarding and handle an invalid ticket

#### US-T-05 — Record boarding

| Field | Content |
|---|---|
| **Story ID** | US-T-05 |
| **User story** | As a ticket inspector, I want to record that a ticket has been used, so that the same ticket cannot be reused on another journey. |
| **Business value** | Prevents reuse; pending RQ-03. |
| **Priority** | Pending (blocked by RQ-03) |
| **Acceptance criteria** | - **AC-T-02.1** Given a validated ticket, when boarding is recorded, then one boarding event exists with time, service, and inspector, and a repeat attempt creates no second event. - **AC-T-02.2** Given an already-used ticket, when it is validated again, then it shows as used with the first boarding details. |
| **Related use case IDs** | UC-T-02 |

#### US-T-06 — Flag suspected ticket

| Field | Content |
|---|---|
| **Story ID** | US-T-06 |
| **User story** | As a ticket inspector, I want to flag a suspected invalid or duplicated ticket with a note, so that the case can be reviewed later. |
| **Business value** | Creates reviewable cases; pending RQ-03 and RQ-07. |
| **Priority** | Pending (blocked) |
| **Acceptance criteria** | - **AC-T-02.3** Given a flag without a note, when it is submitted, then it is rejected. |
| **Related use case IDs** | UC-T-02 |

#### US-T-07 — Manifest counts

| Field | Content |
|---|---|
| **Story ID** | US-T-07 |
| **User story** | As a ticket inspector, I want to see how many passengers on my service have boarded, so that I can reconcile the manifest. |
| **Business value** | Supports manifest reconciliation; pending RQ-05. |
| **Priority** | Pending (blocked by RQ-05) |
| **Acceptance criteria** | - **AC-T-02.1** Given a validated ticket, when boarding is recorded, then one boarding event exists with time, service, and inspector, and a repeat attempt creates no second event. |
| **Related use case IDs** | UC-T-02 |

---

## 4. Traceability summary

| Story ID | User story | Related use case | Related requirements | Acceptance criteria |
|---|---|---|---|---|
| US-P-01 | Search for journeys | UC-P-01 | FR-01 to FR-07 | AC-P-01.1 to AC-P-01.4 |
| US-P-02 | Sort and filter results | UC-P-01 | FR-01 to FR-07 | — |
| US-P-03 | Full stop list and fare breakdown | UC-P-01 | FR-07 | AC-P-03.1 to AC-P-03.2 |
| US-P-04 | Guest booking | UC-P-02 | FR-08, FR-44 | AC-P-02.1 |
| US-P-05 | Returning passenger sign-in | UC-P-02 | FR-75 | AC-P-02.2 |
| US-P-06 | Password reset | UC-P-02 | FR-10, FR-11 | AC-P-02.3 to AC-P-02.4 |
| US-P-07 | Traveller details | UC-P-02 | FR-13 | AC-P-02.4 |
| US-P-08 | Book for family | UC-P-02 | FR-15 | AC-P-02.2 |
| US-P-09 | Identity verification | UC-P-02 | FR-15, DQ-17 | AC-P-02.4 |
| US-P-10 | Hold seats while paying | UC-P-03 | FR-19, FR-20 | AC-P-03.1 to AC-P-03.3 |
| US-P-11 | See total before paying | UC-P-03 | FR-17 | AC-P-03.2 to AC-P-03.4 |
| US-P-12 | Add several passengers | UC-P-03 | FR-15 | AC-P-03.3 |
| US-P-13 | Clear booking reference | UC-P-03 | FR-21 | AC-P-03.4 |
| US-P-14 | Pay through gateway | UC-P-04 | FR-27 to FR-39 | AC-P-04.1 to AC-P-04.2 |
| US-P-15 | Immediate payment success knowledge | UC-P-04 | FR-32, FR-31 | AC-P-04.2 to AC-P-04.4 |
| US-P-16 | Retry failed payment | UC-P-04 | FR-33 | AC-P-04.3 to AC-P-04.4 |
| US-P-17 | Duplicate capture refund | UC-P-04 | FR-35 | AC-P-04.1, AC-10 |
| US-P-18 | Ticket by email | UC-P-05 | FR-40, FR-54 | AC-P-05.1 to AC-P-05.2 |
| US-P-19 | Download ticket later | UC-P-05 | FR-44 | AC-P-05.2 |
| US-P-20 | Ticket checkable at boarding | UC-P-05 | FR-43 | AC-P-05.1 |
| US-P-21 | Re-send ticket | UC-P-05 | FR-45 | AC-P-05.2 |
| US-P-22 | Cancellation information | UC-P-06 | FR-46, FR-47 | AC-P-06.1 |
| US-P-23 | Refund to original instrument | UC-P-06 | FR-48, FR-51 | AC-P-06.2 to AC-P-06.3 |
| US-P-24 | Partial group cancellation | UC-P-06 | FR-49 | AC-P-06.2 |
| US-P-25 | Railway-initiated remedy | UC-P-06 | FR-50 | AC-P-06.3 |
| US-P-26 | Refund status tracking | UC-P-06 | FR-51 | AC-P-06.3 |
| US-P-27 | Update contact details | UC-P-07 | FR-12 | AC-P-07.1 |
| US-P-28 | Confirm new email address | UC-P-07 | FR-12 | AC-P-07.1 |
| US-P-29 | Booking and refund notifications | UC-P-07 | FR-54, FR-56 | AC-P-07.2 |
| US-P-30 | Re-send missing confirmation | UC-P-07 | FR-45 | AC-P-07.2 |
| US-A-01 | Maintain catalogue | UC-A-01 | FR-62 to FR-64 | AC-A-01.1 to AC-A-01.3 |
| US-A-02 | Set fares | UC-A-01 | FR-63 | AC-A-01.1 to AC-A-01.2 |
| US-A-03 | Fare change audit | UC-A-01 | FR-68 | AC-A-01.3 |
| US-A-04 | Allocate quotas | UC-A-01 | FR-64 | AC-A-01.2 |
| US-A-05 | Booking history | UC-A-02 | FR-61 | AC-A-02.1 |
| US-A-06 | Manual refund | UC-A-02 | FR-65, FR-52 | AC-A-02.2 |
| US-A-07 | Controlled repair | UC-A-02 | FR-73, FR-38 | AC-A-02.1 |
| US-A-08 | Repair attribution | UC-A-02 | FR-68, FR-73 | AC-A-02.1 to AC-A-02.2 |
| US-A-09 | Assign a role | UC-A-03 | FR-76, FR-79 | AC-A-03.1 |
| US-A-10 | Remove access | UC-A-03 | FR-78 | AC-A-03.3 |
| US-A-11 | Change policy parameters | UC-A-03 | FR-70 | AC-A-03.2 |
| US-A-12 | Audit parameter changes | UC-A-03 | FR-70 | AC-A-03.2 |
| US-A-13 | Refuse fourth role | UC-A-03 | FR-79 | AC-A-03.1 |
| US-A-14 | Sales and occupancy reports | UC-A-04 | FR-66 | AC-A-04.1 |
| US-A-15 | Settlement matching | UC-A-04 | FR-67 | AC-A-04.1 to AC-A-04.2 |
| US-A-16 | Unmatched payments list | UC-A-04 | FR-67 | AC-A-04.1 |
| US-A-17 | Immutable audit | UC-A-04 | FR-69, FR-68 | AC-A-04.2 to AC-A-04.3 |
| US-T-01 | Scan or enter verification code | UC-T-01 | FR-41, FR-43 | AC-T-01.1 to AC-T-01.3 |
| US-T-02 | See ticket details | UC-T-01 | FR-42 | AC-T-01.1 |
| US-T-03 | Clear invalid result | UC-T-01 | FR-43 | AC-T-01.2 |
| US-T-04 | Work when network down | UC-T-01 | RQ-06 | AC-T-01.3 |
| US-T-05 | Record boarding | UC-T-02 | RQ-03 | AC-T-02.1 to AC-T-02.2 |
| US-T-06 | Flag suspected ticket | UC-T-02 | RQ-03, RQ-07 | AC-T-02.3 |
| US-T-07 | Manifest counts | UC-T-02 | RQ-05 | AC-T-02.1 |

---

## 5. Open questions

The following open decisions affect use cases and stories and must be resolved before version 1.0 of the use cases and stories can be approved:

| ID | Question | Blocks |
|---|---|---|
| RQ-01 | Is the Ticket Inspector a fourth role, a permission inside Operator, or an external actor? | UC-T-01, UC-T-02, FR-79 |
| RQ-02 | Does ticket validation occur inside this system at all? | UC-T-01 |
| RQ-03 | Must boarding be recorded, and does it affect refunds or no-shows? | UC-T-02 |
| RQ-04 | What passenger data may an inspector see? | UC-T-01 |
| RQ-05 | Does an inspector need a service manifest and shift assignment? | UC-T-02 |
| RQ-06 | Is offline validation required? | UC-T-01 |
| RQ-07 | Who reviews a flagged ticket, and what can they do? | UC-T-02 |
| RQ-08 | Should Operator-role stories be added to this document? | UC-A-01 to UC-A-04 |
| RQ-09 | Is ticket modification or rebooking in scope for v1? | UC-P-06 |
| RQ-10 | Who owns the chargeback response, and is it in scope? | UC-P-04 |
| DQ-16 | Guest booking permitted? | UC-P-02, UC-P-03, UC-P-05 |
| DQ-07 | Ticket format and validation method? | UC-P-05, UC-T-01 |
| DQ-08 | Cancellation and refund policy, including partial cancellation? | UC-P-06 |
| DQ-10 | Assigned seats vs class quotas? | UC-P-03, UC-A-01 |
| DQ-13 | Refund execution mode (API or manual)? | UC-P-06, UC-A-02 |
| DQ-15 | Late payment success rule? | UC-P-04 |
| DQ-21 | Email provider selection? | UC-P-05, UC-P-07 |
| DQ-23 | Back-office scope? | UC-A-01 to UC-A-04 |
| DQ-26 | Retention periods? | Cross-cutting |
| CP-01, CP-02, CP-03, CP-05, CP-06, CP-17 | Policy parameter values? | Multiple |

---

## 6. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial user story catalogue: 54 stories across passenger, administration, and ticket inspector use cases, with required fields, acceptance criteria, and traceability | Business Analyst |
