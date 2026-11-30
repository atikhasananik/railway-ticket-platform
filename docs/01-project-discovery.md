# 01 — Project Discovery

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — discovery only
**Date:** 2026-11-29
**Revision:** 1.2 — role model confirmed as three role holders (Admin, Passenger, Operator)
**Author role:** Software Architect (discovery phase)
**Repository state:** Greenfield. No source code, no commits, no prior architecture decisions or ADRs exist to reconcile with.

---

## 0. Purpose and method

This document captures what is **actually known** about the project before any technical
decisions are made. Its job is to separate fact from assumption, and to surface the
questions that only the business owner can answer.

Every statement below carries one of three confidence labels:

| Label | Meaning |
|---|---|
| **Confirmed** | Stated explicitly in the project brief. Safe to build on. |
| **Hypothesis** | A reasonable inference from the problem class. Must be validated before it drives design. |
| **Unknown** | No information. Must not be guessed or silently defaulted. |

**What this document is not:** it is not a requirements specification, not a data model,
not a technology selection, and not an implementation plan. No architectural decisions are
made here. Where a decision is unavoidable later, it is recorded as a *deferred decision*
with the information needed to make it.

**Source material available at time of writing:** the project brief only —
"Railway Ticket Booking System", with email and **SSLCommerz** named as external
integrations. Nothing else has been supplied.

> Consequence: the scope of this document is deliberately conservative. Where a normal
> booking system would have requirements, this document records a *question* instead.

---

## 1. The problem this software solves

### 1.1 What is confirmed

- **Confirmed:** The product is a railway ticket booking system.
- **Confirmed:** It sends email as part of its operation (nature of the emails not yet specified).
- **Confirmed:** It accepts online payment through SSLCommerz.

### 1.2 The general problem class (hypothesis)

A railway ticket booking system exists to replace or supplement physical, counter-based
ticket purchasing with a remote, self-service channel. In that problem class, the
recurring pain points are:

1. **Physical queueing and travel to a station** just to buy a ticket.
2. **Uncertainty about availability** — passengers cannot see real seat availability before travelling.
3. **Inventory contention** — the same seat is sold through multiple channels (counter, online, agents) and must never be double-sold.
4. **Payment friction** — cash-only counters, no card or mobile wallet acceptance.
5. **Manual record keeping** — paper manifests, weak auditability, slow refunds.
6. **Scalping and unfair access** — automated bulk buying that starves genuine passengers during peak demand.

These are **hypotheses about the domain**, not confirmed requirements. Which of them
actually apply depends entirely on the operating model in §2, which is currently unknown.

### 1.3 The critical unresolved framing question

"Railway ticket booking system" describes at least four very different products:

| Model | What it means | Consequence for the project |
|---|---|---|
| **A. Operator-owned channel** | Built for/by the railway operator itself, as its own sales channel | Inventory is *owned*. Full control of seat allocation, fares, and refund policy. |
| **B. Authorised third-party / OTA** | An independent business resells tickets under an agreement with the operator | Inventory is *sourced* through an operator API or allocation block. Access, quotas, and settlement terms are contractual. |
| **C. Private / tourist / heritage railway** | A single small operator with its own trains and its own inventory | Much smaller scale; simpler inventory, but still real money and real passengers. |
| **D. Demonstration / portfolio / academic** | A system built to show capability, not to sell real tickets | Real payment and email integration may be simulated or sandbox-only. Non-functional requirements are far lighter. |

**Unknown — blocking:** which of A–D this is. Almost every later question in this document
resolves differently depending on the answer. This is question **Q1** in §12.

---

## 2. Target users and stakeholders

The brief names no users. The role model has since been confirmed as **three role holders** —
Admin, Passenger, and Operator (§2.2). The groups below are **user segments and stakeholder
interests**, not additional roles, and remain hypotheses until validated.

### 2.1 Primary users (people who buy)

| Candidate group | Why they might matter | Status |
|---|---|---|
| Individual passengers booking for themselves | Core transactional user | Hypothesis |
| Family / group bookers (one payer, several passengers) | Drives multi-passenger booking and seat-adjacency needs | Hypothesis |
| Passengers booking on behalf of others | Drives "traveller ≠ account holder" identity rules | Hypothesis |
| Mobile-first, low-bandwidth users | Dominant access pattern in many rail markets; affects UX and payload size | Hypothesis |
| Users requiring Bangla (or other local language) | Language and localisation requirement | Hypothesis |
| Users with accessibility needs | Legal and ethical requirement in most markets | Hypothesis |
| Elderly / low digital-literacy users | May need assisted booking or a simpler flow | Hypothesis |

