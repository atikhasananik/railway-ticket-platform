# 02 — Software Requirements Specification

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-29
**Prepared by:** Senior Business Analyst / Software Architect
**Supersedes:** none
**Baseline document:** `docs/01-project-discovery.md` revision 1.2 (role model confirmed; Q1–Q30 still open)

---

## 0. Document control

### 0.1 Purpose

This document specifies **what** the system must do and **how well**, in terms that can be
verified by test, inspection, or analysis. It does not specify how the system is built.

### 0.2 Relationship to discovery

The discovery document left 30 questions (Q1–Q30) unresolved. This SRS does **not** answer
them. Instead it separates three things that are often confused:

| Kind of statement | How it is written here |
|---|---|
| A behaviour that is true of any correct booking system | Specified fully, marked **B** (Baselined) |
| A behaviour whose *mechanism* is fixed but whose *value* is a business policy | Specified with a named parameter, marked **P** (Parameterised) |
| A behaviour that cannot be specified until a business decision is made | Listed with its decision reference, marked **X** (Blocked), and **not invented** |

> **Governing rule for this document:** where discovery left a policy open, the SRS defines
> the *mechanism* and never the *policy value*. No refund percentage, hold duration, purchase
> limit, fee, or eligibility rule in this document is a recommendation or a default.

### 0.3 Requirement status legend

| Code | Status | Meaning |
|---|---|---|
| **B** | Baselined | Testable now. Independent of open business decisions. |
| **P** | Parameterised | Mechanism is testable; the value comes from the parameter register (§0.5). |
| **X** | Blocked | Cannot be tested until the referenced decision is made. |

### 0.4 Priority legend

| Code | Priority | Meaning |
|---|---|---|
| **M** | Must | Required for the MVP to be usable at all. |
| **S** | Should | Required for a credible launch; may slip by agreement. |
| **C** | Could | Valuable, but explicitly deferrable. |

### 0.5 Configuration parameter register

These are values the system must read from configuration (FR-70). **No value is set here.**
Each must be decided by the business or fixed during design, and each must be changeable
without a code deployment.

| ID | Parameter | Affects | Decision source |
|---|---|---|---|
| CP-01 | Hold time-to-live before payment | FR-19, FR-20, FR-33 | DQ-06 |
| CP-02 | Payment attempt timeout | FR-32 | DQ-06 |
| CP-03 | Maximum passengers per booking | FR-24 | DQ-16 |
| CP-04 | Maximum tickets per user per window | FR-25 | DQ-18 |
| CP-05 | Cancellation eligibility window and rules | FR-44 | DQ-08 |
| CP-06 | Refund amount rule (fees, deductions) | FR-45 | DQ-08 |
| CP-07 | Availability staleness tolerance | FR-04 | design |
| CP-08 | Search response target (p95) | NFR-01 | DQ-24 |
| CP-09 | Booking/payment response target (p95) | NFR-02 | DQ-24 |
| CP-10 | Peak sustained request rate | NFR-03 | DQ-24 |
| CP-11 | Availability target and maintenance window | NFR-04 | DQ-25 |
| CP-12 | Recovery point and recovery time objectives | NFR-05 | DQ-25 |
| CP-13 | Booking record retention period | NFR-11 | DQ-26 |
| CP-14 | Payment record retention period | NFR-11 | DQ-26 |
| CP-15 | Email retry count and backoff schedule | FR-54 | design |
| CP-16 | Supported languages | FR-57, NFR-16 | DQ-19 |
| CP-17 | Ticket validity period | FR-40 | DQ-07 |
| CP-18 | Guest booking lookup retention | FR-42 | DQ-16, DQ-22 |

### 0.6 Open decisions referenced by this SRS

Every **X** requirement points to one of the discovery questions below. The three-role model
in §4 was supplied by the business (D11 in `01-project-discovery.md`); this SRS adds no
further business decisions.

| Ref | Decision needed | Blocks |
|---|---|---|
| DQ-01 | Operating model (railway-operator-owned, reseller, private, demo) | FR-01…FR-70 scope, all X items |
| DQ-02 | Authoritative inventory source | FR-04, FR-19, FR-25 |
| DQ-03 | Segment-based seat selling | FR-18, FR-19 |
| DQ-04 | Other sales channels and synchronisation | FR-04, FR-19 |
| DQ-05 | Launch scope and v1 exclusions | §5 MVP |
| DQ-06 | Prepaid only vs reservation/pay-later | FR-19, FR-32 |
| DQ-07 | Ticket format and boarding validation | FR-39, FR-40, FR-41 |
| DQ-08 | Refund and cancellation policy | FR-44…FR-48 |
| DQ-09 | Overbooking, waitlist, or hard stop | FR-05, FR-19 |
| DQ-10 | Seat assignment and quotas | FR-18, FR-60 |
| DQ-11 | Required payment instruments | FR-26 |
| DQ-12 | Merchant account ownership and sandbox | FR-26, NFR-08 |
| DQ-13 | Refund execution: API or manual | FR-34, FR-46, FR-62 |
| DQ-14 | Settlement cycle and reconciliation data | FR-65 |
| DQ-15 | Rule when payment succeeds after hold expiry | FR-33 |
| DQ-16 | Guest booking vs registered accounts | FR-08, FR-09, FR-15 |
| DQ-17 | Identity document requirement | FR-14 |
| DQ-18 | Anti-scalping policy | FR-25, NFR-22 |
| DQ-19 | Required languages | FR-57, NFR-16 |
| DQ-20 | Email content and whether SMS is needed | FR-52, FR-57 |
| DQ-21 | Email provider and sending domain | FR-51, NFR-19 |
| DQ-22 | Fallback when email fails | FR-42, FR-55 |
| DQ-23 | Admin/back-office scope | FR-58…FR-62 |
| DQ-24 | Volume and latency expectations | NFR-01…NFR-03 |
| DQ-25 | Availability and recovery targets | NFR-04, NFR-05 |
| DQ-26 | Data retention requirements | NFR-11 |
| DQ-27 | Operator role ownership and SLA | NFR-13, FR-67…FR-69 |
| DQ-28 | Revenue model and fee disclosure | FR-07, FR-45 |
| DQ-29 | Legal and compliance review | NFR-10, NFR-11 |
| DQ-30 | Launch date and external deadline | §5 MVP |

