# User Stories — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30

## 1. Format rule

Every user story follows the standard format:

> **As a [user/role], I want [goal], so that [benefit].**

## 2. Booking lifecycle — Epic EVT-001 (features FEAT-101…FEAT-107; stories US-P-01 … US-P-30)

### FEAT-101 — Journey discovery and booking hold
- **US-P-01** — As a passenger, I want to search for journeys, so that I can see available services before committing. (P2, Ready; AC-P-01.1…AC-P-01.4)
- **US-P-02** — As a passenger, I want to sort and filter results, so that I can choose options that fit my schedule and budget. (P2, Ready; AC-P-02.1)
- **US-P-03** — As a passenger, I want the full stop list and fare breakdown, so that I understand what I am buying and when I will arrive. (P2, Ready; AC-P-03.1…AC-P-03.2)

### FEAT-102 — Account and traveller management
- **US-P-04** — As a first-time passenger, I want to complete a booking without creating an account, so that I am not forced to register for a one-off trip. (P2, Blocked; AC-P-02.1; pending DQ-16)
- **US-P-05** — As a returning passenger, I want to sign in and see my past and upcoming bookings, so that I can retrieve tickets and rebook quickly. (P2, Blocked; AC-P-02.2; pending DQ-16)
- **US-P-06** — As a passenger, I want to reset my password by email, so that I can regain access without contacting support. (P2, Ready; AC-P-02.3…AC-P-02.4)
- **US-P-07** — As a passenger, I want to record each traveller's details, so that the ticket is issued in the correct name. (P2, Ready; AC-P-02.4)
- **US-P-08** — As a passenger, I want to book for family members who are travelling without me, so that one payment covers the group. (P2, Conditional; AC-P-02.2; pending CP-03)
- **US-P-09** — As a passenger whose identity must be verified, I want to submit my document once, so that I do not repeat it for every booking. (P2, Blocked; AC-P-02.4; pending DQ-17)

### FEAT-103 — Booking creation and hold
- **US-P-10** — As a passenger, I want to reserve my selected seats for a short period while I pay, so that another buyer cannot take them mid-checkout. (P2, Conditional; AC-P-03.1…AC-P-03.3; pending CP-01)
- **US-P-11** — As a passenger, I want to see the total price before paying, so that there are no surprises at the payment page. (P0, Ready; AC-P-03.2…AC-P-03.4)
- **US-P-12** — As a passenger, I want to add several passengers to one booking, so that my group travels together on one payment. (P2, Conditional; pending CP-03)
- **US-P-13** — As a passenger, I want a clear booking reference, so that I can quote it to support or at the station. (P2, Ready; AC-P-03.4)

### FEAT-104 — Payment
- **US-P-14** — As a passenger, I want to pay with my preferred instrument on a secure gateway page, so that I do not share card details with the booking site. (P0, Ready; AC-P-04.1…AC-P-04.2)
- **US-P-15** — As a passenger, I want to know immediately whether my payment succeeded, so that I am not left unsure whether I have a ticket. (P0, Ready; AC-P-04.2…AC-P-04.4)
- **US-P-16** — As a passenger whose payment failed, I want to retry without re-entering my details, so that a transient failure does not cost me the seats. (P0, Ready; AC-P-04.3…AC-P-04.4)
- **US-P-17** — As a passenger who was charged twice, I want the duplicate amount returned automatically, so that I am not out of pocket. (P2, Conditional; pending DQ-13)

### FEAT-105 — Ticket issuance and retrieval
- **US-P-18** — As a passenger, I want my ticket by email immediately after payment, so that I can travel without collecting anything. (P0, Ready; AC-P-05.1…AC-P-05.2; pending DQ-21)
- **US-P-19** — As a passenger, I want to download my ticket again later, so that a lost or deleted email does not stop my journey. (P2, Ready; AC-P-05.2)
- **US-P-20** — As a passenger, I want my ticket to be checkable at boarding, so that staff can confirm it is genuine. (P2, Blocked; pending DQ-07)
- **US-P-21** — As a passenger, I want to re-send the ticket to myself, so that I can recover it on another device. (P2, Ready; AC-P-05.2)

### FEAT-106 — Cancellation and refund
- **US-P-22** — As a passenger, I want to see whether my booking can be cancelled and what I would get back, so that I can decide with full information. (P2, Blocked; AC-P-06.1)
- **US-P-23** — As a passenger, I want to cancel and receive the refund to my original instrument, so that I do not have to chase the money. (P2, Blocked; pending DQ-13)
- **US-P-24** — As a passenger travelling in a group, I want to cancel only some travellers, so that the rest can still travel. (P2, Blocked; pending DQ-08)
- **US-P-25** — As a passenger whose train was cancelled by the railway, I want the applicable remedy applied automatically, so that I do not have to claim it. (P2, Blocked; pending DQ-08)
- **US-P-26** — As a passenger, I want to track my refund status, so that I know when to expect the money. (P2, Ready; AC-P-06.3)