All of the above are segments of the single **Passenger** role. None of them requires a
separate role or a different permission set.

### 2.2 Operational users (people who run it)

**Confirmed (business decision, 2026-11-29):** the system has exactly **three role holders** —
**Admin**, **Passenger**, and **Operator**. No fourth role is created. The table shows which
functions each role absorbs; *which* of those functions are in scope for v1 is still Q23.

| Role | Absorbs | Functions | Status |
|---|---|---|---|
| **Passenger** | All buyer types | Search, book, pay, cancel, retrieve own tickets | **Confirmed role** |
| **Operator** | Former support/helpdesk function | Booking lookup, ticket re-send, delivery status, controlled repair, reconciliation viewing, operational reports | **Confirmed role** |
| **Admin** | Former system administration, finance/reconciliation, and operations administration | Users and role assignment, system configuration and policy parameters, schedules, fares, quotas, refunds, reports, audit access | **Confirmed role**; function scope Q23 |

**Not role holders**

| Party | Why it is not a role |
|---|---|
| Unauthenticated visitor | An access state, not an identity. Public search needs no role; guest booking, if Q16 permits it, acts within Passenger permissions for one booking. |
| SSLCommerz | An external system, authenticated as an integration and never trusted without server-to-server verification. |
| Email provider | An external system that delivers messages and returns delivery events. |
| Station staff / conductors | Outside the system unless Q7 introduces a boarding-validation interface, in which case they act under the Operator role. |
| Compliance / audit | Served by read-only access within the Admin role. A legally mandated independent auditor would need a permission grant, not a new role — see Q29. |

**Consequences of the three-role limit**

1. **Finance and operations administration collapse into Admin.** Refund issue, approval,
   reconciliation, fares, and configuration are all Admin authority unless a per-user
   permission grant is introduced.
2. **Separation of duties cannot be role-based.** If Q13 requires refund approval by a second
   person, it must be enforced between two individual Admin users, not between two roles.
3. **Support cannot be least-privilege by role alone.** The Operator role has broad read access
   to bookings by design; finer restriction would require per-user grants.

**Naming:** **Operator** is the system role. A train operating organisation is written as
**railway operator** throughout this document; the two are unrelated.

### 2.3 Commercial and institutional stakeholders

| Candidate group | Interest | Status |
|---|---|---|
| Railway operator | Inventory ownership, revenue share, service quality | Unknown — depends on model A–C |
| Payment provider (SSLCommerz) | Merchant onboarding, KYC, settlement, dispute handling | Confirmed as an external party |
| Email provider | Deliverability, sending reputation, compliance | Confirmed as an external party |
| Regulator / transport authority | Licensing, fare regulation, consumer protection | Unknown |
| Investors / sponsors | Cost per booking, growth, margin | Unknown |
| Data protection authority | Lawful handling of passenger identity data | Unknown |

Neither the payment provider nor the email provider is a role holder; both are external
systems with no interactive access to the application.

**Unknown:** which back-office functions are in scope for v1 — the three roles exist, but
whether schedules, fares, and quotas are managed here or elsewhere is still Q23. It is also
unknown whether an independent audit function is legally required (Q29).

---

## 3. Goals and expected outcomes

### 3.1 Status of goals

**No goals were stated in the brief.** The items below are *candidate* goals derived from
the problem class. They exist to be prioritised and rewritten by the business owner — not
to be adopted by default. The system should not be designed against a goal nobody agreed to.

### 3.2 Candidate business goals

| # | Candidate goal | How it would be measured | Status |
|---|---|---|---|
| G1 | Shift ticket sales from physical counters to online | % of tickets sold online; counter queue time | Hypothesis |
| G2 | Increase revenue per departure through better occupancy | Load factor per train/service | Hypothesis |
| G3 | Reduce ticket scalping and unfair bulk purchasing | Share of tickets bought by top-N accounts; repeat-buy velocity | Hypothesis |
| G4 | Reduce manual reconciliation and cash handling cost | Hours spent on reconciliation; cash discrepancy rate | Hypothesis |
| G5 | Improve passenger experience and trust | Booking completion rate; support contacts per 1,000 bookings | Hypothesis |
| G6 | Provide auditable, traceable financial records | % of bookings with a clean payment-to-booking trail | Hypothesis |
| G7 | Demonstrate technical capability (if model D) | Feature completeness against a rubric | Hypothesis |

### 3.3 Candidate user outcomes