---

## 1. Project overview and objectives

### 1.1 Product summary

A web-based system that lets a passenger search railway services, select a journey and
class, pay online through **SSLCommerz**, and receive a **ticket by email**, while the
**Operator** and **Admin** roles can see and administer the resulting bookings.

Two integrations are fixed by the brief: SSLCommerz for payment, and an email provider for
notification. Nothing else about the surrounding business is fixed.

### 1.2 Problem statement

Passengers currently depend on physical or manual channels to obtain a seat, which produces
queueing, uncertainty about availability, cash-only payment, weak auditability, and exposure
to bulk buying. The system exists to provide a remote, prepaid, auditable booking channel
that never sells the same seat twice.

Full problem framing and alternative operating models are in `01-project-discovery.md` §1.

### 1.3 Objectives

Objectives are stated as outcomes, with the metric that would show progress. Targets are
**not** set here because no baseline or business target has been supplied (DQ-24, DQ-30).

| ID | Objective | Indicator | Status |
|---|---|---|---|
| OBJ-01 | Enable end-to-end remote booking | A passenger completes search → payment → ticket without staff assistance | B |
| OBJ-02 | Preserve inventory integrity | Zero confirmed double-sales for the same journey | B |
| OBJ-03 | Make payment outcomes trustworthy | Every confirmed booking traceable to exactly one verified payment | B |
| OBJ-04 | Give passengers a recoverable ticket | Ticket retrievable without support contact after email failure | B |
| OBJ-05 | Provide financial traceability | Daily gateway settlement reconcilable to bookings and refunds | B |
| OBJ-06 | Shift sales from manual channels | Share of bookings made online | P (DQ-24) |
| OBJ-07 | Improve occupancy | Load factor per service | P (DQ-24) |
| OBJ-08 | Reduce bulk-buying abuse | Bookings attributable to top accounts and repeat velocity | P (DQ-18) |

### 1.4 Product scope

**In scope (this SRS):** search, availability display, booking with temporary hold, online
payment via SSLCommerz, ticket issuance and delivery by email, ticket retrieval, cancellation
and refund handling, administrative and operations functions, audit, and reconciliation.

**Out of scope unless a decision changes it:** freight and parcels, on-board retail, loyalty
programmes, real-time train running, native mobile applications, integration with national
identity databases, dynamic pricing, and any policy value listed in §0.5.

### 1.5 Intended audience

Business owner (approval), engineering (implementation), QA (test design), operations
(runbooks), and finance (reconciliation). Each requirement is written so that a tester who
was not present at design can verify it.

### 1.6 Definitions

| Term | Meaning in this document |
|---|---|
| **Service** | A scheduled train run on a date, identified uniquely. |
| **Inventory unit** | The smallest sellable thing: a seat, a berth, or a class-level quota slot, depending on DQ-10. |
| **Hold** | An exclusive, time-limited claim on an inventory unit before payment. |
| **Booking** | A record of one purchase attempt, covering one or more passengers and one payment. |
| **Ticket** | The artefact that evidences a confirmed booking for one passenger. |
| **Capture** | Money actually taken by the gateway, as confirmed server-to-server. |
| **Settlement** | Funds paid out to the merchant by the gateway. |
| **Verified payment** | A payment confirmed by server-to-server gateway validation, not by a browser return. |

---

## 2. Functional requirements

Each requirement is a single testable statement. "Shall" denotes a mandatory behaviour.

### 2.1 Journey discovery and search

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-01 | The system shall let an unauthenticated visitor search for one-way journeys by origin station, destination station, and travel date, and shall return a result set for that exact origin–destination pair. | M | B | Test |
| FR-02 | The system shall support return and multi-leg journey search only if DQ-05 places them in v1; until then such searches shall return a clear "not supported" state rather than an error. | C | P | Test |
| FR-03 | Each search result shall display: service identifier, railway operator, origin, destination, departure and arrival date-time, journey duration, available travel classes, availability state per class, and the lowest fare per class. | M | B | Test |
| FR-04 | Availability shown in search results shall be derived from the authoritative inventory source (DQ-02) and shall be no older than CP-07 at the moment of display. | M | B | Test |
| FR-05 | A service with no availability in any class shall be returned and clearly marked as unavailable, and shall not be silently omitted. | M | B | Test |
| FR-06 | The system shall allow results to be sorted by departure time, arrival time, duration, and fare, and filtered by class. | S | B | Test |
| FR-07 | A journey detail view shall show all scheduled stops, leg durations, fare per class, and a fare breakdown separating base fare from any separately disclosed charge (DQ-28). | M | P | Test |

### 2.2 Accounts and identity

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-08 | The system shall support guest booking if DQ-16 permits it, capturing the minimum contact data needed to issue and retrieve a ticket. | M | X | Test |
| FR-09 | The system shall support registered passenger accounts if DQ-16 requires them, including credential-based sign-in. | M | X | Test |
| FR-10 | Authentication shall verify credentials server-side, issue a session with a bounded lifetime, and throttle repeated failed attempts without revealing whether an account exists. | M | B | Test |
| FR-11 | Password reset shall use a single-use token delivered by email, expiring after a configured interval, and shall not reveal whether an address is registered. | M | B | Test |
| FR-12 | A passenger shall be able to view and update their own contact details; changing the email address shall require confirmation via the new address before taking effect. | S | B | Test |
| FR-13 | Passenger details captured per traveller shall include full name, age or date of birth, gender, and a contact reference, and shall be validated for presence, format, and plausible range before a booking can proceed. | M | B | Test |
| FR-14 | The system shall capture and, if DQ-17 requires it, verify a passenger identity document, and shall store only what the policy requires. | M | X | Test |
| FR-15 | If DQ-16 permits it, an account holder shall be able to book for passengers other than themselves, and the booking shall record both the purchaser and each traveller distinctly. | M | P | Test |