### FEAT-107 — Profile and notifications
- **US-P-27** — As a passenger, I want to update my contact details, so that my tickets reach me. (P2, Ready; AC-P-07.1)
- **US-P-28** — As a passenger, I want to confirm a new email address before it is used, so that a typo does not cost me my ticket. (P2, Ready; AC-P-07.1)
- **US-P-29** — As a passenger, I want booking and refund notifications by email, so that I have a record without logging in. (P1, Ready; AC-P-07.2; pending DQ-20)
- **US-P-30** — As a passenger, I want to re-send a missing confirmation, so that I can recover without contacting support. (P2, Ready; AC-P-07.2)

## 3. Administration — Epic EVT-002 (features FEAT-201…FEAT-204; stories US-A-01 … US-A-17)

- **US-A-01** — As an admin, I want to maintain the catalogue, so that passengers can search and book the correct journeys. (P2, Blocked; pending DQ-23)
- **US-A-02** — As an admin, I want to set fares per service and class, so that the amount charged matches the approved tariff. (P2, Blocked; pending DQ-23)
- **US-A-03** — As an admin, I want every fare change recorded with author and previous value, so that a disputed price can be explained. (P2, Blocked; AC-18)
- **US-A-04** — As an admin, I want to allocate quotas without exceeding capacity, so that inventory cannot be oversold by configuration. (P2, Conditional; pending DQ-10)
- **US-A-05** — As an admin, I want to find any booking and see its full history, so that I can answer a passenger or investigate a problem. (P1, Ready; AC-A-02.1)
- **US-A-06** — As an admin, I want to issue a refund manually with a recorded reason, so that exceptions can be resolved when automation fails. (P2, Blocked; pending DQ-13)
- **US-A-07** — As an admin, I want to perform a controlled repair on a stuck booking, so that a passenger is not left in limbo. (P1, Ready; AC-A-02.1)
- **US-A-08** — As an admin, I want repairs and refunds attributed to me with a reason, so that the action is defensible in an audit. (P1, Ready; FR-68, AC-A-02.1/2)
- **US-A-09** — As an admin, I want to assign one of the three roles to a user, so that access matches responsibility. (P1, Ready; FR-76, FR-79)
- **US-A-10** — As an admin, I want to remove access promptly, so that a departing staff member cannot act on bookings. (P1, Ready; FR-78)
- **US-A-11** — As an admin, I want to change policy parameters such as hold duration and purchase limits, so that operations can adapt without a deployment. (P2, Conditional; pending CP-01…CP-03)
- **US-A-12** — As an admin, I want every parameter change effective-dated and audited, so that past bookings remain explainable. (P2, Ready; AC-A-03.2)
- **US-A-13** — As an admin, I want the system to refuse a fourth role, so that the agreed access model cannot drift. (P1, Ready; FR-79)
- **US-A-14** — As an admin, I want sales, refund, and occupancy reports, so that I can report performance. (P2, Ready; AC-A-04.1)

## 4. Ticket inspection — Epic EVT-003 (features FEAT-301…FEAT-302; stories US-T-01 … US-T-07)

- **US-T-01** — As a ticket inspector, I want to scan or enter a verification code, so that I can confirm it is genuine without trusting the printed document. (P2, Blocked; pending RQ-01, DQ-07)
- **US-T-02** — As a ticket inspector, I want to see ticket details, so that I can check the person is on the right train. (P2, Blocked; pending RQ-04)
- **US-T-03** — As a ticket inspector, I want a clear invalid result with a reason, so that I can act without guessing. (P2, Blocked; pending DQ-07)
- **US-T-04** — As a ticket inspector, I want to work when the network is down, so that boarding is not delayed by connectivity. (P2, Blocked; pending RQ-06)
- **US-T-05** — As a ticket inspector, I want to record that a ticket has been used, so that the same ticket cannot be reused on another journey. (P2, Blocked; pending RQ-03)
- **US-T-06** — As a ticket inspector, I want to flag a suspected invalid or duplicated ticket with a note, so that the case can be reviewed later. (P2, Blocked; pending RQ-07)
- **US-T-07** — As a ticket inspector, I want to see how many passengers on my service have boarded, so that I can reconcile the manifest. (P2, Blocked; pending RQ-05)

## 5. Status

Draft for review — version 0.1. Awaiting review and approval.