- A passenger can find a train, see real availability, pay, and receive a usable ticket without visiting a station. *(Hypothesis)*
- A passenger knows within seconds whether their payment succeeded. *(Hypothesis)*
- A passenger can cancel or change a booking and understand exactly what they get back. *(Hypothesis — refund policy unknown)*
- A passenger can prove their booking at boarding with something that cannot be trivially forged. *(Hypothesis)*

### 3.4 Candidate operational outcomes

- Support can resolve "I paid but got no ticket" without engineering involvement. *(Hypothesis)*
- Finance can reconcile a day's gateway settlement against bookings. *(Hypothesis)*
- Failed payments never consume inventory permanently. *(Hypothesis — this is a hard invariant, see §9)*

### 3.5 Explicit non-goals (proposed, to be confirmed)

Nothing has been declared out of scope. The following are proposed exclusions so the
project has a boundary; each is a question in §12:

- Freight or parcel booking.
- On-board retail / catering.
- Loyalty or rewards programme.
- Native mobile apps (if a responsive web app is acceptable).
- Real-time train running / delay tracking.
- Integration with national identity databases.

---

## 4. Assumptions, constraints, and unknown requirements

### 4.1 Assumptions

Each assumption is stated with the impact if it turns out to be false. An assumption that
survives review becomes a requirement; one that fails becomes a redesign.

| ID | Assumption | If wrong |
|---|---|---|
| A1 | There is a definable, authoritative source of seat inventory that this system can read and decrement. | The entire booking core is unsound; the product cannot guarantee no double-selling. |
| A2 | Payment is taken **before** a ticket is confirmed (prepaid model). | Postpaid/reserve-and-pay-later changes the inventory-hold and dunning design substantially. |
| A3 | Currency is BDT and all sales are domestic. | Multi-currency, FX, and cross-border tax handling enter scope. |
| A4 | Fares are set outside this system (by the operator or an admin), not computed by dynamic pricing. | A pricing engine and its audit requirements enter scope. |
| A5 | Passengers have a reachable email address and it is an acceptable delivery channel for the ticket. | Need SMS/WhatsApp/app-based delivery, or physical collection. |
| A6 | The system is internet-hosted and passengers have intermittent but usable connectivity. | Offline-first or counter-assisted modes enter scope. |
| A7 | Ticket validation at boarding can rely on something the passenger shows (e.g. QR/PDF) or a PNR lookup. | Need integration with station gates/scanners or conductor devices. |
| A8 | One booking may contain multiple passengers, but one payment. | Per-passenger payment and partial fulfilment enter scope. |
| A9 | Refunds are permitted and are initiated by the system, not only by the gateway dashboard. | Refund automation is out of scope; manual process must be designed instead. |
| A10 | The operator (or business owner) accepts the liability model implied by prepaid online sales. | Contractual and financial exposure changes; may block launch. |
| A11 | Traffic is bursty but bounded — extreme peaks around holidays and advance-booking open times. | Capacity planning and queueing strategy change materially. |
| A12 | Email is transactional only (no marketing), so consent and unsubscribe rules are lighter. | Marketing consent, preference centre, and unsubscribe compliance enter scope. |

### 4.2 Constraints

**Confirmed by the brief**

| ID | Constraint |
|---|---|
| C1 | An **email provider** must be integrated for outbound email. |
| C2 | **SSLCommerz** must be the payment gateway. |

**Structural constraints that follow from C2**

| ID | Constraint | Note |
|---|---|---|
| C3 | Payment is an **external, redirect-based or hosted** interaction, not an in-process call. | The user leaves the system and returns; state must survive that gap. To be confirmed against SSLCommerz's current integration options. |
| C4 | The gateway is the authority on whether money moved; the system must verify, not assume. | Callback/browser return is not proof of payment. |
| C5 | Merchant onboarding, KYC, and settlement terms are set by SSLCommerz, not by this project. | These are commercial prerequisites, not code. |
| C6 | The system must handle payment outcomes it did not cause: abandoned, failed, duplicated, delayed, and reversed. | Failure paths are first-class, not edge cases. |

**Constraints likely to apply but unconfirmed**

| ID | Possible constraint | Status |
|---|---|---|
| C7 | Operating jurisdiction is Bangladesh (implied by SSLCommerz). | Hypothesis — confirm |
| C8 | Consumer protection, e-commerce, and data protection obligations apply to passenger identity and payment data. | Unknown — needs legal input |
| C9 | Fare and refund rules may be regulated and not freely settable by the product. | Unknown |
| C10 | Ticket issuance may require authorisation from the railway operator. | Unknown — blocking if model B |

### 4.3 Unknown requirements