### 2.3 Booking and inventory control

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-16 | The system shall create a booking draft from a selected service, travel class, and passenger set, and shall not create any inventory claim until the passenger set is complete. | M | B | Test |
| FR-17 | The payable amount shall be computed server-side from the configured fare data for the selected service, class, and passenger set; any amount supplied by the client shall be ignored. | M | B | Test |
| FR-18 | Where DQ-10 requires assigned accommodation, the system shall record the specific seat or berth for each passenger; where it does not, the system shall record the class-level claim instead. | M | X | Test |
| FR-19 | On entering the payment step, the system shall create an exclusive hold on the required inventory for CP-01. When two or more requests contend for the same inventory unit, exactly one shall succeed and the others shall be told the unit is no longer available. | M | B | Test |
| FR-20 | A hold shall be released automatically when it expires, when payment fails, or when the passenger abandons the booking; release shall require no manual intervention. | M | B | Test |
| FR-21 | Each booking shall receive a reference that is unique across all bookings, stable for the life of the booking, and not guessable from another reference. | M | B | Test |
| FR-22 | A booking shall exist only in one of the defined states — Draft, Held, Payment Pending, Confirmed, Failed, Expired, Cancelled, Partially Refunded, Refunded — and any transition not permitted by the state model shall be rejected. | M | B | Test |
| FR-23 | Repeated submission of the same booking request shall produce at most one booking; the passenger shall be shown the existing booking rather than a duplicate. | M | B | Test |
| FR-24 | A booking shall not exceed CP-03 passengers. | M | B | Test |
| FR-25 | If DQ-18 defines purchase limits, the system shall enforce CP-04 per user per window and shall reject bookings that would breach it, stating the limit that applies. | S | X | Test |
| FR-26 | A confirmed booking shall not be altered in a way that changes its passengers, service, or fare without passing through cancellation or modification rules. | M | B | Test |

### 2.4 Payment

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-27 | The system shall initiate a payment with SSLCommerz for the server-computed booking total, under a unique transaction reference generated by the system. | M | B | Test |
| FR-28 | The system shall hand the passenger to the gateway's checkout for instrument selection and shall not collect, transmit, or store card numbers, CVV values, or PINs itself. | M | B | Inspection |
| FR-29 | On return from the gateway, the system shall show the booking as "awaiting confirmation" and shall not mark it Confirmed on the basis of the browser return alone. | M | B | Test |
| FR-30 | Before confirming any booking, the system shall validate the transaction server-to-server with SSLCommerz and shall record the validation outcome. | M | B | Test |
| FR-31 | Gateway notifications shall be processed idempotently, keyed by the gateway transaction reference, so that repeated delivery produces no additional ticket, refund, or state change. | M | B | Test |
| FR-32 | When a verified success and a failure notification both exist for one transaction, the verified success shall take precedence, and the system shall record both events with their arrival times. | M | B | Test |
| FR-33 | A payment attempt that fails, is cancelled by the passenger, or exceeds CP-02 shall move the booking to Failed, release the hold, and present a retry path without requiring re-entry of passenger data. | M | B | Test |
| FR-34 | If payment is verified after the hold has expired, the system shall apply the rule defined by DQ-15 and shall record which rule was applied. | M | X | Test |
| FR-35 | The system shall detect a second capture for the same booking and shall not issue a second ticket; the surplus shall be refunded according to DQ-13. | M | B | Test |
| FR-36 | The system shall verify that the captured amount and currency equal the booking total, and shall reject and flag any mismatch rather than confirming the booking. | M | B | Test |
| FR-37 | The system shall record, for every payment attempt, the gateway transaction reference, amount, currency, gateway status code, timestamps, and the result of server-to-server validation. | M | B | Inspection |
| FR-38 | The system shall run a reconciliation process that finds bookings in Payment Pending beyond CP-02 and resolves each by querying the gateway. | M | B | Test |
| FR-39 | If DQ-11 requires additional instruments, the system shall expose exactly those instruments supported by the merchant account, and no others. | S | X | Test |

### 2.5 Ticket issuance and retrieval

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-40 | The system shall issue a ticket for each passenger only after the booking reaches Confirmed through a verified payment. | M | B | Test |
| FR-41 | The ticket artefact shall be produced in the format defined by DQ-07 and shall be retrievable in that format for at least CP-17. | M | X | Test |
| FR-42 | Every ticket shall display: booking reference, passenger name, service, travel date and departure time, origin and destination, class, seat or berth where assigned, amount paid, issue timestamp, and a verification code. | M | B | Test |
| FR-43 | The verification code shall be verifiable server-side and shall not be derivable from the booking reference alone. | M | B | Test |
| FR-44 | A passenger shall be able to retrieve their ticket without staff help, by authenticated account or by booking reference combined with the contact detail used at purchase, for at least CP-18. | M | B | Test |
| FR-45 | The system shall allow a passenger to request re-sending of their ticket, subject to rate limiting, and shall record each request. | S | B | Test |

### 2.6 Cancellation and refunds

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-46 | The system shall determine cancellation eligibility solely from CP-05 and shall state the applicable rule and any deduction before the passenger confirms. | M | X | Test |
| FR-47 | The refund amount shall be computed solely from CP-06, shall never exceed the amount captured, and shall be shown to the passenger before confirmation. | M | X | Test |
| FR-48 | Refunds shall be executed through the mechanism chosen in DQ-13, and each refund shall record its gateway reference or manual authorisation. | M | X | Test |
| FR-49 | If DQ-08 permits it, a subset of passengers in a booking shall be cancellable independently, with the booking moving to Partially Refunded and remaining passengers unaffected. | S | X | Test |
| FR-50 | If the railway operator cancels a service, the system shall apply the rule defined in DQ-08 to all affected bookings and shall record that the cancellation originated with the railway operator. | M | X | Test |
| FR-51 | Every refund shall carry a state — Requested, Approved, Processing, Completed, or Failed — and the passenger shall be notified of each terminal state. | M | B | Test |
| FR-52 | The sum of completed and in-flight refunds for a booking shall never exceed the captured amount, and refund records shall be append-only. | M | B | Inspection |
| FR-53 | A failed refund shall be surfaced to operations for action and shall not be silently retried indefinitely. | M | B | Test |

### 2.7 Notifications

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-54 | The system shall send a booking confirmation email, containing the ticket or a secure link to it, after the booking reaches Confirmed. | M | B | Test |
| FR-55 | The set of additional notification events — cancellation, refund status, payment failure, travel reminder — shall be exactly the set defined in DQ-20, and no others. | S | X | Test |
| FR-56 | Email dispatch shall be asynchronous: a booking shall be confirmed and a ticket issued even if email delivery fails or is delayed. | M | B | Test |
| FR-57 | Failed sends shall be retried according to CP-15; a send that exhausts retries shall be recorded as failed and made visible to the Operator role. | M | B | Test |
| FR-58 | Hard bounces and complaints reported by the provider shall be recorded and suppressed, and suppressed addresses shall not be retried. | M | B | Test |
| FR-59 | Email templates shall be available in each language in CP-16 and shall include only the personal data necessary for the message. | S | P | Test |
| FR-60 | The system shall never place a full identity document number or full payment instrument detail in an email. | M | B | Inspection |

### 2.8 Administration and operations

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-61 | Users holding the Admin or Operator role shall be able to search and view any booking, including its state history, passenger list, payment attempts, and notification history. | M | B | Test |
| FR-62 | If DQ-23 includes it, a user holding the Admin role shall manage stations, routes, services, and schedules, with changes effective from a stated date and never retroactively altering confirmed bookings. | M | X | Test |
| FR-63 | If DQ-23 includes it, a user holding the Admin role shall manage fares per service and class, with every change recorded with author, timestamp, and previous value. | M | X | Test |
| FR-64 | If DQ-10 requires quotas, a user holding the Admin role shall manage quota allocation, and the system shall prevent allocation that exceeds the service's capacity. | S | X | Test |
| FR-65 | If DQ-13 permits manual refunds, authorised staff shall be able to record a refund with a mandatory reason, and the record shall be auditable. | M | X | Test |
| FR-66 | The system shall produce reports for a date range covering bookings, revenue captured, refunds, and occupancy per service, exportable in a machine-readable format. | M | B | Test |
| FR-67 | The system shall produce a reconciliation report matching verified payments and refunds against gateway settlement data for a selected period, listing every unmatched item. | M | B | Test |
| FR-68 | The system shall record an audit entry for every state change to a booking, payment, refund, fare, or configuration value, including actor, time, previous value, and new value. | M | B | Inspection |
| FR-69 | Authorised users shall be able to query the audit trail by booking reference, actor, and date range. | S | B | Test |
| FR-70 | All values in §0.5 shall be configurable by a user holding the Admin role without a code deployment, and each change shall be audited and effective-dated. | M | B | Test |

### 2.9 Operator functions

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| FR-71 | Users holding the Operator or Admin role shall be able to locate a booking by reference, purchaser email, or purchaser phone number. | M | B | Test |
| FR-72 | Users holding the Operator or Admin role shall be able to re-send a ticket and see the delivery status of every notification for that booking. | M | B | Test |
| FR-73 | Users holding the Operator or Admin role shall be able to perform a controlled repair — for example, resolving a booking stuck in Payment Pending — only with a mandatory reason, and the action shall be audited and attributed. | S | B | Test |
| FR-74 | The system shall provide a read-only view of gateway validation results to users holding the Operator or Admin role, so they can answer "did the money actually arrive?" without engineering help. | M | B | Test |

---

## 3. Non-functional requirements

| ID | Requirement | Pri | Status | Verify |
|---|---|---|---|---|
| NFR-01 | A search request shall return a complete result set within CP-08 at the 95th percentile under CP-10 load. | M | P | Test |
| NFR-02 | Booking creation and payment initiation shall each complete within CP-09 at the 95th percentile, excluding time spent on the gateway's own pages. | M | P | Test |
| NFR-03 | The system shall sustain CP-10 sustained requests per second and a burst of at least three times CP-10 for 60 seconds without error rates above 1% or violation of NFR-06. | M | P | Test |
| NFR-04 | The system shall achieve CP-11 availability measured monthly, excluding announced maintenance inside the window in CP-11. | M | P | Analysis |
| NFR-05 | The system shall meet CP-12 for recovery point and recovery time, demonstrated by a restore exercise before launch. | M | P | Test |
| NFR-06 | Under a concurrency test of at least 100 simultaneous attempts on one inventory unit, exactly one booking shall be confirmed and no inventory unit shall ever be held or sold twice for the same journey. | M | B | Test |
| NFR-07 | The system shall scale to meet NFR-03 without manual reconfiguration during a peak event. | M | B | Test |
| NFR-08 | All traffic shall use TLS; credentials shall be stored only as salted, slow hashes; personal data shall be encrypted at rest. | M | B | Inspection |
| NFR-09 | Every function shall enforce authorisation server-side, independent of what the interface displays. | M | B | Test |
| NFR-10 | The system shall not store cardholder data, and its payment integration shall keep the merchant within the scope declared by the gateway agreement (DQ-12). | M | B | Inspection |
| NFR-11 | Personal data shall be collected only where a requirement needs it, retained for CP-13 and CP-14, then deleted or irreversibly anonymised. | M | P | Test |
| NFR-12 | Audit records shall be append-only and shall not be editable or deletable through the application, including by the Admin role. | M | B | Inspection |
| NFR-13 | The system shall emit logs, metrics, and traces sufficient to diagnose a failed payment end-to-end, and shall alert on payment verification failures, reconciliation mismatches, and email failure spikes. | M | B | Inspection |
| NFR-14 | Idempotency guarantees shall survive process restarts and deployments; an in-memory-only guarantee is insufficient. | M | B | Test |
| NFR-15 | The passenger interface shall conform to WCAG 2.1 Level AA. | S | B | Test |
| NFR-16 | All passenger-facing text shall be available in each language in CP-16, with no untranslated strings in the booking path. | S | P | Test |
| NFR-17 | The passenger interface shall be usable on a 360-pixel-wide viewport and shall keep the initial booking-path page under a stated transfer budget on a slow 3G profile. | S | B | Test |
| NFR-18 | The passenger interface shall function on the current and previous major versions of Chrome, Firefox, Safari, and Edge. | S | B | Test |
| NFR-19 | Transactional email shall maintain a hard-bounce rate below 2% and a complaint rate below 0.1% over any 7-day period. | S | B | Analysis |
| NFR-20 | The system shall degrade gracefully during gateway or email-provider outage: search and ticket retrieval shall remain available, and bookings shall fail closed with a clear message rather than confirming without verified payment. | M | B | Test |
| NFR-21 | All timestamps shall be stored in UTC with the service's local travel date recorded separately, so that overnight services are unambiguous. | M | B | Test |
| NFR-22 | Public endpoints shall be rate-limited, and repeated automated booking attempts from one source shall be throttled without blocking legitimate users. | S | B | Test |
| NFR-23 | No personal data shall appear in application logs, error messages, or analytics beyond an internal record identifier. | M | B | Inspection |
| NFR-24 | Every requirement marked B shall have at least one automated or scripted verification in the regression suite before launch. | S | B | Inspection |
| NFR-25 | Backup and restore shall be performed and verified at least monthly, with the result recorded. | M | B | Inspection |
| NFR-26 | The system shall record the version of fare data and configuration in force at the moment each booking was created, so that historical bookings remain explainable after a change. | M | B | Test |