Grouped by area. Each is expanded into a question in §12.

**Inventory and ticketing**
- Seat/berth allocation rules, coach layout, and whether seats are assigned or general.
- Whether a seat can be sold in segments (same seat, different legs of one journey).
- Quotas: online vs counter vs concessionary, and whether this system may consume them.
- Overbooking: permitted or forbidden.
- Ticket types: single, return, multi-leg, group, child, concession.
- Ticket validity, transferability, and name-change rules.

**Booking lifecycle**
- Hold/reservation window before payment.
- Cancellation, modification, and no-show rules.
- Refund amount, timing, and who bears gateway fees.
- Partial cancellation within a multi-passenger booking.

**Identity and access**
- Whether passengers must register, or can book as guests.
- Whether identity documents (NID/passport) are required and verified.
- Per-user purchase limits and anti-bot policy.

**Payments**
- Accepted instruments (cards, mobile financial services, net banking, bank transfer).
- Refund mechanism and settlement cycle.
- Who absorbs chargebacks and failed-payment costs.

**Notifications**
- Which events trigger email (confirmation, cancellation, refund, reminder, failure).
- Whether SMS is also required.

**Back-office and support**
- Admin capabilities required: schedules, fares, quotas, refunds, reports, user management.
- Support tooling and service-level expectations.

**Non-functional**
- Expected bookings per day and peak concurrency.
- Availability target and acceptable downtime windows.
- Data retention period for bookings and personal data.
- Audit and reporting obligations.

---

## 5. External integration — Email provider

### 5.1 Role

Email is the confirmed outbound notification channel. Its exact role is **unknown**: it may
carry the ticket itself, a confirmation, a receipt, or all three.

### 5.2 What must be decided before design

| Area | Question | Status |
|---|---|---|
| Provider | Which provider? (Selection is not made in this document.) | Unknown |
| Message types | Confirmation, ticket delivery, receipt, cancellation, refund, failure, reminders? | Unknown |
| Ticket attachment | Is the ticket a PDF attachment, an inline QR, a link, or a PNR only? | Unknown — significant |
| Templates | Who authors them? Localisation (Bangla/English)? Branding? | Unknown |
| Sender identity | Which domain, and is it verified with the provider (SPF/DKIM/DMARC)? | Unknown |
| Deliverability | What happens when a passenger's email bounces or is mistyped? | Unknown — this is a real business risk |

### 5.3 Integration characteristics that must be accounted for

These are properties of *any* transactional email integration, not choices:

1. **Email is not guaranteed delivery.** A booking must not be considered "delivered" just because a send was accepted. There needs to be a recovery path (resend, download from account, PNR lookup at station).
2. **Sending is asynchronous and can fail transiently.** The booking must not fail because email failed. Ticket issuance and notification are separate concerns.
3. **Duplicate sends are possible** (retries, user impatience). A duplicate ticket email is confusing but tolerable; a duplicate *payment* is not. The two must be treated differently.
4. **Attachments carry personal data.** A PDF ticket typically contains name, journey, and possibly an identity reference. Retention and forwarding risk must be considered.
5. **Provider reputation is shared.** A burst of bounces or complaints during a holiday peak can degrade deliverability for everyone.
6. **Bounce and complaint feedback must be consumed**, not ignored, or the sending domain will be penalised.
7. **Email addresses are personal data** and part of the passenger record; they need the same protection as the rest of the PII.

### 5.4 Explicitly deferred

Provider selection, template technology, and whether email is the sole delivery channel are
**not decided here**. They depend on Q2, Q14, and Q15 in §12.

---

## 6. External integration — SSLCommerz

### 6.1 Role

SSLCommerz is the confirmed payment gateway. It is a Bangladesh-based provider offering a
hosted checkout with card and mobile financial service options. **The exact product set,
API version, and settlement terms must be verified against current SSLCommerz documentation
and the merchant agreement — they are not assumed here.**

### 6.2 The integration shape (what is structurally true)

Payment is a **multi-party, asynchronous, redirect-based flow**. Whatever the specific API,
the system must cope with this shape:

```
Passenger → Booking system: "I want these seats"
Booking system → Gateway: "Here is an order for amount X"
Passenger → Gateway: authenticates / selects instrument / completes payment
Gateway → Passenger: redirect back to booking system
Gateway → Booking system: out-of-band notification (server-to-server) of the true result
Booking system → Gateway: "confirm this transaction is real and settled" (verification)
Booking system: confirm ticket, release or consume the seat hold
```

Two facts follow, and they are not negotiable:

1. **The browser return is not proof of payment.** It can be forged, replayed, or never arrive. The authoritative signal is server-to-server verification.
2. **The system must be correct when the two signals disagree** — success page shown but no money, or money taken but no success page.

### 6.3 What must be decided before design

| Area | Question | Status |
|---|---|---|
| Instruments | Which payment methods must be supported (cards, bKash/Nagad and other MFS, net banking, bank transfer)? | Unknown |
| Checkout mode | Hosted page, embedded, or direct API? | Unknown |
| Sandbox | Is a sandbox/test merchant account available, and who owns it? | Unknown — needed early |
| Currency | BDT only? | Hypothesis |
| Amount authority | Does the gateway accept a client-supplied amount, or must the server set it? | Must be verified |
| Verification | Which server-to-server validation call is authoritative, and what does it return? | Must be verified |
| Notification | IPN/webhook availability, retry behaviour, and signature/IP validation method | Must be verified |
| Refunds | API-driven or dashboard-only? Partial refunds? Time limits? | Unknown — high impact |
| Settlement | Payout cycle, fees, and whether a settlement report/API exists for reconciliation | Unknown — high impact |
| Disputes | Chargeback process, evidence requirements, liability allocation | Unknown |
| Failure taxonomy | What distinct failure states exist (declined, cancelled by user, timeout, insufficient funds, 3DS abandoned)? | Must be verified |

### 6.4 Integration characteristics that must be accounted for

1. **Idempotency.** The same gateway notification can arrive more than once. Processing it twice must not issue two tickets or two refunds.
2. **Out-of-order arrival.** A "failed" notice can arrive after a "success" notice. The system needs a defined precedence rule.
3. **Lost callbacks.** The server-to-server notification may never arrive. There must be an active reconciliation path (poll/verify), not passive hope.
4. **The user may never return.** Closing the browser is not a failure signal.
5. **The user may pay twice** (double-click, retry, two tabs). This must be detectable and refundable.
6. **Seat holds must expire.** A hold created before redirect cannot live forever; expiry interacts with payment arriving late.
7. **Money and inventory must agree.** The hardest case is: payment succeeded, but the hold expired and the seat is gone. The business must decide the rule (refund automatically? re-accommodate? oversell?), and the system must be able to execute it.
8. **Amounts must be server-authoritative.** Never trust an amount echoed back from the client.
9. **Reconciliation is mandatory.** Daily gateway settlement must be matchable to bookings, or finance cannot close the books.
10. **PCI scope.** Using a hosted checkout keeps card data out of this system, which is a strong reason the merchant agreement's mode matters. This is an observation, not a decision.

### 6.5 Explicitly deferred

Checkout mode, instrument coverage, refund automation, and reconciliation tooling are
**not decided here**. They depend on Q6–Q11 in §12.

---

## 7. Major technical challenges

Ordered by how much they constrain the design, not by effort.

### T1. Inventory correctness under concurrency — the core problem

Seat inventory is a contended, finite resource with a hard invariant: **a seat must never be
sold twice for the same journey**. Under peak demand (advance booking opening, holiday
rushes) many users will contend for the same seat within the same second. Any design must
have an explicit, testable answer to:

- How a seat is claimed and how contention is resolved.
- Whether a temporary hold exists, and for how long.
- How holds are released when payment fails, is abandoned, or times out.

This is not a "later optimisation". It is the correctness core of the product.

### T2. Segment-based availability (if it applies)

*Illustrative only — not a confirmed requirement.* On a multi-stop route, a seat occupied
from A→C is free from C→D. Supporting this turns "is this seat free?" into "is this seat
free **for this leg**?", which is a materially harder availability and pricing problem.
Whether it applies is Q3.

### T3. Payment–inventory consistency across an external boundary

The seat hold and the payment live in different systems with no shared transaction. There is
no way to make "take money" and "give seat" atomic. The design must therefore be explicitly
**eventually consistent**, with defined rules for every disagreement between the two sides.
This is the single most common source of real-world booking failures.

### T4. Idempotency and duplicate suppression

Every externally triggered action — gateway notification, email send, refund, ticket issue —
can be delivered more than once. Each needs a defined identity and a "already done" answer.

### T5. Reconciliation and financial traceability

Without a daily match between gateway settlements, bookings, refunds, and fees, the business
cannot prove its revenue and cannot answer "where did this 1,200 BDT go?". This requires
records that are append-only in spirit and never silently overwritten.

### T6. Burst load and fairness