---

## 4. User roles and permissions

The role model is **fixed**: the system has exactly three role holders — **Admin**,
**Passenger**, and **Operator**. No additional role shall be created. Two things that look
like roles are deliberately excluded:

- **Unauthenticated access** is an access state, not a role. Public search does not require
  a role assignment.
- **SSLCommerz and the email provider** are external systems, not role holders. They are
  authenticated as integrations and are never trusted without verification.

**Naming:** in this document, **Operator** (capitalised, and written as "the Operator role"
wherever ambiguity is possible) is the system role. A train operating organisation is always
written as **railway operator**.

Which back-office *functions* are in scope still depends on DQ-23, and whether guest booking
is allowed still depends on DQ-16. The role set itself does not change either way.

### 4.1 Roles

| Role | Description | Absorbs | Status |
|---|---|---|---|
| **Passenger** | The buyer. Books, pays, cancels, and retrieves their own tickets. If DQ-16 permits guest booking, an unauthenticated buyer acts within this role's permissions for one booking. | Passenger self-service | B |
| **Operator** | Day-to-day running of live bookings: lookup, ticket re-send, delivery visibility, controlled repair, reconciliation viewing, operational reports. No fare, configuration, or user administration. | Former support/helpdesk and reconciliation-viewing functions | B |
| **Admin** | Full administrative authority: users and role assignment, system configuration and policy parameters, schedules, fares, quotas, refunds, reports, and audit access. | Former system-administration, finance, and operations-administration functions | B |

### 4.2 Permission matrix

Legend: **Y** allowed, **N** denied, **C** conditional on another requirement or decision.
The "Public" column is **not a role** — it is the permission set available before any role is
assigned.

| Capability | Public (no role) | Passenger | Operator | Admin |
|---|---|---|---|---|
| Search services | Y | Y | Y | Y |
| Create booking | C (FR-08) | Y | N | N |
| Pay for own booking | C (FR-08) | Y | N | N |
| View own bookings and tickets | C (FR-08) | Y | N | N |
| Cancel own booking | C (FR-08) | Y | N | N |
| View any booking | N | N | Y | Y |
| Re-send ticket | N | Y (own only) | Y | Y |
| Perform controlled repair | N | N | Y (FR-73) | Y |
| Issue or approve refund | N | N | N | Y |
| Manage fares | N | N | N | C (FR-63) |
| Manage schedules | N | N | N | C (FR-62) |
| Manage quotas | N | N | N | C (FR-64) |
| View reconciliation | N | N | Y | Y |
| Export reports | N | N | Y | Y |
| Manage users and roles | N | N | N | Y |
| Change policy parameters | N | N | N | Y (FR-70) |
| View audit trail | N | N | Y | Y |
| Edit or delete audit records | N | N | N | N |

### 4.3 Access rules

| ID | Rule | Pri | Status |
|---|---|---|---|
| FR-75 | A user shall access only their own bookings; any cross-account access shall be denied server-side and recorded as a security event. | M | B |
| FR-76 | Role assignment shall be performed only by a user holding the Admin role, shall be limited to Passenger, Operator, or Admin, and shall be audited. | M | B |
| FR-77 | Where DQ-13 requires refund approval, the system shall enforce that the approving user differs from the user who requested the refund, independent of role. | S | P |
| FR-78 | Sessions shall expire after a configured idle period and on explicit sign-out, and Admin sessions shall expire sooner than Passenger sessions. | M | B |
| FR-79 | The system shall define exactly three roles — Admin, Passenger, and Operator — and shall reject any attempt to create, store, or assign a fourth role. | M | B |

---

## 5. MVP features

### 5.1 Constraint on this section

An MVP cannot be finalised while DQ-01, DQ-02, DQ-06, DQ-07, DQ-08, DQ-16, and DQ-23 are
open: each can remove or reshape a feature listed below. The table therefore defines the
**candidate MVP** — the smallest set that is coherent and demonstrably correct — and marks
what each feature depends on.

### 5.2 Candidate MVP

| # | Feature | Requirements | Depends on | Included |
|---|---|---|---|---|
| 1 | One-way journey search with authoritative availability | FR-01, FR-03, FR-04, FR-05 | DQ-02 | Yes |
| 2 | Journey detail and fare display | FR-07 | DQ-28 | Yes |
| 3 | Passenger detail capture and validation | FR-13 | — | Yes |
| 4 | Booking draft with server-computed total | FR-16, FR-17 | — | Yes |
| 5 | Exclusive hold with automatic expiry | FR-19, FR-20 | DQ-02, DQ-03 | Yes |
| 6 | Booking state model and unique reference | FR-21, FR-22 | — | Yes |
| 7 | SSLCommerz checkout and server-to-server verification | FR-27, FR-28, FR-29, FR-30 (instrument coverage per FR-39) | DQ-11, DQ-12 | Yes |
| 8 | Idempotent notification handling | FR-31, FR-32 | — | Yes |
| 9 | Payment failure and retry path | FR-33 | DQ-06 | Yes |
| 10 | Duplicate-capture protection | FR-35, FR-36 | DQ-13 | Yes |
| 11 | Payment reconciliation of stuck bookings | FR-38 | — | Yes |
| 12 | Ticket issuance with verification code | FR-40, FR-42, FR-43 | DQ-07 | Yes |
| 13 | Ticket retrieval without staff help | FR-44 | DQ-16, DQ-22 | Yes |
| 14 | Confirmation email with ticket | FR-54, FR-56, FR-57 | DQ-20, DQ-21 | Yes |
| 15 | Bounce and complaint suppression | FR-58 | — | Yes |
| 16 | Audit trail | FR-68 | — | Yes |
| 17 | Operator lookup and ticket re-send | FR-71, FR-72, FR-74 | — | Yes |
| 18 | Reconciliation report | FR-67 | DQ-14 | Yes |
| 19 | Configurable policy parameters | FR-70 | DQ-06, DQ-08 | Yes |
| 20 | Cancellation and refund | FR-46…FR-53 | DQ-08, DQ-13 | Only if policy decided |
| 21 | Back-office schedule and fare management | FR-62, FR-63 | DQ-23 | Only if in scope |
| 22 | Assigned seats and quotas | FR-18, FR-64 | DQ-10 | Only if required |

### 5.3 MVP entry criteria

1. DQ-01, DQ-02, DQ-06, DQ-07, DQ-16, and DQ-23 answered.
2. An SSLCommerz sandbox account is available and verified working (DQ-12).
3. An authoritative inventory source is available for test services (DQ-02).
4. Refund policy is written down, even if refunds are deferred (DQ-08).
5. A named owner for the Operator role exists for launch (DQ-27).

### 5.4 MVP exit criteria

1. All **M** and **B** requirements in §2 and §3 verified.
2. NFR-06 concurrency test passed.
3. AC-01 through AC-14 in §8 passed.
4. A restore exercise completed against NFR-05.
5. One end-to-end booking completed against the gateway sandbox and reconciled.

### 5.5 Explicitly deferred from MVP

Return and multi-leg journeys, waitlists, seat-map selection, SMS or WhatsApp delivery,
native apps, agent or partner portals, dynamic pricing, loyalty, support for multiple railway
operators,
and automated chargeback evidence.

---

## 6. Future enhancements

| ID | Enhancement | Why deferred | Prerequisite |
|---|---|---|---|
| FE-01 | Return and multi-leg itineraries | Adds pricing and inventory complexity | DQ-05 |
| FE-02 | Waitlist and automatic reallocation | Needs a fairness policy | DQ-09 |
| FE-03 | Interactive seat-map selection | Needs assigned seating | DQ-10 |
| FE-04 | SMS, WhatsApp, or in-app delivery | Adds a provider and cost | DQ-20 |
| FE-05 | Native mobile applications | Web is sufficient initially | DQ-05 |
| FE-06 | Agent or partner booking portal with settlement | Adds a second commercial model | DQ-01 |
| FE-07 | Multiple railway operators, multi-currency support | Out of initial market | DQ-01 |
| FE-08 | Dynamic or demand-based pricing | Requires regulatory clarity | DQ-29 |
| FE-09 | Loyalty and promotions | Not needed for correctness | DQ-28 |
| FE-10 | Offline or counter-assisted station mode | Web-first launch | DQ-05 |
| FE-11 | Automated chargeback evidence package | Needs dispute history first | DQ-14 |
| FE-12 | Real-time occupancy analytics dashboard | Reporting covers launch needs | DQ-24 |
| FE-13 | Public partner API for availability and booking | Requires stable contracts | DQ-01 |
| FE-14 | Accessibility beyond WCAG AA and assisted-booking channel | Post-launch improvement | DQ-05 |

---

## 7. System constraints and assumptions

### 7.1 Constraints carried from discovery

| ID | Constraint | Effect on requirements |
|---|---|---|
| C1 | An email provider must be integrated. | FR-54…FR-60, NFR-19 |
| C2 | SSLCommerz must be the payment gateway. | FR-27…FR-39, NFR-10 |
| C3 | Payment is an external redirect/hosted interaction. | FR-29, FR-31, FR-33, NFR-20 |
| C4 | The gateway is authoritative on whether money moved. | FR-30, FR-36 |
| C5 | Merchant onboarding, KYC, and settlement are external. | DQ-12, DQ-14, MVP entry criteria |
| C6 | The system must handle outcomes it did not cause. | FR-31…FR-36, FR-38 |

### 7.2 Assumptions

Each assumption is a requirement-level dependency. If an assumption fails, the listed
requirements must be revisited.

| ID | Assumption | Requirements at risk |
|---|---|---|
| A1 | An authoritative inventory source exists and can be decremented safely. | FR-04, FR-19, FR-20, NFR-06 |
| A2 | Payment is taken before a ticket is confirmed. | FR-19, FR-33, FR-40 |
| A3 | Sales are domestic and in one currency. | FR-27, FR-36 |
| A4 | Fares are configured, not computed dynamically. | FR-17, FR-63, NFR-26 |
| A5 | Email is an acceptable ticket delivery channel. | FR-54, FR-44 |
| A6 | Passengers have intermittent but usable connectivity. | NFR-17, FR-44 |
| A7 | Boarding validation can rely on a passenger-presented artefact or reference. | FR-41, FR-43 |
| A8 | One booking has many passengers but one payment. | FR-16, FR-24, FR-49 |
| A9 | Refunds are initiated by the system, not only in the gateway dashboard. | FR-48, FR-51, FR-52 |
| A10 | The business accepts prepaid online sales liability. | FR-27, §5 MVP |
| A11 | Traffic is bursty but bounded. | NFR-03, NFR-07 |
| A12 | Email is transactional only. | FR-59, NFR-19 |