Demand is not uniform. Ticket release times and holiday periods create short, extreme spikes.
Two distinct problems result: **surviving the load** (capacity, queueing) and **being fair**
(who gets the seat when demand exceeds supply). Fairness is a policy question with technical
consequences (queueing, rate limits, lottery-style allocation, per-user caps).

### T7. Fraud, bots, and scalping

Automated bulk purchase, fake accounts, and payment fraud are endemic to scarce-ticket
markets. Mitigations interact with UX (CAPTCHA friction, identity checks, purchase limits)
and are partly a business policy decision (Q12).

### T8. Domain model complexity

Even a simple railway domain involves stations, routes, trains, service patterns, stopping
patterns, travel classes, coach layouts, fares, quotas, and calendar exceptions. Getting this
model right early is cheaper than correcting it after bookings exist.

### T9. Time and calendar semantics

Overnight trains, "service date" vs "departure date", timezone handling, and holiday calendars
are a classic source of off-by-one-day booking bugs and mis-issued tickets.

### T10. Ticket authenticity

A ticket must be verifiable at boarding and hard to forge or reuse. Whether this is a signed
QR, a server-side PNR check, or something else depends on the boarding process (Q7).

### T11. Search and availability performance

Passengers search far more often than they book. Availability lookups are the highest-volume
operation and the one most sensitive to inventory design.

### T12. Refund and cancellation correctness

Refunds involve money, policy, timing, and partial states (some passengers cancelled, some
not). They are harder than sales because they reverse a completed transaction.

### T13. Multi-channel consistency

If counters, agents, or an existing operator system also sell the same seats, this system's
view of availability is only as good as its synchronisation with them. Whether such channels
exist is Q4.

### T14. Testability

Real inventory and real money cannot be used for testing. A credible test strategy needs
deterministic inventory fixtures, gateway sandbox behaviour, and simulated failure injection.
The availability of an SSLCommerz sandbox (Q10) is a practical prerequisite.

### T15. Security and personal data

Passenger identity, contact details, and payment references are sensitive. The system needs
a defined position on encryption, access control, retention, and logging of PII — before
launch, not after.

---

## 8. Major business challenges

### B1. Authorisation and operating model

If this is not the operator's own system (models B/C), then the right to sell tickets, the
inventory allocation, and the revenue split are contractual prerequisites. No amount of
engineering substitutes for them. **This is the top project risk.**

### B2. Revenue model

How does the business earn? A convenience/service fee per ticket, a margin on fare, a
subscription for agents, or nothing (model D)? Fee charging may itself be regulated, and it
changes the payment amount, the refund calculation, and the invoice.

### B3. Refund liability and policy

Who decides refund rules, who bears gateway fees on refunds, how long refunds take, and what
happens when a train is cancelled by the operator? This must be written down before launch;
it cannot be improvised in support.

### B4. Settlement and cash flow

Money lands in the merchant account on the gateway's schedule, not instantly. The business
must understand its float, its fee structure, and its reconciliation obligations.

### B5. Chargebacks and disputes

Card disputes put money and evidence requirements on the merchant. The business needs a
policy and an evidence trail (who booked, from where, what was delivered).

### B6. Scalping policy is a business decision

Purchase limits, identity requirements, and resale rules are policy. Engineering can enforce
them, but cannot choose them. Choosing nothing means the default policy is "unlimited".

### B7. Trust and adoption

Passengers must trust a new channel with money and identity. Trust is affected by uptime,
clarity of refunds, support responsiveness, and language. A technically correct system that
passengers do not trust fails commercially.

### B8. Seasonality and capacity mismatch

Rail demand spikes around holidays and festivals. Capacity is fixed. The business must decide
how to handle oversubscription honestly (waitlists, queues, phased release) rather than
letting the system fail unpredictably.

### B9. Customer support load

Every failed payment, expired hold, and mistyped email becomes a support contact. If support
tooling and SLAs are not planned, the operational cost can exceed the margin.

### B10. Competition with incumbent channels

Passengers will compare against the existing counter or any existing online service. The new
system must be meaningfully better, not merely digital.

### B11. Legal and compliance

Terms of carriage, consumer protection, e-commerce rules, data protection, tax treatment of
fees, and e-ticket validity are all legal questions. They need counsel, not engineering
opinion.

### B12. Data ownership

Who owns booking and passenger data — the operator, the platform, or both? This affects
retention, export obligations, and what happens if the partnership ends.

### B13. Operational readiness

Who runs this at 2 a.m. when payments fail? Who responds to a gateway outage? Who decides to
pause sales? A launch without an owner is a liability.

---

## 9. Known invariants (safe to state without deciding architecture)

These hold for any correct implementation and can be used to evaluate later designs:

1. A seat is never sold twice for the same journey.
2. A confirmed ticket always corresponds to exactly one settled payment.
3. A payment never produces more than one ticket.
4. A refund never exceeds the amount captured.
5. Inventory is never permanently consumed by an abandoned or failed payment.
6. Every state change to a booking or payment is attributable and traceable.
7. The amount charged is determined server-side, never by the client.
8. Gateway-reported outcomes are verified server-to-server before being trusted.

---

## 10. Risks

| ID | Risk | Likelihood | Impact | Mitigation direction (not a decision) |
|---|---|---|---|---|
| R1 | No authorised inventory source exists | Unknown | Critical | Resolve Q1/Q4 before design |
| R2 | Payment succeeds but seat is lost (hold expiry) | Medium | High | Explicit policy + automated remedy |
| R3 | Double-selling under concurrency | Medium | Critical | Treat T1 as a first-class invariant with tests |
| R4 | Email non-delivery leaves passengers ticketless | Medium | Medium | Secondary retrieval path (account/PNR) |
| R5 | Holiday peak overwhelms capacity | High | High | Capacity plan + fairness policy |
| R6 | Scalping degrades trust and supply | High | High | Policy (Q12) enforced technically |
| R7 | Refund process is manual and slow | High | Medium | Decide refund automation early |
| R8 | Settlement cannot be reconciled | Medium | High | Require reconciliation data from day one |
| R9 | Regulatory non-compliance (data, fees, consumer rights) | Unknown | High | Legal review before launch |
| R10 | Merchant onboarding/KYC delays | Medium | High | Start SSLCommerz onboarding immediately |
| R11 | No sandbox/test inventory → late defect discovery | Medium | Medium | Confirm sandbox availability (Q10) |
| R12 | Support cost exceeds margin | Medium | Medium | Design support tooling alongside product |

---

## 11. Decision log

| ID | Item | Status |
|---|---|---|
| D1 | Email is an outbound channel | **Decided** (from brief) |
| D2 | SSLCommerz is the payment gateway | **Decided** (from brief) |
| D3 | Language/runtime, framework, database | **Decided** — see D12 |
| D4 | Monolith vs services, hosting, cloud provider | **Decided** — separate services per bounded context adopted (AD-13, superseding the modular monolith, 2026-11-30); hosting and cloud provider still deferred |
| D5 | Seat allocation algorithm, hold duration | Deferred — needs Q2/Q3/Q5 |
| D6 | Email provider selection | Deferred — needs Q14 |
| D7 | Checkout mode, instrument coverage | Deferred — needs Q6/Q7 |
| D8 | Refund automation vs manual | Deferred — needs Q8 |
| D9 | Identity verification approach | Deferred — needs Q13 |
| D10 | Ticket format and validation method | Deferred — needs Q7 |
| D11 | Role model: exactly three role holders — Admin, Passenger, Operator | **Decided** (business decision, 2026-11-29) |
| D12 | Approved stack: Next.js + TypeScript, Node.js + Express + TypeScript, MongoDB Atlas + official Node.js driver (no ODM), Zod, **Better Auth** for email/password authentication (database sessions, opaque cookies), SSLCommerz | **Decided** (2026-11-29) |

---

## 12. Unresolved questions requiring your decision

Grouped by urgency. **Group A and B block architecture work**; the rest can be answered in
parallel, but late answers to Group C will cause rework.

### Group A — Blocking: operating model and scope

**Q1. What is this system, commercially?**
(a) the operator's own channel, (b) an authorised third-party reseller, (c) a private/tourist
railway, or (d) a demonstration/portfolio project?
*Why it matters: it determines whether you own inventory, whether real money moves, and
whether contracts and compliance are prerequisites.*

**Q2. Where does seat inventory come from, and who is authoritative?**
Is there an operator API, an allocated block, a database you control, or is inventory not yet
available at all?
*Why it matters: without an authoritative source, the no-double-sell invariant cannot be met.*

**Q3. Can a seat be sold in segments** (different passengers on different legs of one journey),
or is the whole route sold as one unit?

**Q4. Do other channels sell the same seats** (counters, agents, an existing online service)?
If yes, how is availability synchronised?

**Q5. What is the intended launch scope?** A single train/route pilot, one operator's full
network, or a generic platform? And what is explicitly **out of scope** for v1?

### Group B — Blocking: core booking rules

**Q6. Prepaid only, or are reservation-with-later-payment and pay-at-station supported?**