### 7.3 Requirements deliberately not specified

The following are **not omissions**. They are excluded because specifying them would require
inventing a business policy:

1. Any refund percentage, cancellation fee, or eligibility window (CP-05, CP-06).
2. Hold duration and payment timeout values (CP-01, CP-02).
3. Passenger and purchase limits (CP-03, CP-04).
4. Whether guest booking, registration, or both are offered (DQ-16).
5. Whether identity documents are mandatory (DQ-17).
6. Whether seats are assigned, and how quotas are split (DQ-10).
7. Whether overbooking or waitlists exist (DQ-09).
8. The exact ticket format and boarding procedure (DQ-07).
9. Which payment instruments must be offered (DQ-11).
10. Any service fee, who pays it, and how it is disclosed (DQ-28).
11. Retention periods and legal bases (CP-13, CP-14, DQ-29).
12. Performance and availability targets (CP-08…CP-12).

### 7.4 Technical constraints stated without choosing technology

1. The system must be operable by a small team; no requirement here presumes a platform team.
2. The system must survive a gateway or email outage without data loss (NFR-20).
3. Correctness of inventory and payment records takes precedence over latency.
4. Every externally triggered action must be replay-safe (FR-31, NFR-14).
5. Time must be represented unambiguously for overnight services (NFR-21).

---

## 8. Acceptance criteria

Format: **Given** a precondition, **When** an action occurs, **Then** an observable result
follows. Values shown as `<CP-nn>` are taken from configuration and are not fixed here.

### AC-01 — Search returns authoritative availability (FR-01, FR-03, FR-04)

**Given** a service with two available seats in the selected class,
**When** a visitor searches that origin, destination, and date,
**Then** the service appears with class availability of two, and the count matches the
inventory source at query time within `<CP-07>`.

### AC-02 — Sold-out services remain visible (FR-05)

**Given** a service with zero availability in every class,
**When** a visitor searches that route and date,
**Then** the service is returned and marked unavailable, and no booking action is offered.

### AC-03 — Server-computed fare cannot be tampered with (FR-17, FR-36)

**Given** a booking for a service and class,
**When** a client submits a total different from the server-computed total,
**Then** the system ignores the submitted total, charges the server-computed total, and
rejects any gateway response whose amount differs from it.

### AC-04 — Only one of two concurrent claimants wins (FR-19, NFR-06)

**Given** one remaining inventory unit and two simultaneous booking attempts,
**When** both reach the payment step,
**Then** exactly one receives a hold, the other receives an "unavailable" response, and the
inventory source shows exactly one hold.

### AC-05 — Holds expire without intervention (FR-20)

**Given** a hold created at time T,
**When** `<CP-01>` elapses without a verified payment,
**Then** the hold is released automatically, the inventory unit becomes available again,
and the booking is in Expired state.

### AC-06 — Browser return alone does not confirm a booking (FR-29, FR-30)

**Given** a passenger returning to the site with a success-looking redirect,
**When** server-to-server validation with SSLCommerz has not yet succeeded,
**Then** the booking remains Payment Pending, no ticket is issued, and the page states that
confirmation is in progress.

### AC-07 — Duplicate notifications do not duplicate tickets (FR-31)

**Given** a booking already Confirmed with a ticket issued,
**When** the gateway delivers the same success notification three more times,
**Then** no additional ticket, refund, or state change occurs, and three receipt events are
recorded without altering the booking.

### AC-08 — Verified success beats a later failure notice (FR-32)

**Given** a verified successful capture,
**When** a failure notification for the same transaction arrives afterwards,
**Then** the booking remains Confirmed, both events are retained with timestamps, and an
alert is raised for investigation.

### AC-09 — Payment failure releases inventory and allows retry (FR-33)

**Given** a held booking,
**When** the passenger cancels at the gateway or the attempt exceeds `<CP-02>`,
**Then** the booking moves to Failed, the hold is released, and retrying payment reuses the
captured passenger details without re-entry.

### AC-10 — Duplicate capture yields one ticket and one refund (FR-35)

**Given** a Confirmed booking with one verified capture,
**When** a second capture for the same booking is verified,
**Then** exactly one ticket exists, the surplus is refunded under DQ-13, and the refund is
linked to the surplus capture reference.

### AC-11 — Ticket is issued only after verification (FR-40, FR-42)

**Given** a verified payment,
**When** the booking reaches Confirmed,
**Then** one ticket per passenger is issued containing every field in FR-42, and its
verification code resolves to that booking and passenger.

### AC-12 — Ticket is retrievable when email fails (FR-44, FR-56, FR-58)

**Given** a Confirmed booking whose confirmation email hard-bounced,
**When** the passenger supplies the booking reference and purchase contact detail,
**Then** the ticket is displayed and downloadable, and the failed email is visible to the Operator role.

### AC-13 — Email failure does not fail the booking (FR-56, FR-57)

**Given** the email provider is unavailable,
**When** a verified payment confirms a booking,
**Then** the booking is Confirmed, the ticket is retrievable, the send is queued and retried
per `<CP-15>`, and the failure is visible to the Operator role.

### AC-14 — Reconciliation finds and resolves stuck bookings (FR-38, FR-67)

**Given** a booking in Payment Pending beyond `<CP-02>`,
**When** the reconciliation process runs,
**Then** it queries the gateway, applies the verified outcome, and reports the booking as
matched or lists it as an exception with a reason.

### AC-15 — Cancellation shows the rule before committing (FR-46, FR-47)

**Given** an eligible Confirmed booking,
**When** the passenger requests cancellation,
**Then** the applicable rule from `<CP-05>` and the computed refund from `<CP-06>` are shown
before confirmation, and no refund exceeds the captured amount.

### AC-16 — Refunds are bounded and append-only (FR-52)

**Given** a booking with captured amount X and refunds totalling X,
**When** any further refund is attempted,
**Then** it is rejected, and no existing refund record is modified or removed.

### AC-17 — Unauthorised access is denied server-side (FR-75, NFR-09)

**Given** a signed-in passenger,
**When** they request another passenger's booking by reference, directly against the service,
**Then** the request is denied regardless of interface state, and the attempt is recorded.

### AC-18 — Audit trail is complete and immutable (FR-68, NFR-12)

**Given** any booking, payment, refund, fare, or configuration change,
**When** an auditor queries the trail,
**Then** actor, timestamp, previous value, and new value are present, and no application
role can edit or delete the entry.

### AC-19 — Gateway outage fails closed (NFR-20)

**Given** SSLCommerz is unreachable,
**When** a passenger attempts payment,
**Then** no booking is Confirmed, no ticket is issued, the passenger sees a clear retry
message, and search and ticket retrieval remain available.

### AC-20 — Overnight services are unambiguous (NFR-21)

**Given** a service departing before midnight and arriving after it,
**When** the booking and ticket are displayed,
**Then** the travel date, departure date-time, and arrival date-time are each shown with an
explicit date, and the stored timestamps are UTC.

### AC-21 — Configuration changes take effect without deployment (FR-70)

**Given** an authorised administrator changes a parameter in §0.5,
**When** the change is saved with an effective date,
**Then** new bookings use the new value from that date, existing bookings retain the value
in force when they were created, and the change is audited.

### AC-22 — Controlled repair is attributable (FR-73)

**Given** a booking stuck in Payment Pending,
**When** a user holding the Operator role applies a controlled repair,
**Then** a reason is mandatory, the action is attributed to that user, and the booking's
state history shows the repair separately from system-driven transitions.

---

## 9. Requirements traceability

### 9.1 Requirements to objectives

| Objective | Requirements |
|---|---|
| OBJ-01 Remote booking | FR-01…FR-07, FR-16…FR-26, FR-27…FR-39, FR-40…FR-45 |
| OBJ-02 Inventory integrity | FR-19, FR-20, FR-22, NFR-06 |
| OBJ-03 Payment trust | FR-29…FR-36, FR-38, NFR-14 |
| OBJ-04 Recoverable ticket | FR-44, FR-45, FR-58, AC-12 |
| OBJ-05 Financial traceability | FR-37, FR-52, FR-67, FR-68, NFR-12 |
| OBJ-06 Channel shift | FR-01…FR-45, NFR-01…NFR-04 |
| OBJ-07 Occupancy | FR-66, FR-67 |
| OBJ-08 Abuse reduction | FR-25, NFR-22 |

### 9.2 Blocked requirements to decisions

| Decision | Blocked requirements |
|---|---|
| DQ-01 | Entire scope; §5 |
| DQ-02 | FR-04, FR-19, FR-25 |
| DQ-03 | FR-18, FR-19 |
| DQ-05 | FR-02, §5 |
| DQ-06 | FR-19, FR-33, CP-01, CP-02 |
| DQ-07 | FR-41, FR-42 |
| DQ-08 | FR-46…FR-50, CP-05, CP-06 |
| DQ-10 | FR-18, FR-64 |
| DQ-11 | FR-39 |
| DQ-13 | FR-35, FR-48, FR-65, FR-77 |
| DQ-15 | FR-34 |
| DQ-16 | FR-08, FR-09, FR-15, FR-44 |
| DQ-17 | FR-14 |
| DQ-18 | FR-25, NFR-22 |
| DQ-19 | FR-59, NFR-16 |
| DQ-20 | FR-55, FR-59 |
| DQ-22 | FR-44, FR-58 |
| DQ-23 | FR-62, FR-63, FR-64 |
| DQ-24 | NFR-01…NFR-03, CP-08…CP-10 |
| DQ-25 | NFR-04, NFR-05, CP-11, CP-12 |
| DQ-26 | NFR-11, CP-13, CP-14 |

### 9.3 Coverage check

| Category | Count |
|---|---|
| Functional requirements (FR) | 79 |
| Non-functional requirements (NFR) | 26 |
| Configuration parameters (CP) | 18 |
| Acceptance criteria (AC) | 22 |
| Role holders | 3 |
| Requirements blocked on decisions (X) | 18 |
| Requirements deliberately unspecified | 12 policy areas |

---

## 10. Open questions carried forward

This SRS does not resolve them. The requirements marked **X** above cannot be built or tested
until each is answered.

**Blocking design and MVP definition:** DQ-01 (operating model), DQ-02 (inventory source),
DQ-06 (prepaid model), DQ-07 (ticket format and boarding), DQ-08 (refund policy),
DQ-16 (guest vs registered), DQ-23 (admin scope).

**Needed before payment integration:** DQ-11 (instruments), DQ-12 (merchant account and
sandbox), DQ-13 (refund execution), DQ-15 (late payment rule).

**Needed before launch:** DQ-14 (settlement and reconciliation data), DQ-18 (anti-scalping),
DQ-19 (languages), DQ-20 and DQ-21 (email content and provider), DQ-24 and DQ-25 (volume,
availability, recovery), DQ-26 (retention), DQ-27 (support ownership), DQ-29 (legal review),
DQ-30 (launch date).

---

## 11. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial SRS derived from `01-project-discovery.md`; 78 FR, 26 NFR, 22 AC; all open policies parameterised rather than assumed | Architecture |
| 0.2 | 2026-11-29 | Role model fixed to exactly three role holders — Admin, Passenger, Operations — per business decision. Removed Visitor, Guest booker, Support Agent, Finance Officer, Operations Administrator, System Administrator, and Auditor as separate roles; remapped all role-bound requirements; added FR-79; FR-77 changed from blocked to parameterised | Architecture |
| 0.3 | 2026-11-29 | Third role renamed from Operations to **Operator** at the business owner's direction. All role references, the permission matrix, acceptance criteria, and MVP entries updated. Railway entity disambiguated as "railway operator" throughout | Architecture |

**Approval required from:** business owner (scope, policies), finance (refunds and
reconciliation), operations (support model), and legal (retention and compliance) before
version 1.0.