**Q7. How is a ticket presented and validated at boarding?** PDF with QR, PNR lookup by staff,
SMS code, integration with station scanners, or physical collection?
*Why it matters: it determines the ticket artefact and the anti-forgery requirements.*

**Q8. What are the refund and cancellation rules?** Who sets them, what amounts are returned,
who bears gateway fees, how fast, and can part of a multi-passenger booking be cancelled?

**Q9. Is overbooking permitted?** If a train is full, is there a waitlist, a queue, or a hard stop?

**Q10. Are seats assigned (specific coach/berth) or general admission?** And are there quotas
(online/counter/concessionary) this system must respect?

### Group C — Payments (needed before integration design)

**Q11. Which payment instruments must be supported?** Cards only, or also mobile financial
services (bKash, Nagad, etc.), net banking, and bank transfer?

**Q12. Who owns the SSLCommerz merchant account, and is a sandbox account available now?**
Is onboarding/KYC complete or still pending?

**Q13. Should refunds be automated through the gateway, or handled manually in the dashboard?**
Are partial refunds required?

**Q14. What is the settlement cycle, and will you provide settlement reports for reconciliation?**
Who is responsible for daily reconciliation?

**Q15. What is the policy when payment succeeds but the seat hold has expired?** Automatic
refund, re-accommodation, or something else?

### Group D — Users, identity, and fairness

**Q16. Must passengers register, or is guest booking allowed?** Can one account book for others?

**Q17. Is identity verification required** (NID/passport), and must it be validated or merely recorded?

**Q18. What anti-scalping policy do you want?** Per-user purchase limits, rate limits, CAPTCHA,
device checks, blacklists? Or is this out of scope for v1?

**Q19. Which languages must the product support?** Bangla, English, both?

### Group E — Email and notifications

**Q20. What exactly must email carry?** The ticket itself (PDF attachment), a link, a receipt,
or just a confirmation? Is SMS also required?

**Q21. Which email provider do you intend to use, or should I recommend options?**
Do you already own the sending domain?

**Q22. What should happen when email delivery fails or the address is wrong?**
Is there an account-based "download my ticket" or a PNR lookup as a fallback?

### Group F — Operational and non-functional targets

**Q23. What admin/back-office capabilities are in scope?** Managing trains, schedules, fares,
quotas, refunds, users, reports — or none in v1?

**Q24. What are the expected volumes?** Bookings per day, peak concurrent users, and peak
requests per second at ticket-release time.

**Q25. What availability target and maintenance window are acceptable?**

**Q26. What are the data retention requirements** for bookings, payment records, and personal data?

**Q27. Who staffs the Operator and Admin roles**, and what response time is expected for
payment failures?

### Group G — Commercial and legal

**Q28. How does the business earn revenue?** Convenience fee, margin, subscription, or none?
If a fee is charged, is it regulated or must it be disclosed separately?

**Q29. Has legal review been done** for consumer protection, e-commerce, data protection, and
terms of carriage? If not, who will own it?

**Q30. What is the go-live target date, and is it driven by a hard external event** (a season,
a holiday, a contract milestone)?

---

## 13. Recommended next steps (discovery, not architecture)

1. **Answer Group A and B.** These are prerequisites; design work started before them will be rework.
2. **Confirm the inventory source in writing** — including whether an API exists and who authorises access.
3. **Begin SSLCommerz merchant onboarding and request sandbox credentials** — this has external lead time.
4. **Write down the refund/cancellation policy** in plain language, then have it reviewed.
5. **Confirm the boarding/validation process** with the operator or station staff.
6. **Collect volume expectations** for a normal day and for a peak release event.
7. **Only then** produce `docs/02-requirements.md` and a candidate architecture with options and trade-offs.

---

## Appendix — Summary of what is known vs unknown

| Area | Known | Unknown |
|---|---|---|
| Product | Railway ticket booking; email; SSLCommerz | Operating model, scope, launch target |
| Users | Three roles: Admin, Passenger, Operator | Needs per passenger segment; back-office function scope |
| Inventory | — | Source, authority, allocation rules, segment selling |
| Payments | Gateway is SSLCommerz | Instruments, refunds, settlement, sandbox |
| Ticketing | — | Format, validation, transferability, quotas |
| Notifications | Email is used | Content, provider, fallback channel |
| Operator | Three-role model confirmed | Staffing, SLA, back-office function scope |
| Compliance | — | Jurisdiction obligations, legal ownership |
| Non-functional | — | Volume, availability, retention, latency |

**Bottom line:** the two integrations and the three-role model are the only firm decisions.
The operating model and the inventory source are the two facts that matter most, and both are
currently unknown.
