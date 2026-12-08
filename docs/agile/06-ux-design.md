# 06 — UX Design

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.5
**Date:** 2026-12-07
**Prepared by:** Senior Product Designer / Frontend Architect
**Inputs:** `01-project-discovery.md` rev 1.2, `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1, `07-system-architecture.md` v0.2

---

## 0. Document control

### 0.1 Purpose

This document defines the shape of the product as a person experiences it: what screens exist,
what each one is responsible for, how a passenger moves through a booking, what the forms ask
for, and what happens when the system is slow, empty, or broken.

It is the contract between requirements and implementation. A screen that is not in this
document is not in scope for v1.

### 0.2 Scope and non-goals

In scope: navigation for every role, the page and route register, page responsibilities, main
journeys, form fields and validation, UI states, responsive behaviour, accessibility, and
low-fidelity wireframes.

Not in scope: visual design (colour, type, imagery) beyond the design tokens, component code,
design-tool files, and business policy. The component library mapping — which shadcn/ui components
the design adopts, and which states use composed product components — is fixed in §10.4 and is not
assumed here. Where a screen depends on a policy value, the value is referenced as a
parameter (CP-xx) or an open decision (DQ-xx, RQ-xx) and is **not** assumed here.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement |
| **C** | Conditional — layout exists, but content or availability depends on a parameter or open decision |
| **B** | Blocked — cannot be designed to completion until an open decision is answered |

### 0.4 Design principles

| # | Principle | What it means on screen |
|---|---|---|
| 1 | **One decision per screen** | Search, seat, details, review, pay. The passenger is never asked to hold two decisions at once. |
| 2 | **The price is never a surprise** | The server-computed total and its breakdown are visible before the hold, before payment, and on the ticket. No number appears for the first time at the gateway. |
| 3 | **Availability is a hint, not a promise** | Every place that shows seats says when it was checked and that the seat is confirmed at reservation. |
| 4 | **Time is visible** | A hold has a countdown, a pending payment has a status, and an expiring session warns before it ends. |
| 5 | **Failure is a state, not a dead end** | Every error names what happened and offers the next action. A passenger never loses entered data because of a recoverable failure. |
| 6 | **Calm, railway-professional** | Dense information is organised, not hidden. Times, stations, and platform data use tabular alignment. No decorative motion in the booking path. |
| 7 | **The same facts everywhere** | A booking's state, reference, and total read identically on the passenger screen, the Operator console, and the ticket. |

### 0.5 Role-to-surface map

The role model is fixed at three role holders (FR-79, D11). The Ticket Inspector is **not**
assumed to be a fourth role; its surface is conditional on RQ-01.

| Surface | Who | Entry point | Status |
|---|---|---|---|
| Public and passenger web | Anyone; Passenger when signed in | `/` | F |
| Account area | Passenger | `/account` | F |
| Back office | Operator (reduced), Admin (full) | `/admin` | F |
| Inspection | Undecided actor — Operator permission, fourth role, or external | `/inspect` | B (RQ-01) |

**Decision UXD-01.** Operator and Admin share one back-office application and the `/admin`
route namespace. Access is decided by permission, not by URL. Rationale: the two roles use the
same booking, delivery, reconciliation, report, and audit screens; duplicating them under
`/ops` would double the surface area and let the two copies drift. Navigation is reduced for
Operator; actions are hidden **and** refused server-side (NFR-09).

### 0.6 Identifier conventions

| Prefix | Applies to | Example |
|---|---|---|
| `P-nn` | Page | P-04 Seat selection |
| `F-nn` | Form | F-05 Passenger details |
| `J-nn` | Journey | J-01 Search to ticket |
| `W-nn` | Wireframe | W-04 Seat selection |
| `UXD-nn` | Decision taken in this document | UXD-01 Shared back office |
| `UQ-nn` | Unresolved UX decision | UQ-03 Hold expiry extension |

---

## 1. Navigation

### 1.1 Navigation rules

| Rule | Detail |
|---|---|
| Maximum five top-level passenger destinations | Search, My bookings, Account, Sign in or Account menu, Home. More than five hides the primary task. |
| Role-gated, not role-obscured | A destination the role cannot use is absent from navigation, not shown disabled. Direct URL access returns `403` with a safe page. |
| Location is always visible | Breadcrumb on every back-office detail page; step indicator on every checkout step. |
| No dead ends | Every terminal page offers at least one next action: search again, view booking, contact support path, or return to account. |
| Sign-in preserves intent | An unauthenticated user who reaches a protected page is sent to `/login?next=<path>` and returned there after sign-in. |
| The booking path is a closed loop | Search → seats → details → review → payment → status → ticket. Leaving mid-loop keeps the draft or hold recoverable. |

### 1.2 Passenger navigation — desktop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  RAILWAY         Search     My bookings     Help            [ Sign in ]    │
└────────────────────────────────────────────────────────────────────────────┘
```

| Slot | Label | Target | Shown when | Notes |
|---|---|---|---|---|
| 1 | Logo | `/` | Always | Also the home link; accessible name "Railway booking home" |
| 2 | Search | `/search` | Always | Current section is underlined |
| 3 | My bookings | `/account/bookings` | Signed in | Badge only for a journey inside the configured reminder window, never a count of all bookings |
| 4 | Help | `/help` | Always | Static answers plus the support route defined by DQ-27 |
| 5a | Sign in / Register | `/login` | Signed out | Single primary button |
| 5b | Account menu | menu | Signed in | Contains profile, bookings, sign out |

The account menu, not the header, carries secondary destinations:

| Menu item | Target | Notes |
|---|---|---|
| Overview | `/account` | Default landing |
| My bookings | `/account/bookings` | Upcoming and past tabs |
| Profile | `/account/profile` | Contact details, language |
| Security | `/account/security` | Password change, active sessions |
| Sign out | action | Confirms, then returns to `/` |

### 1.3 Passenger navigation — mobile

```text
┌──────────────────────────────┐
│ ←  Search                    │   sticky top bar: back + page title
├──────────────────────────────┤
│                              │
│         page content         │
│                              │
├──────────────────────────────┤
│ ⌂ Home ⌕ Search ▤ Trips ◍ Me │
└──────────────────────────────┘
```

| Property | Decision |
|---|---|
| Primary navigation | Bottom bar, four items, 44×44 px minimum targets, labels always visible |
| Back behaviour | Top-left back returns one step in the journey, not browser history, when inside checkout |
| Sticky action | The primary action on checkout steps is pinned above the bottom bar |
| Hiding on scroll | Bottom bar never hides; it is the only persistent navigation |
| Signed out | "Account" opens a sheet with Sign in and Register |

### 1.4 Admin navigation

Left sidebar, grouped, with the group label as a non-interactive heading. Collapsible to icons
below 1280 px and replaced by a drawer below 1024 px.

| Group | Item | Target | Status |
|---|---|---|---|
| Overview | Dashboard | `/admin` | F |
| Bookings | All bookings | `/admin/bookings` | F |
| Bookings | Refund queue | `/admin/refunds` | C (DQ-13) |
| Bookings | Reconciliation | `/admin/reconciliation` | F |
| Bookings | Deliveries | `/admin/deliveries` | F |
| Catalogue | Stations | `/admin/catalogue/stations` | C (DQ-23) |
| Catalogue | Routes | `/admin/catalogue/routes` | C (DQ-23) |
| Catalogue | Services and schedules | `/admin/catalogue/services` | C (DQ-23) |
| Catalogue | Fares | `/admin/fares` | C (DQ-23) |
| Catalogue | Quotas | `/admin/quotas` | C (DQ-10, DQ-23) |
| People | Users and roles | `/admin/users` | F |
| System | Parameters | `/admin/parameters` | F |
| System | Reports | `/admin/reports` | F |
| System | Audit trail | `/admin/audit` | F |

Sidebar footer: signed-in user, role badge, environment badge (staging only), sign out.
The environment badge is not decorative; it prevents an operator from believing a staging
booking is real.

### 1.5 Operator navigation

Operator sees a strict subset. Items that require Admin authority are absent, not disabled.

| Group | Item | Target | Difference from Admin |
|---|---|---|---|
| Overview | Dashboard | `/admin` | Operational tiles only: pending payments, failed deliveries, unresolved exceptions |
| Bookings | All bookings | `/admin/bookings` | Full search and detail; repair allowed (FR-73) |
| Bookings | Deliveries | `/admin/deliveries` | Full re-send and delivery status (FR-72) |
| Bookings | Reconciliation | `/admin/reconciliation` | Read-only |
| System | Reports | `/admin/reports` | Export allowed; no revenue configuration |
| System | Audit trail | `/admin/audit` | Read-only |
| — | Validate ticket | `/inspect` | Only if RQ-01 resolves to an Operator permission |

Absent for Operator: refund queue, refund approval, fares, quotas, stations, routes,
services, parameters, users and roles.

### 1.6 Inspector navigation — conditional

> **Blocked.** The actor is not a role (FR-79). This navigation is specified so that it can be
> bound to whichever answer RQ-01 produces; it must not be built until then.

| Binding | Navigation shape |
|---|---|
| **A — fourth role** | Standalone minimal app shell: Scan, Manifest (RQ-05), History (RQ-03). No passenger or admin destinations. |
| **B — Operator permission** | "Validate ticket" inside the back-office sidebar; the inspection pages keep their own focused layout without the sidebar. |
| **C — external actor** | No in-product navigation. Only a public verification endpoint reached by a partner system; this document then contributes nothing beyond the result page. |

Common shape if A or B: a single-purpose surface, one input focused on load, large result
typography, and no nested menus. An inspector at a gate has one task.

### 1.7 Footer

| Column | Contents |
|---|---|
| Product | Search, My bookings, Help |
| Legal | Terms, Privacy, Refund policy (content blocked by DQ-29) |
| Contact | Support channel per DQ-27 |
| Status | Service status link, only if such a page exists in v1 |

The footer is not shown inside checkout, to avoid abandoning the flow.

---

## 2. Pages and routes

### 2.1 Route map

```mermaid
flowchart TD
    H["/ Home"] --> S["/search Results"]
    S --> D["/trains/[serviceId] Journey detail"]
    D --> SE["/book/[draftId]/seats"]
    SE --> PA["/book/[draftId]/passengers"]
    PA --> RV["/book/[draftId]/review"]
    RV --> PY["/booking/[ref]/payment"]
    PY --> ST["/booking/[ref] Status"]
    ST --> TK["/booking/[ref]/ticket"]
    ST --> CX["/booking/[ref]/cancel"]
    L["/login"] --> AC["/account"]
    R["/register"] --> V["/verify"]
    AC --> MB["/account/bookings"]
    MB --> ST
    LK["/lookup Guest"] --> ST
    BO["/admin Back office"] --> AB["/admin/bookings"]
    AB --> AD["/admin/bookings/[ref]"]
    AD --> RF["/admin/refunds"]
    IN["/inspect"] --> IR["/inspect/[code]"]
```

### 2.2 Public and passenger page register

| ID | Route | Page | Role | Purpose | Status |
|---|---|---|---|---|---|
| P-01 | `/` | Home | Public | State the service, start a search, surface an in-progress booking | F |
| P-02 | `/search` | Search results | Public | List services for a journey with availability and lowest fare | F |
| P-03 | `/trains/[serviceId]` | Journey detail | Public | Stops, timings, classes, fare breakdown, class selection | F |
| P-04 | `/book/[draftId]/seats` | Seat selection | Public | Choose seats or accept automatic allocation | C (DQ-10) |
| P-05 | `/book/[draftId]/passengers` | Passenger details | Public | Capture one traveller record per passenger and contact details | F |
| P-06 | `/book/[draftId]/review` | Review and hold | Public | Confirm journey, passengers, fare, rules; create the hold | F |
| P-07 | `/booking/[ref]/payment` | Payment handoff | Passenger | Create the attempt and hand over to SSLCommerz | F |
| P-08 | `/booking/[ref]` | Booking status | Passenger | Authoritative state while payment is pending or resolved | F |
| P-09 | `/booking/[ref]/ticket` | Ticket | Passenger | Per-passenger ticket, code, and retrieval options | B (DQ-07) |
| P-10 | `/booking/[ref]/cancel` | Cancellation | Passenger | Eligibility, deduction, confirmation, refund status | B (DQ-08, DQ-13) |
| P-11 | `/lookup` | Guest booking lookup | Public | Retrieve a booking by reference plus contact detail | C (DQ-16) |
| P-12 | `/login` | Sign in | Public | Email and password sign-in | F |
| P-13 | `/register` | Register | Public | Create an account and start verification | C (DQ-16) |
| P-14 | `/verify` | Verify email | Public | Consume a verification token | F |
| P-15 | `/forgot-password` | Forgot password | Public | Request a reset link without disclosing account existence | F |
| P-16 | `/reset-password` | Reset password | Public | Set a new password with a single-use token | F |
| P-17 | `/account` | Account overview | Passenger | Next journey, recent bookings, profile completeness | F |
| P-18 | `/account/bookings` | My bookings | Passenger | Upcoming and past bookings with state filters | F |
| P-19 | `/account/profile` | Profile | Passenger | Contact details and language preference | F |
| P-20 | `/account/security` | Security | Passenger | Password change, active sessions, sign-out everywhere | F |
| P-21 | `/help` | Help | Public | Booking, payment, ticket, and refund answers | F |
| P-22 | `/legal/[doc]` | Legal documents | Public | Terms, privacy, refund policy | C (DQ-29) |
| P-23 | `/error`, `/not-found` | Error pages | Public | Explain a failure and offer recovery | F |
| P-45 | `/about` | About | Public | Service statement, booking steps, security and payment, coverage | P |

### 2.3 Back-office page register

| ID | Route | Page | Role | Purpose | Status |
|---|---|---|---|---|---|
| P-24 | `/admin` | Dashboard | Operator, Admin | Operational queue: pending payments, failed deliveries, exceptions | F |
| P-25 | `/admin/bookings` | Booking search | Operator, Admin | Find a booking by reference, email, or phone | F |
| P-26 | `/admin/bookings/[ref]` | Booking detail | Operator, Admin | Full record, state history, payments, tickets, deliveries, actions | F |
| P-27 | `/admin/refunds` | Refund queue | Admin | Refunds awaiting approval, in flight, or failed | C (DQ-13) |
| P-28 | `/admin/refunds/[id]` | Refund detail | Admin | Evidence, approval, manual execution record | C (DQ-13) |
| P-29 | `/admin/reconciliation` | Reconciliation | Operator (read), Admin | Match verified payments and refunds to settlement | F |
| P-30 | `/admin/deliveries` | Deliveries | Operator, Admin | Notification delivery status, failures, re-send | F |
| P-31 | `/admin/reports` | Reports | Operator, Admin | Bookings, revenue, refunds, occupancy for a date range | F |
| P-32 | `/admin/audit` | Audit trail | Operator (read), Admin | Query by entity, actor, date | F |
| P-33 | `/admin/catalogue/stations` | Stations | Admin | Station reference data | C (DQ-23) |
| P-34 | `/admin/catalogue/routes` | Routes | Admin | Route and stop sequence | C (DQ-23) |
| P-35 | `/admin/catalogue/services` | Services and schedules | Admin | Service instances, times, coach composition | C (DQ-23) |
| P-36 | `/admin/catalogue/services/[id]` | Service editor | Admin | Edit one service and its stop times | C (DQ-23) |
| P-37 | `/admin/fares` | Fares | Admin | Fare versions per service and class | C (DQ-23) |
| P-38 | `/admin/quotas` | Quotas | Admin | Class and segment quota allocation | C (DQ-10, DQ-23) |
| P-39 | `/admin/users` | Users and roles | Admin | Search users, assign Passenger, Operator, or Admin | F |
| P-40 | `/admin/parameters` | Parameters | Admin | Edit CP-01…CP-18 with reason and audit | F |

### 2.4 Inspection page register

| ID | Route | Page | Actor | Purpose | Status |
|---|---|---|---|---|---|
| P-41 | `/inspect` | Scan | Inspector (RQ-01) | Focused code entry or scan | B |
| P-42 | `/inspect/[code]` | Validation result | Inspector (RQ-01) | Valid, invalid, wrong service, already boarded | B |
| P-43 | `/inspect/manifest` | Service manifest | Inspector (RQ-05) | Boarding progress for an assigned service | B |
| P-44 | `/inspect/history` | Inspection log | Inspector (RQ-03) | Recent validations and flagged cases | B |

### 2.5 URL and state conventions

| Convention | Rule |
|---|---|
| Search state in the URL | Origin, destination, date, class, sort, and filters are query parameters so a result is shareable and the back button works |
| No personal data in a URL | Names, emails, phone numbers, identity numbers, and payment references never appear in a path or query string |
| Booking reference in a path | The reference is a lookup key, not an authorisation. A guest must still prove contact detail (FR-44) |
| Step in the path | Checkout steps are path segments, not query flags, so each step is addressable and refresh-safe |
| Draft identifier in the path | `/book/[draftId]` is an opaque draft reference created when the passenger starts a booking, so two tabs never share passenger data and no service or personal detail is exposed |
| Idempotency keys | Generated per attempt in the client and held across retries of the same submission |
| Trailing state | `?from=` is used only for navigation origin, never to carry booking data |

---

## 3. Page responsibilities

Each page owns one question. If a page starts answering a second question, it is split.

### 3.1 Passenger pages

| Page | Owns | Must not contain | Primary action | Key data |
|---|---|---|---|---|
| P-01 Home | Starting a search; resuming an unfinished booking | Marketing carousel, fare tables | Search | Origin, destination, date, passengers |
| P-02 Results | Comparing services for one journey | Seat selection, passenger entry | Select service | Departure, arrival, duration, classes, availability, lowest fare |
| P-03 Journey detail | Understanding one service and choosing a class | Payment, personal data | Choose class and continue | Stops, leg times, fare breakdown, class features, availability |
| P-04 Seats | Choosing seats or accepting allocation | Passenger details, price negotiation | Continue | Coach, seat states, per-seat fare, selection count |
| P-05 Passengers | One complete record per traveller; contact details | Payment, seat changes | Continue to review | Name, age or DOB, gender, identity if required, contact |
| P-06 Review | Confirming the whole purchase and creating the hold | New seat or fare choices | Confirm and hold | Journey, passengers, seats, fare breakdown, rules, hold expiry |
| P-07 Payment | Handing over to the gateway safely | Any local card field | Pay now | Total, currency, attempt state, gateway redirect |
| P-08 Status | Telling the truth about a pending or resolved payment | A second payment form | View ticket or retry | Booking state, attempt state, next check time, support route |
| P-09 Ticket | Presenting a valid ticket per passenger | Booking modification | Show code / download | Reference, passenger, service, date, seat, code |
| P-10 Cancel | Showing eligibility and consequence before commitment | A default destructive action | Confirm cancellation | Rule, deduction, refund amount, timing, refund state |
| P-11 Lookup | Proving ownership of a guest booking | Browsing other bookings | Retrieve | Reference plus contact detail |
| P-12 Sign in | Authenticating | Registration fields | Sign in | Email, password, error, lockout state |
| P-13 Register | Creating an account | Booking details | Create account | Email, password, policy consent |
| P-14 Verify | Consuming a token exactly once | Sign-in form | Continue | Verified, expired, already used |
| P-15 Forgot | Requesting a reset without disclosure | Whether the address exists | Send link | Email |
| P-16 Reset | Setting a new password | Account details | Set password | Token, new password, confirmation |
| P-17 Account | Orientation: next journey and recent activity | Full booking list | Open booking | Next journey, recent states, profile prompt |
| P-18 Bookings | Finding one booking among many | Editing a booking | Open booking | Reference, route, date, state, passenger count, total |
| P-19 Profile | Keeping contact data correct | Password change | Save | Name, email, phone, language |
| P-20 Security | Password and session control | Profile data | Change password | Last sign-in, active sessions |
| P-21 Help | Answering common questions | Live booking data | Open relevant answer | Topics, search |
| P-22 Legal | Publishing approved policy text | Advice or interpretation | — | Terms, privacy, refund policy |
| P-23 Errors | Explaining a failure and the way back | Blame or stack traces | Recover | What happened, what was preserved, next action |

### 3.2 Back-office pages

| Page | Owns | Must not contain | Primary action | Key data |
|---|---|---|---|---|
| P-24 Dashboard | What needs attention now | Revenue analytics | Open oldest exception | Pending payments, failed deliveries, unmatched settlements, refund failures |
| P-25 Booking search | Finding the right booking | Editing | Open booking | Reference, purchaser, route, date, state |
| P-26 Booking detail | The single source of truth for one booking | Policy changes | Resolve the current issue | State history, passengers, seats, payments, tickets, deliveries, audit, actions |
| P-27 Refund queue | Refunds needing a decision | Fare configuration | Approve or reject | Booking, amount, rule, requester, age, state |
| P-28 Refund detail | Evidence for one refund | Editing history | Approve, reject, record manual execution | Captured amount, computed refund, gateway references, reason |
| P-29 Reconciliation | Matching our records to settlement | Changing a payment outcome | Export exceptions | Period, matched, unmatched, amounts, gateway references |
| P-30 Deliveries | Whether messages arrived | Editing templates | Re-send | Recipient, template, attempt count, provider status, bounce |
| P-31 Reports | Aggregate performance for a period | Individual personal data beyond what is needed | Export | Bookings, revenue, refunds, occupancy |
| P-32 Audit | Who changed what, when | Editing or deleting entries | Filter and export | Actor, entity, before and after, reason, timestamp |
| P-33 Stations | Station reference data | Schedules | Add or edit station | Code, name, local name, status |
| P-34 Routes | Stop sequence and distances | Fares | Edit sequence | Stations, order, distance, duration |
| P-35 Services | Service instances and coach composition | Fare amounts | Open service | Code, route, running days, departure, coaches |
| P-36 Service editor | One service's schedule | Other services | Save with effective date | Stop times, platform, coach composition |
| P-37 Fares | Price per service, class, and version | Seat inventory | Publish version | Class, base fare, charges, effective window |
| P-38 Quotas | Allocation per class and segment | Individual seat sale | Save allocation | Class, segment, quota, sold, held |
| P-39 Users | Identity and role assignment | Passenger booking data | Assign role | Email, name, current role, status, last sign-in |
| P-40 Parameters | Policy values and their history | Code deployment | Save with reason | Key, current value, proposed value, effective time, reason |

### 3.3 Inspection pages

| Page | Owns | Must not contain | Primary action | Key data |
|---|---|---|---|---|
| P-41 Scan | Accepting a code with minimum friction | Any other task | Validate | Code input, camera permission, manual entry |
| P-42 Result | A single unambiguous verdict | Full booking history | Record boarding, or next scan | Verdict, passenger name, journey, class, seat, first-use time |
| P-43 Manifest | Boarding progress for one service | Personal contact data | Refresh | Expected, boarded, not yet boarded |
| P-44 History | Recent validations and flags | Editing a past result | Open case | Time, code, verdict, inspector, note |

---

## 4. Main user journeys

### 4.1 J-01 — Search to ticket

**Entry:** home, a shared search link, or a station landing page.
**Exit:** confirmed booking with a retrievable ticket, or a clearly stated failure with a retry.

```mermaid
flowchart TD
    A["Home: enter journey"] --> B["Results: compare"]
    B -->|"no services"| B1["Empty state: nearest dates"]
    B --> C["Journey detail: choose class"]
    C --> D{"Seats assigned?"}
    D -->|"yes"| E["Seat map"]
    D -->|"no"| F["Passenger count only"]
    E --> G["Passenger details"]
    F --> G
    G --> H["Review: fare and rules"]
    H --> I["Create hold"]
    I --> J["Gateway"]
    J -->|"return"| K["Status: awaiting confirmation"]
    J -->|"cancel"| L["Status: failed, seats released"]
    K -->|"verified"| M["Ticket"]
    K -->|"timeout"| N["Still pending, auto-check"]
```

| Step | Page | What must survive a refresh | Failure exit |
|---|---|---|---|
| 1 | P-01 | Search fields in the URL | Validation message, no navigation |
| 2 | P-02 | Query parameters | Empty state with nearest dates; retry on inventory error |
| 3 | P-03 | Service id and selected class | Class unavailable → choose another class |
| 4 | P-04 | Selection in the draft | Seat taken → keep the rest, ask for a replacement |
| 5 | P-05 | Passenger records in the draft | Field errors, nothing lost |
| 6 | P-06 | Draft plus hold | Hold creation conflict → alternatives, not a generic error |
| 7 | P-07 | Attempt reference | Gateway unavailable → retry or return to booking |
| 8 | P-08 | Booking reference | Pending too long → explained state, support route |
| 9 | P-09 | Ticket retrievable by reference | Email failed → ticket still on screen |

**Critical UX constraint:** the passenger is never shown "confirmed" because the browser
returned from the gateway. P-08 shows "awaiting confirmation" until verification (FR-29).

### 4.2 J-02 — Resume an unfinished booking

| Trigger | Where the passenger lands | What is shown |
|---|---|---|
| Returns to the site while a hold is live | P-01 banner or P-17 card | "You have a reservation held until HH:MM" with Continue |
| Hold expired | P-08 | "This reservation expired" plus Search again |
| Payment pending | P-08 | "We are confirming your payment", auto-refresh with a stated interval |
| Payment failed, seats still free | P-08 | Reason where known, Retry payment, Change seats |
| Session expired mid-flow | P-12 with return path | Booking preserved; after sign-in, return to P-08 or P-06 |

The resume banner is dismissible for the session but the booking remains in P-18.

### 4.3 J-03 — Retrieve a ticket

| Path | Entry | Steps | Notes |
|---|---|---|---|
| Registered | P-17 or P-18 | Open booking → View ticket → P-09 | Requires session; own bookings only (FR-75) |
| Guest | P-11 | Reference plus email or phone → P-09 | Rate-limited; wrong detail returns the same message as unknown reference |
| Email link | Confirmation email | Signed, time-bounded link → P-09 | Link must not expose the verification code in the URL |
| Re-send | P-09 or P-26 | Re-send → confirmation of destination | Rate-limited (FR-45); Operator sees delivery status |

### 4.4 J-04 — Cancel and refund

**Status: Blocked** by DQ-08 (policy) and DQ-13 (execution).

```mermaid
flowchart TD
    A["Booking detail"] --> B{"Eligible per CP-05?"}
    B -->|"no"| C["Explain the rule and the reason"]
    B -->|"yes"| D["Show deduction, refund, and timing"]
    D --> E{"Passenger confirms?"}
    E -->|"no"| A
    E -->|"yes"| F["Cancel booking, release seats"]
    F --> G["Refund requested"]
    G --> H{"Execution per DQ-13"}
    H -->|"API"| I["Processing, then completed or failed"]
    H -->|"manual"| J["Queued for Admin with reason"]
    I --> K["Notify passenger"]
    J --> K
```

| Rule | UX consequence |
|---|---|
| Eligibility comes only from CP-05 | The page states the rule that applied; it never implies discretion |
| Refund comes only from CP-06 | Deduction and net amount are itemised before confirmation |
| Partial cancellation is conditional (FR-49) | Per-passenger selection appears only if DQ-08 permits it |
| Refund has five states (FR-51) | The passenger sees one of five labels, never a bare "done" |
| Failure is surfaced (FR-53) | Failed refund shows a support route and the reference |

### 4.5 J-05 — Create an account and sign in

| Step | Page | Behaviour |
|---|---|---|
| 1 | P-13 | Email, password, consent. Duplicate email returns the same screen as success |
| 2 | P-14 | Token consumed once; expired or used offers a new link |
| 3 | P-12 | Generic failure for wrong credentials; throttling shows `Retry-After` |
| 4 | P-15 | Always reports "if the address exists, a link was sent" |
| 5 | P-16 | New password plus confirmation; success signs out other sessions |

**Guest-first variant (DQ-16):** if guest booking is permitted, P-13 is offered after the
booking is confirmed ("Save this booking to an account"), not before payment. This keeps the
purchase path short. The layout for both variants is specified; which one ships is open.

### 4.6 J-06 — Operator resolves a stuck booking

```mermaid
flowchart TD
    A["Dashboard exception"] --> B["Booking search by reference"]
    B --> C["Booking detail"]
    C --> D{"Cause identified?"}
    D -->|"delivery failed"| E["Re-send ticket, verify address"]
    D -->|"payment pending"| F["Read gateway validation result"]
    D -->|"ticket missing"| G["Controlled repair with reason"]
    D -->|"refund failed"| H["Escalate to Admin"]
    E --> I["Record outcome in audit"]
    F --> I
    G --> I
    H --> I
```

| Constraint | Reason |
|---|---|
| Every repair requires a reason and is audited (FR-68, FR-73) | The console is not a back door around payment verification |
| Operator cannot confirm a payment manually | Only gateway verification confirms (FR-30) |
| Operator cannot issue a refund | Admin-only (§4.2 permission matrix); Operator can see refund state |
| The page shows the same state vocabulary as the passenger view | Prevents a support conversation that contradicts the screen |

### 4.7 J-07 — Admin changes a policy parameter

| Step | Page | Behaviour |
|---|---|---|
| 1 | P-40 | List parameters with current value, unit, and last change |
| 2 | P-40 editor | Show current and proposed value, effective time, and affected requirements |
| 3 | P-40 confirmation | Reason is mandatory; saving is audited (FR-70) |
| 4 | P-40 result | New value visible with actor and timestamp; no deploy required |

Guardrails: the field type follows the parameter (duration, count, money, percentage); a value
outside a plausible range asks for confirmation; the page never shows a value as "recommended".

### 4.8 J-08 — Inspect a ticket at boarding

**Status: Blocked** by RQ-01 and DQ-07.

| Step | Page | Behaviour |
|---|---|---|
| 1 | P-41 | Code field focused on load; camera where supported; manual entry always available |
| 2 | P-42 | One verdict, large type, colour plus text plus icon |
| 3 | P-42 | Valid → journey, class, passenger name (RQ-04), first-use state |
| 4 | P-42 | Record boarding only if RQ-03 requires it; repeat scan shows first use |
| 5 | P-44 | Flag a case with a note only if RQ-07 permits it |

**Offline (RQ-06):** if offline validation is approved, the result is labelled "checked
offline at HH:MM" and is never presented as a live check. If it is not approved, the page
fails closed with a manual-reference fallback.

### 4.9 Journey-to-page summary

| Journey | Pages | Steps | Status |
|---|---|---|---|
| J-01 Search to ticket | P-01…P-09 | 9 | F, with C at seats and B at ticket |
| J-02 Resume | P-01, P-08, P-12, P-17 | 2–3 | F |
| J-03 Retrieve ticket | P-09, P-11, P-17, P-18 | 2–4 | C (DQ-16), B (DQ-07) |
| J-04 Cancel and refund | P-10, P-08 | 4 | B |
| J-05 Account | P-12…P-16 | 3–5 | C (DQ-16) |
| J-06 Operator repair | P-24…P-26, P-30 | 4 | F |
| J-07 Parameter change | P-40 | 3 | F |
| J-08 Inspection | P-41, P-42, P-44 | 3 | B |

---

## 5. Forms and required fields

### 5.1 Form conventions

| Convention | Rule |
|---|---|
| Required marking | Every required field is marked; optional fields say "optional". Never the reverse. |
| Labels | Visible label above the field, sentence case, no placeholder-only labels |
| Validation timing | On blur for format, on submit for completeness; never validate an empty field the user has not reached |
| Error placement | Inline next to the field, plus a summary at the top with links to each invalid field |
| Preserved input | A failed submit never clears a field, including after a server error |
| Autocomplete | Correct `autocomplete` tokens for name, email, phone, one-time code, and password |
| Submit protection | The submit control disables during the request and carries an idempotency key; re-enable on failure |
| Destructive actions | Require an explicit confirmation naming the consequence, not a generic "Are you sure?" |
| Money | Currency shown with the amount; never a bare number |

### 5.2 F-01 — Journey search

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Origin | Combobox with station search | Yes | Must resolve to a known station; free text alone is rejected |
| Destination | Combobox with station search | Yes | Must differ from origin |
| Travel date | Date picker with calendar | Yes | Within the booking horizon (BR-01); past dates disabled |
| Passengers | Stepper 1…CP-03 | Yes | Default 1; exceeding CP-03 is prevented in the control and rejected server-side |
| Class | Segmented control, "Any" default | No | Filters results; not a booking commitment |
| Return or multi-leg | Toggle | No | Hidden unless DQ-05 places it in v1 (FR-02) |
| Swap | Icon button | — | Swaps origin and destination, keeps date |

### 5.3 F-02 — Sign in

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Email | Email input | Yes | Trimmed; format checked; not disclosed whether registered |
| Password | Password input with reveal | Yes | No complexity message on sign-in; only on creation |
| Remember me | Checkbox | No | Extends idle expiry only within the policy for the role (FR-78) |
| Submit | Button | — | Generic failure text; throttle message with wait time |

### 5.4 F-03 — Register

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Email | Email input | Yes | Unique; duplicate returns the same success screen |
| Password | Password input with reveal and strength hint | Yes | Policy stated before typing; breach-list check where available |
| Confirm password | Password input | Yes | Must match; paste allowed |
| Full name | Text input | Yes | 1–100 characters |
| Phone | Telephone input | C | Required only if DQ-16 or DQ-22 needs it for lookup or fallback |
| Language | Select | No | Options from CP-16; defaults to browser language where supported |
| Terms consent | Checkbox | Yes | Links to P-22; not pre-checked |

### 5.5 F-04 — Password reset

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Email (request) | Email input | Yes | Response identical for known and unknown addresses |
| New password | Password input | Yes | Same policy as registration |
| Confirm password | Password input | Yes | Must match |
| Token | Hidden, from the link | Yes | Single use; expired token offers a new request |

### 5.6 F-05 — Passenger details

Repeated per passenger, up to CP-03.

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Full name | Text input | Yes | As printed on the identity document if DQ-17 requires one |
| Age or date of birth | Number or date | Yes | Age range accepted by the fare rule; child fare boundaries come from configuration, not this form |
| Gender | Select | Yes | Options are a business decision; the field exists because FR-13 requires it |
| Identity document type | Select | C | Only if DQ-17 requires it |
| Identity document number | Text input | C | Masked after entry; never shown in full on the review page |
| Passenger is the purchaser | Checkbox | No | Pre-fills from the account; editing detaches it |
| Seat | Read-only summary | C | Editable only by returning to P-04 |

**Constraint:** this form must not collect payment data, and must not collect data no
requirement needs (NFR-11).

### 5.7 F-06 — Contact details

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Contact name | Text input | Yes | Defaults to the first passenger |
| Email | Email input | Yes | Ticket and status updates go here (FR-54) |
| Phone | Telephone input | C | Required if DQ-22 needs a fallback channel or lookup uses phone |
| Preferred language | Select | No | From CP-16 |
| Notification choices | Checkbox group | C | Only the events in FR-55; preferences themselves are G-12 |

### 5.8 F-07 — Seat selection interaction

Not a form in the classic sense, but it has required input.

| Input | Required | Behaviour |
|---|---|---|
| Travel date | Yes | Calendar date for this dated run. Defaults to the train's scheduled departure date when it is today or later, otherwise today. Past dates are disabled. Changing it reloads availability and clears the current seat selection. |
| One seat per passenger | Yes, when DQ-10 requires assigned seats | Counter shows selected of required |
| Accept automatic allocation | Alternative | One action assigns the required number |
| Accessible alternative | Always available | "Choose from a list" view with the same data as the map |
| Change coach or class | Optional | Re-validates the whole selection |

### 5.9 F-08 — Cancellation

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Passengers to cancel | Checkbox per passenger | C | Only if partial cancellation is permitted (FR-49) |
| Reason | Select plus optional note | C | Required only if the policy or DQ-08 asks for it |
| Acknowledgement | Checkbox | Yes | "I understand the deduction and the refund amount" |
| Confirm | Button, destructive style | — | Names the exact amount and the seats released |

### 5.10 F-09 — Guest booking lookup

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Booking reference | Text input, uppercase | Yes | Normalised; format checked before submit |
| Email or phone | Text input | Yes | Must match the booking; failure text does not reveal which part was wrong |
| Submit | Button | — | Rate-limited per source and per reference |

### 5.11 F-10 — Profile

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Full name | Text input | Yes | — |
| Email | Email input | Yes | Change requires confirmation at the new address (FR-12) |
| Phone | Telephone input | No | — |
| Language | Select | No | From CP-16 |
| Save | Button | — | Success is confirmed inline, not by a disappearing toast |

### 5.12 F-11 — Back-office booking search

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Query | Text input | C | Reference, purchaser email, or phone (FR-71); one field, type detected |
| State | Multi-select | No | Booking states in internal vocabulary with passenger labels |
| Travel date | Date range | No | — |
| Service | Combobox | No | — |
| Results | Table | — | Reference, purchaser, route, travel date, state, total, last update |

### 5.13 F-12 — Refund decision

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Decision | Approve or reject | Yes | Two distinct actions, not a dropdown |
| Amount | Money, read-only | Yes | Computed from CP-06; editing requires a separate manual-refund path (FR-65) |
| Reason | Text area | Yes | Minimum length; stored in the audit entry |
| Manual execution reference | Text input | C | Required when DQ-13 selects manual execution |
| Confirmation | Checkbox | Yes | Names the amount and the passenger |

### 5.14 F-13 — Controlled repair

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Repair type | Select | Yes | Only the repairs approved for the Operator role |
| Reason | Text area | Yes | Mandatory; audited |
| Evidence reference | Text input | C | Gateway reference or delivery id where relevant |
| Confirm | Button | — | Shows exactly what will change, in before-and-after form |

**Guardrail:** a repair that would confirm a payment without gateway verification is not
offered at all, not offered with a warning (FR-30).

### 5.15 F-14 — Fare editor

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Service or route | Combobox | Yes | — |
| Class | Select | Yes | From catalogue |
| Base fare | Money | Yes | Non-negative; currency explicit |
| Charges | Repeatable money rows | No | Each row has a label and an amount |
| Effective from | Date-time | Yes | Cannot overlap an existing version for the same key |
| Effective to | Date-time | C | Optional open-ended |
| Publish | Button | — | Creates a new version; never edits a version used by a booking (NFR-26) |

### 5.16 F-15 — Service and schedule editor

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Service code | Text input | Yes | Unique |
| Route | Combobox | Yes | Determines the stop sequence |
| Running days | Checkbox group | Yes | At least one |
| Stop times | Repeating rows: station, arrival, departure, platform | Yes | Times must increase along the route; overtaking is rejected |
| Coach composition | Repeating rows: coach, class, seat count | Yes | Total must match the seat inventory |
| Effective window | Date range | Yes | — |

### 5.17 F-16 — Parameter editor

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Parameter | Read-only label plus ID | Yes | CP-01…CP-18 |
| Current value | Read-only | — | With last changed by and when |
| New value | Typed input matching the unit | Yes | Duration, count, money, or percentage |
| Effective from | Date-time | Yes | Defaults to now |
| Reason | Text area | Yes | Audited (FR-70) |
| Confirm | Button | — | Shows affected requirements and the change in plain language |

### 5.18 F-17 — User and role assignment

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| User | Search and select | Yes | By email or name |
| Role | Radio: Passenger, Operator, Admin | Yes | Exactly three options (FR-79); no free-text role |
| Reason | Text area | Yes | Audited |
| Confirm | Button | — | Names the role and the user; warns when elevating to Admin |

### 5.19 F-18 — Inspection entry

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Code | Text input, autofocus, scanner input | Yes | Normalised; length and alphabet checked before lookup |
| Camera | Scan control | No | Permission requested only on activation; manual entry always present |
| Service | Combobox | C | Required only if RQ-05 binds the session to a service |

### 5.20 F-19 — Report and audit filters

| Field | Control | Required | Validation and notes |
|---|---|---|---|
| Date range | Presets plus custom | Yes | Bounded maximum span to keep exports sane |
| Service | Combobox | No | — |
| State or event type | Multi-select | No | — |
| Actor | Combobox | No | Audit only |
| Format | CSV or PDF | Yes, on export | Export is a separate action from viewing |

### 5.21 Field-level rules

| Data | Rule | Message style |
|---|---|---|
| Email | One `@`, valid domain, trimmed, lower-cased for comparison | "Enter a valid email address" |
| Password | Policy stated up front; length and composition per security policy | "Use at least N characters" with the rule, not a score alone |
| Phone | Country code plus national number; normalised before storage | "Include the country code" |
| Person name | 1–100 characters, letters, spaces, hyphens, apostrophes | "Enter the name as printed on the document" |
| Date of birth | Not in the future; plausible range | "Check the date of birth" |
| Identity number | Format per document type; masked on display | "This does not match the selected document type" |
| Money | Two decimals where the currency uses them; no negative input | "Enter an amount greater than zero" |
| Booking reference | Fixed alphabet, no ambiguous characters, case-insensitive entry | "That reference does not look right" |

---

## 6. UI states

### 6.1 State model

Every data-bearing page implements the same eight states. In the matrix below, a dash means
the state cannot occur on that page.

| State | Definition | Required elements |
|---|---|---|
| **Idle** | Nothing requested yet | The form or prompt; no spinner |
| **Loading** | Request in flight | Skeleton matching the final layout; `aria-busy`; cancel where the wait may be long |
| **Partial** | Some data available, some failed | What is available, labelled; what failed, with retry |
| **Empty** | Request succeeded, no results | What was searched, why it may be empty, at least one alternative |
| **Success** | Request succeeded with data | The data, the next action, and confirmation where something changed |
| **Recoverable error** | The user can act | What happened, what was preserved, one primary recovery action |
| **Blocking error** | The user cannot proceed | Plain explanation, reference id, support route |
| **Expired or unauthorised** | State moved on, or access denied | What changed, what is still safe, the route forward |

### 6.2 Global patterns

| Pattern | Rule |
|---|---|
| Skeletons over spinners | Layout-shaped placeholders for lists and detail pages; a spinner only for an action inside a button |
| No layout shift | Reserve space for results, prices, and the hold timer |
| Inline errors first | Field errors beside the field; a summary appears only when more than one field fails |
| No toast for errors | Toasts are used only for non-critical confirmations and must not be the only signal |
| Success is a page state | After payment, cancellation, or a repair, success is shown on the page and survives refresh |
| Destructive confirmation | Names the object, the consequence, and the amount where money is involved |
| Retry is explicit | Automatic retry only for background polling; user-initiated retry for anything that changes data |
| Reference id | Every blocking error shows a correlation id the support role can search |

### 6.3 Page state matrix

| Page | Loading | Empty | Recoverable error | Success |
|---|---|---|---|---|
| P-02 Results | Result skeletons, filter bar active | "No services on this date" plus nearest three dates | "Availability is temporarily unavailable" plus Retry | Result list with lowest fare and availability |
| P-03 Detail | Stop list skeleton | Service withdrawn | Fare missing for a class → that class omitted with a note | Full detail, class selection enabled |
| P-04 Seats | Seat map skeleton with legend | No seats in this class | "We could not check seats" plus Retry; selection preserved | Selection counted, price updated |
| P-05 Passengers | — | — | Field errors; server error keeps all input | Advances to review |
| P-06 Review | Fare and hold skeleton | — | Conflict → alternatives; expired fare → new total shown before hold | Hold created with expiry time |
| P-07 Payment | Button busy, page locked | — | Gateway unreachable → return to booking with retry | Redirect to gateway |
| P-08 Status | Status skeleton | — | Unknown reference → safe not-found page | Confirmed, failed, expired, or pending with next check |
| P-09 Ticket | Ticket skeleton | — | Code unavailable → reference plus support route | Ticket with code, journey, seat |
| P-10 Cancel | Eligibility skeleton | — | Not eligible → rule and reason; refund failed → reference and support | Cancelled with refund state |
| P-11 Lookup | Button busy | — | Mismatch → generic failure | Booking summary, then ticket |
| P-18 Bookings | List skeleton | "No bookings yet" plus Search | "Could not load your bookings" plus Retry | Upcoming and past lists |
| P-24 Dashboard | Tile skeletons | "Nothing needs attention" with a timestamp | Per-tile error, other tiles still render | Queue counts and oldest item |
| P-25 Search | Table skeleton | "No bookings match" plus clear filters | Query error plus Retry | Result table |
| P-26 Booking detail | Section skeletons | — | Section-level error; actions disabled until state is known | Full record with history |
| P-29 Reconciliation | Table skeleton | "No settlement data for this period" | Partial match failure stated explicitly | Matched and unmatched totals |
| P-31 Reports | Chart and table skeletons | No activity in range | Export failure with retry | Figures plus export |
| P-40 Parameters | List skeleton | — | Save conflict → current value shown, change not applied | New value with actor and time |
| P-41 Scan | Camera starting | — | Camera denied → manual entry | Input ready |
| P-42 Result | Verdict skeleton | — | Lookup failed → "cannot validate now", manual fallback | Valid, invalid, wrong service, already used |

### 6.4 Error taxonomy and copy

| Condition | HTTP | What the screen says | Primary action |
|---|---|---|---|
| Field validation | 400 | The specific field problem | Fix the field |
| Not signed in | 401 | "Sign in to continue" with the reason | Sign in, return to the same page |
| Wrong role | 403 | "You do not have access to this page" | Go to the role's home |
| Not found | 404 | "We could not find that booking" (identical for wrong reference and wrong contact detail) | Check the reference, or search |
| Seat conflict | 409 | "That seat was just taken" plus alternatives | Choose another seat |
| Duplicate submission | 409 | "This request is already being processed" | Wait, then check status |
| Rule violation | 422 | The rule, stated plainly, with the value that failed | Change the input |
| Rate limited | 429 | "Too many attempts" with the wait time | Wait |
| Dependency down | 503 | "Payments are temporarily unavailable" | Retry, or return later; booking preserved |
| Unexpected | 500 | "Something went wrong" plus reference id | Retry, or contact support with the id |

Copy rules: no status codes on passenger screens, no stack traces anywhere, no blame, and no
promise the system cannot keep ("your seat is guaranteed" is forbidden).

### 6.5 Timeout and expiry UX

| Situation | What the passenger sees | What must not happen |
|---|---|---|
| Hold running | Persistent countdown with the exact expiry time; warning at a defined threshold before expiry | A silent expiry while the passenger is typing |
| Hold expired on submit | "Your reservation expired at HH:MM", seats may be gone, one action to restart with details preserved | Losing passenger records |
| Payment pending | "We are confirming your payment", last checked time, stated auto-check interval, reference id | A spinner with no end state |
| Payment timeout (CP-02) | "We did not receive confirmation in time", booking may still resolve, check again | Telling the passenger it failed when it may have succeeded |
| Session idle expiry | Warning before expiry with an option to stay signed in, where the policy allows | Losing a draft without warning |
| Gateway return without status | "Awaiting confirmation", never "confirmed" | Confirming from the browser return (FR-29) |
| Network loss during checkout | Offline banner, input preserved locally, retry on reconnect | Submitting twice on reconnect |

**UQ-03** asks whether a hold may be extended, and by how much. Until answered, the UI offers
no extension control and the countdown is authoritative.

### 6.6 Destructive and irreversible actions

| Action | Confirmation requirement |
|---|---|
| Cancel booking | Shows rule, deduction, refund amount, and timing; requires an explicit acknowledgement |
| Approve refund | Shows amount, passenger, and reason; separate from reject |
| Change a parameter | Shows old and new value, effective time, and affected requirements |
| Assign Admin role | Names the user and the elevated capability |
| Controlled repair | Before-and-after diff, mandatory reason |
| Sign out everywhere | States that all devices will be signed out |

---

## 7. Responsive behaviour

### 7.1 Breakpoints and grid

| Name | Width | Grid | Gutter | Primary use |
|---|---|---|---|---|
| Mobile | 360–639 px | 4 columns | 16 px | Phone, the constrained target of NFR-17 |
| Tablet | 640–1023 px | 8 columns | 24 px | Portrait tablet, small laptop windows |
| Desktop | 1024–1439 px | 12 columns | 24 px | Standard desktop |
| Wide | 1440 px and above | 12 columns, max content 1280 px | 32 px | Large desktop; content does not stretch to the edges |

Content is fluid between breakpoints. No horizontal scrolling on passenger pages at 360 px.

### 7.2 Surface adaptation

| Surface | Mobile | Tablet | Desktop |
|---|---|---|---|
| Header | Back plus title; bottom bar | Logo plus condensed links | Full header with account menu |
| Search form | Stacked fields, full width | Two columns, date and passengers paired | Single row with inline validation |
| Results | Cards, one per service; fare and availability pinned to the card footer | Two-column cards | Table-like rows with aligned times and fares |
| Filters and sort | Bottom sheet with applied-count badge | Inline row above results | Left column or toolbar |
| Journey detail | Stops collapsed by default | Stops visible | Stops and fare breakdown side by side |
| Seat map | Horizontally scrollable map with sticky legend and zoom; list view offered first on small screens | Map fits width, legend above | Full map with side summary panel |
| Checkout | One step per screen; sticky primary action; progress as "Step 2 of 4" | Same, wider | Two-column: form plus persistent order summary |
| Review | Summary stacked; total pinned at the bottom | Stacked | Summary plus fare panel |
| Ticket | Full-width card, code large, offline-friendly | Centred card | Card plus print and download actions |
| Account | List rows, bottom bar navigation | Two-column cards | Sidebar plus content |
| Back office | Drawer navigation; tables become stacked key-value cards | Collapsible icon sidebar; tables scroll horizontally | Fixed sidebar; dense tables with column priority |
| Inspection | Single input, large verdict, one-handed reach | Centred card | Centred card, keyboard-first |

### 7.3 Seat map strategy

| Concern | Decision |
|---|---|
| Small screens | Default to the list view ("Seat C1, window, ৳1,250"); map is opt-in |
| Map interaction | Tap or click to select; keyboard arrows move, space toggles; pinch or buttons to zoom |
| Scrolling | The map scrolls inside its own container; the page does not scroll horizontally |
| Legend | Sticky above the map; states use icon, text, and pattern, not colour alone |
| Selection summary | Sticky bar showing selected count and total, always reachable |
| Very large coaches | Virtualised rendering; the map never blocks the main thread for more than a frame |
| Unassigned seating (DQ-10) | The map is replaced by a class and remaining-count selector; no fake seat numbers |

### 7.4 Tables and density

| Rule | Detail |
|---|---|
| Column priority | Each table defines which columns survive at tablet and mobile; low-priority columns move into a detail row |
| Row action | The whole row is not a link in the back office; a named action avoids accidental navigation |
| Sticky header | Back-office tables keep the header visible while scrolling |
| Pagination | Server-side, with page size and total count; no infinite scroll in the back office |
| Empty and error | Rendered inside the table body, preserving the header |
| Numeric alignment | Right-aligned money, tabular figures for times and references |

### 7.5 Performance budget for the interface

| Budget | Target | Reason |
|---|---|---|
| Initial passenger page | Usable within the CP-09 target on a mid-range phone | NFR-02 |
| Search interaction | Feedback within 100 ms, results within CP-08 | NFR-01 |
| Layout shift | No visible shift for results, fare, or timer | Trust at payment |
| Images | No hero imagery on the booking path | Speed over decoration |
| Third-party scripts | None on checkout and payment handoff | Security and reliability |

---

## 8. Accessibility

**Standard:** WCAG 2.1 Level AA for the passenger interface (NFR-15). The back office targets
the same standard; where a dense data table cannot meet it, the exception is documented and
an accessible alternative is provided.

### 8.1 Structure and navigation

| Requirement | Implementation |
|---|---|
| Landmarks | `header`, `nav`, `main`, `footer`; one `h1` per page |
| Skip link | First focusable element: "Skip to main content" |
| Page titles | Unique and descriptive, including the booking reference where relevant |
| Heading order | No skipped levels; sections use headings, not styled paragraphs |
| Breadcrumbs | Back-office detail pages expose a breadcrumb list with `aria-current` |
| Current location | Navigation marks the active item with `aria-current="page"` |
| Focus on route change | Focus moves to the `h1` or the main region after client-side navigation, and the change is announced |

### 8.2 Keyboard and focus

| Requirement | Implementation |
|---|---|
| Full operability | Every action reachable and operable by keyboard, including the seat map |
| Focus visible | A 2 px outline with at least 3:1 contrast against the adjacent background; never removed without replacement |
| Focus order | Follows visual order; no positive `tabindex` |
| Modals and sheets | Focus trapped, Escape closes, focus returns to the trigger |
| Sticky elements | The sticky action bar never covers the focused field; scroll padding accounts for it |
| Shortcuts | None that conflict with assistive technology; any shortcut is documented and remappable |
| Target size | At least 44×44 px for touch targets, with adequate spacing |

### 8.3 Forms and errors

| Requirement | Implementation |
|---|---|
| Programmatic labels | Every input has a `<label for>`; placeholder is never the label |
| Required state | `required` plus a visible marker plus "required" in the accessible name |
| Instructions | Stated before the field, associated with `aria-describedby` |
| Error association | `aria-invalid` and `aria-describedby` pointing at the message |
| Error summary | At the top, focusable, listing each error as a link to its field |
| Status messages | Success and failure announced through a polite live region; blocking errors through an assertive one |
| Autocomplete | Correct tokens help users of assistive technology and password managers |
| Time limits | Any limit that can end a session is warned about, and the warning is announced |

### 8.4 Dynamic content

| Requirement | Implementation |
|---|---|
| Availability updates | Announced politely, never on every keystroke; a change is summarised ("2 seats became unavailable") |
| Hold countdown | Not announced every second; announced at defined milestones (start, warning, expired) |
| Payment polling | Status changes announced; the polling itself is silent |
| Seat selection | Selection change announced with seat id and new total |
| Search results | Result count announced once results render, with focus remaining in the form |
| Loading | `aria-busy` on the region, with a text status that is not a spinner alone |

### 8.5 Colour, contrast, and non-colour cues

| Element | Requirement |
|---|---|
| Text | 4.5:1 minimum; 3:1 for large text |
| Controls and boundaries | 3:1 against adjacent colour |
| Seat states | Available, selected, taken, held each use a distinct pattern or icon plus text in the legend; colour is never the only difference |
| Booking states | A text label always accompanies a coloured badge |
| Errors | An icon and text, not a red border alone |
| Focus | Visible against every surface it can appear on |
| Charts | Labelled data points and a table alternative for every chart in reports |

### 8.6 Seat map alternative

The map is the highest-risk component for accessibility. A parallel list view is a first-class
feature, not a fallback:

- Grouped by coach and class, with seat id, position (window, aisle, middle), and fare.
- A checkbox per seat with the same validation as the map.
- Keyboard operation identical in outcome to pointer operation.
- The list view is reachable from the map with a visible control, and the choice is remembered
  for the session.
- Screen-reader text states availability, not just the seat number.

### 8.7 Time limits

| Limit | Requirement |
|---|---|
| Hold expiry | The remaining time is visible in text and announced at milestones; the expiry time is absolute and timezone-labelled |
| Session idle | Warned before expiry; the warning is keyboard reachable and announced |
| Payment pending | The user is not forced to wait on one screen; status is retrievable later |
| Rate limiting | The wait time is stated in text and announced |
| Extensions | Only if UQ-03 is answered to permit them; otherwise the limit is stated up front |

### 8.8 Documents and tickets

| Concern | Requirement |
|---|---|
| Ticket format (DQ-07) | If a PDF is issued, it must be tagged and readable in order; if an image, a text alternative must carry the same data |
| Code presentation | The verification code is text, not only a barcode; a barcode may be additional |
| Email | The ticket email must be readable as plain text with the same information |
| Download | The file name includes the booking reference; the link has an accessible name that says what will download |

### 8.9 Motion, zoom, and reflow

| Requirement | Implementation |
|---|---|
| Reduced motion | Honour `prefers-reduced-motion`; no essential information is conveyed by animation |
| Motion allowance | Entrance, hover, and state feedback only, using the `design-system.md` §7 tokens; no looping or attention-seeking motion outside the hero |
| Booking-path motion | Only functional feedback (seat hover, press, and selected state, alert entrance, selected-seat chips); motion never delays or gates a form, seat selection, hold, payment, or confirmation |
| Money and timers | Price, fare, and hold-timer digits change in place and are never animated |
| Zoom | Usable at 200% without loss of content or function |
| Reflow | No two-dimensional scrolling at 320 CSS px for passenger content |
| Orientation | Both orientations supported; no orientation lock |
| Contrast modes | Forced-colours mode does not hide seat states or focus |
| Text spacing | Content survives increased line height and letter spacing without clipping |

### 8.10 Language and content

| Requirement | Implementation |
|---|---|
| Language | `lang` set per page and per inline language change |
| Translation | All passenger strings from CP-16, with no untranslated fallback visible (NFR-16) |
| Plain language | Short sentences, active voice, no internal jargon such as "idempotent" or "IPN" |
| Abbreviations | Expanded on first use; station codes always paired with the station name |
| Errors | Say what to do, not only what went wrong |

### 8.11 Verification

| Activity | When |
|---|---|
| Automated checks | Axe or equivalent in continuous integration on key pages |
| Keyboard-only pass | Every journey, every release |
| Screen-reader pass | Search, seat selection, payment status, ticket, cancellation; NVDA and VoiceOver |
| Zoom and reflow | 200% zoom and 320 px width on every passenger page |
| Contrast audit | Design tokens and every state variant |
| Assisted testing | At least one session with a screen-reader user before launch |

---

## 9. Low-fidelity wireframes

Wireframes show structure, hierarchy, and state placement. They are not visual design.

### 9.1 W-01 — Home and search

```text
┌──────────────────────────────────────────────────────────────────────┐
│ RAILWAY       Search   My bookings   Help              [ Sign in ]   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   Book a train journey                                               │
│   Times, seats, and fares for services across the network.           │
│                                                                      │
│   ┌────────────────────────────────────────────────────────────────┐ │
│   │ From            To              Date            Passengers     │ │
│   │ [ Dhaka      ▾] [ Chattogram ▾] [ 29 Nov 2026 ] [ 1      ▾ ]   │ │
│   │                                                                │ │
│   │ Class:  ( Any )  ( AC Chair )  ( AC Berth )  ( Shovan )        │ │
│   │                                                                │ │
│   │                          [ Search trains → ]                   │ │
│   └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│   ┌────────────────────────────────────────────────────────────────┐ │
│   │ You have a reservation held until 14:32                        │ │
│   │ Dhaka → Chattogram · 29 Nov · 2 passengers    [ Continue → ]   │ │
│   └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│   Popular journeys            Why book here                          │
│   Dhaka → Sylhet             · Live availability at reservation      │
│   Dhaka → Cox's Bazar        · Server-verified fares                 │
│   Chattogram → Dhaka         · Ticket by email and account           │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ Search · My bookings · Help · Terms · Privacy                        │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Header | Navigation and session state |
| Search panel | The only primary action on the page |
| Resume banner | Recovers an abandoned hold; absent when none exists |
| Secondary content | Discovery only; never competes with the search panel |

### 9.2 W-02 — Search results

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  Dhaka → Chattogram    Sat 29 Nov 2026    1 passenger   [ Edit ]   │
├──────────────────────────────────────────────────────────────────────┤
│ 4 services        Sort: [ Departure ▾ ]     Class: [ All ▾ ]         │
├──────────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ 07:30 → 12:10   4h 40m   Direct      Subarna Express   ৳1,250    │ │
│ │ Dhaka ────────────────────────────── Chattogram                  │ │
│ │ AC Chair  12 seats    AC Berth  4 seats   Shovan  Sold out       │ │
│ │                                          [ Select  → ]           │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ 09:15 → 14:05   4h 50m   3 stops     Turna Express     ৳1,050    │ │
│ │ Dhaka ── Comilla ── Feni ─────────── Chattogram                  │ │
│ │ AC Chair  2 seats     Shovan  28 seats                           │ │
│ │                                          [ Select  → ]           │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ 16:40 → 21:30   4h 50m   Direct      Mohanagar Provati  Sold out │ │
│ │ All classes unavailable on this date                             │ │
│ │                                          [ View details ]        │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│ Availability checked at 14:05. Seats are confirmed when you reserve. │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Journey bar | Confirms what is being searched; Edit returns to the form with values |
| Toolbar | Sort and filter, applied immediately, reflected in the URL |
| Result card | One service; times aligned, duration, changes, classes, lowest fare |
| Sold-out card | Remains visible and marked, never silently removed (FR-05) |
| Freshness note | States that availability is advisory |

### 9.3 W-03 — Journey detail

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  Results          Subarna Express · 07:30 → 12:10 · Sat 29 Nov     │
├──────────────────────────────────────────────────────────────────────┤
│ Stops                                                                │
│  07:30  Dhaka            Platform 3                                  │
│  09:05  Comilla          2 min                                       │
│  10:40  Feni             3 min                                       │
│  12:10  Chattogram       Platform 1                                  │
│                                                                      │
│ Choose a class                                                       │
│ ┌───────────────────────────────┬──────────────────────────────────┐ │
│ │ (•) AC Chair      12 available│  Fare breakdown                  │ │
│ │     ৳1,250 per passenger      │  Base fare         ৳1,100        │ │
│ │                               │  Reservation fee     ৳100        │ │
│ │ ( ) AC Berth       4 available│  VAT                 ৳50         │ │
│ │     ৳1,800 per passenger      │  ─────────────────────────       │ │
│ │                               │  Total per passenger ৳1,250      │ │
│ │ ( ) Shovan        Sold out    │                                  │ │
│ │                               │  [ Continue to seats → ]         │ │
│ └───────────────────────────────┴──────────────────────────────────┘ │
│                                                                      │
│ Fare shown includes all charges. Availability checked at 14:06.      │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Stop list | Journey comprehension; platform where known |
| Class selector | The single decision on this page |
| Fare panel | Breakdown before commitment; no hidden charge appears later |
| Primary action | Disabled until an available class is chosen |

### 9.4 W-04 — Seat selection

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  Journey     Step 2 of 4 · Choose seats                            │
│ Dhaka → Chattogram · Sat 29 Nov · AC Chair · 2 passengers            │
├──────────────────────────────────────────────────────────────────────┤
│ Legend:  [ ] available   [x] selected   [–] taken   [~] held         │
│ View:  ( Map )  ( List )                                             │
│                                                                      │
│ Coach C                                                              │
│        A     B     C        aisle        D     E     F               │
 │  1   [ ]   [ ]   [x]         ||        [ ]   [ ]   [–]              │
 │  2   [ ]   [x]   [ ]         ||        [ ]   [–]   [ ]              │
 │  3   [ ]   [ ]   [ ]         ||        [ ]   [ ]   [ ]              │
 │  4   [–]   [ ]   [ ]         ||        [ ]   [ ]   [ ]              │
│                                                                      │
│ Coach D  ›                                                           │
├──────────────────────────────────────────────────────────────────────┤
│ Selected 2 of 2:  C1, B2                    Total  ৳2,500            │
│ [ Continue to passenger details → ]                                  │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Step indicator | Position in checkout, not a decorative progress bar |
| Legend | Text and pattern, not colour alone |
| Map | Selection only; no claim is made until review |
| Sticky summary | Selected count, total, and the primary action always visible |
| List view | Equal-status alternative for accessibility and small screens |

### 9.5 W-05 — Passenger details

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  Seats      Step 3 of 4 · Passenger details                        │
├──────────────────────────────────────────────────────────────────────┤
│ Passenger 1                                          Seat C1         │
│   Full name *            [                                      ]    │
│   Date of birth *        [ 01 / 01 / 1990        ]                   │
│   Gender *               [ Select                 ▾]                 │
│   Identity document      [ Select type            ▾]  (if required)  │
│   Document number        [ ••••••••               ]                  │
│                                                                      │
│ Passenger 2                                          Seat B2         │
│   [ Same fields ]                                                    │
│                                                                      │
│ Contact details                                                      │
│   Contact name *         [                                      ]    │
│   Email *                [                                      ]    │
│   Phone                  [                                      ]    │
│   Language               [ English                ▾]                 │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ 2 passengers · ৳2,500                       [ Continue to review → ] │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Passenger block | One traveller per block, numbered, with the seat visible |
| Contact block | Where the ticket and updates go |
| Sticky summary | Count and total, unchanged from the previous step |
| Validation | Inline per field; summary at the top on submit |

### 9.6 W-06 — Review and hold

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  Details      Step 4 of 4 · Review                                 │
├──────────────────────────────────────────────────────────────────────┤
│ Journey                                                              │
│   Subarna Express · Sat 29 Nov 2026 · 07:30 → 12:10                  │
│   Dhaka → Chattogram · AC Chair                                      │
│                                                    [ Change ]        │
│                                                                      │
│ Passengers                                                           │
│   1. Rahim Uddin        Seat C1       ৳1,250                         │
│   2. Karim Uddin        Seat B2       ৳1,250                         │
│                                                    [ Change ]        │
│                                                                      │
│ Fare                                                                 │
│   Base fare (2 × ৳1,100)              ৳2,200                         │
│   Reservation fee (2 × ৳100)            ৳200                         │
│   VAT (2 × ৳50)                         ৳100                         │
│   ───────────────────────────────────────────                        │
│   Total                                ৳2,500                        │
│                                                                      │
│ Before you pay                                                       │
│   · Your seats are held for 10 minutes once you continue.            │
│   · Cancellation rules: see the policy that applies to this fare.    │
│   · Payment is handled by SSLCommerz; we never see your card data.   │
│                                                                      │
│ [ ] I have read the fare rules and cancellation policy               │
│                                                                      │
│                          [ Confirm and pay → ]                       │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Journey and passenger summary | Read-only confirmation with a route back to change |
| Fare | The same breakdown as the detail page, totalled |
| Rules | Stated before commitment; the hold duration comes from CP-01 |
| Consent | One checkbox, required; not pre-checked |
| Primary action | Creates the hold and starts payment |

### 9.7 W-07 — Payment pending and status

```text
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│                        Awaiting confirmation                         │
│                                                                      │
│   We have received your payment details and are confirming the       │
│   transaction with SSLCommerz. This usually takes a few seconds.     │
│                                                                      │
│   Booking      RM-7K4Q2P                                             │
│   Amount       ৳2,500                                                │
│   Status       Checking · last checked 14:32:10                      │
│                                                                      │
│   You can close this page. Your booking will be confirmed by email.  │
│                                                                      │
│   [ Check again ]        [ View booking ]                            │
│                                                                      │
│   Reference for support: pay_01J8X4C2                                │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Verdict | Honest state; never "confirmed" before verification |
| Facts | Reference, amount, last check time |
| Actions | Manual check and booking view; no second payment form |
| Support id | The correlation id an Operator can search |

### 9.8 W-08 — Ticket

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ←  My bookings                                                       │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  CONFIRMED                                  RM-7K4Q2P          │  │
│  │                                                                │  │
│  │  Rahim Uddin                                                   │  │
│  │  Subarna Express                                               │  │
│  │  Sat 29 Nov 2026 · 07:30                                       │  │
│  │  Dhaka → Chattogram                                            │  │
│  │  Coach C · Seat C1 · AC Chair                                  │  │
│  │                                                                │  │
│  │        ███ ██ █ ████ █ ██ ███   (verification code)            │  │
│  │        RM7K-4Q2P-9X3F                                          │  │
│  │                                                                │  │
│  │  Present this code with a photo ID at boarding.                │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  [ Download ]   [ Print ]   [ Email again ]   [ Cancel booking ]     │
│                                                                      │
  │  Ticket 1 of 2 · Passenger 2 →                                     │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| State and reference | Unambiguous; matches the back office exactly |
| Journey block | The facts needed at a gate, in reading order |
| Code | Text plus machine-readable form; never only an image |
| Actions | Retrieve, re-send, cancel; availability of cancel depends on CP-05 |
| Pager | One ticket per passenger, clearly counted |

### 9.9 W-09 — Back-office booking search

```text
┌───────────────┬──────────────────────────────────────────────────────┐
│ RAILWAY OPS   │ Bookings                                             │
│               │                                                      │
│ Overview      │ [ Reference, email, or phone        ]  [ Search ]    │
│ Bookings    ◀ │                                                      │
│  All bookings │ State [ Any ▾]  Travel date [ 29 Nov – 29 Nov ]      │
│  Deliveries   │                                                      │
│  Reconcil.    │ 42 results                                           │
│ Reports       │ ┌──────────────────────────────────────────────────┐ │
│ Audit         │ │ Ref       Purchaser        Route      Date  State│ │
│               │ │ RM-7K4Q2P rahim@exampl... Dhaka→CTG  29 Nov Conf.│ │
│               │ │ RM-7K4Q2Q karim@exampl... Dhaka→CTG  29 Nov Pend.│ │
│               │ │ RM-7K4Q2R n/a              Dhaka→SYL  29 Nov Fail│ │
│               │ └──────────────────────────────────────────────────┘ │
│               │ Page 1 of 3                    [ Export CSV ]        │
└───────────────┴──────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Sidebar | Role-reduced navigation with the current section marked |
| Search | One field that accepts three identifier types |
| Filters | State and date; applied to the query, not client-side only |
| Table | Column priority; row opens the detail page via a named action |
| Export | Separate from viewing; respects the same filters |

### 9.10 W-10 — Booking detail and repair

```text
┌───────────────┬──────────────────────────────────────────────────────┐
│ RAILWAY OPS   │ Bookings / RM-7K4Q2Q                                 │
│               │                                                      │
│ Overview      │ RM-7K4Q2Q        Payment pending · 6 min             │
│ Bookings    ◀ │ Purchaser  karim@example.com                         │
│  All bookings │ Travel     29 Nov 2026 · Dhaka → Chattogram          │
│  Deliveries  │ Total      ৳2,500                                     │
│  Reconcil.    │                                                      │
│ Reports       │ [ Payments ] [ Tickets ] [ Deliveries ] [ History ]  │
│ Audit         │                                                      │
│               │ Payment attempt  pay_01J8X4C2                        │
│               │   State        Pending                               │
│               │   Gateway      VALID · amount ৳2,500 · 14:31:58      │
│               │   Last checked 14:32:10                              │
│               │                                                      │
│               │ Actions                                              │
│               │   [ Re-send ticket ]  (disabled until confirmed)     │
│               │   [ Controlled repair ▾ ]                            │
│               │   [ View audit trail ]                               │
└───────────────┴──────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Header | Identity, state, and age of the problem |
| Tabs | Payments, tickets, deliveries, history; no hidden sections |
| Evidence | Gateway validation result read-only (FR-74) |
| Actions | Only what the role may do, with reasons captured |

### 9.11 W-11 — Inspection result

```text
┌──────────────────────────────────────────────────────────────────────┐
│  Scan ticket                                      Service 701        │
│  [ Enter or scan code                    ]  [ Validate ]             │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│      ✓  VALID                                                        │
│                                                                      │
│      Rahim Uddin                                                     │
│      Dhaka → Chattogram · Sat 29 Nov · 07:30                         │
│      Coach C · Seat C1 · AC Chair                                    │
│                                                                      │
│      Not yet boarded                                                 │
│                                                                      │
│      [ Record boarding ]                                             │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│  Recent:  RM7K-4Q2P-9X3F  Valid  14:31                               │
└──────────────────────────────────────────────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Input | Focused on load; works with a scanner as a keyboard |
| Verdict | One word, large, with icon and colour |
| Facts | Only what RQ-04 permits |
| Action | Boarding only if RQ-03 requires it |
| Recent list | Continuity between passengers, not a history browser |

### 9.12 W-12 — Mobile search results

```text
┌──────────────────────────────┐
│ ←  Dhaka → Chattogram        │
│    Sat 29 Nov · 1 passenger  │
├──────────────────────────────┤
│ Sort [ Departure ▾ ]  Filters│
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ 07:30 → 12:10   4h 40m   │ │
│ │ Subarna Express          │ │
│ │ Direct                   │ │
│ │ AC Chair  12 seats       │ │
│ │ from ৳1,250              │ │
│ │        [ Select → ]      │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 09:15 → 14:05   4h 50m   │ │
│ │ Turna Express            │ │
│ │ 3 stops                  │ │
│ │ AC Chair  2 seats        │ │
│ │ from ৳1,050              │ │
│ │        [ Select → ]      │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ ⌂ Home ⌕ Search ▤ Trips ◍ Me │
└──────────────────────────────┘
```

| Region | Responsibility |
|---|---|
| Compact journey bar | Context without a full form |
| Card | One service per card; time, duration, changes, availability, fare |
| Action | Full-width within the card, thumb reachable |
| Bottom bar | Persistent navigation, never obscured by the action |

---

## 10. Component and content patterns

### 10.1 Component inventory

| Component | Used on | Variants | Notes |
|---|---|---|---|
| Journey search bar | P-01, P-02 | Full, compact | Compact version keeps all values editable |
| Service card | P-02, mobile | Available, sold out, cancelled | Sold out is a state, not an omission |
| Class selector | P-03 | Radio cards | Fare and availability per class |
| Seat map | P-04 | Assigned, unassigned | List view is an equal alternative |
| Step indicator | P-04…P-06 | 4 steps | Text plus position, not colour alone |
| Hold timer | P-06…P-08 | Running, warning, expired | Absolute expiry time always available |
| Fare breakdown | P-03, P-06, P-09 | Compact, full | Same numbers everywhere |
| Booking state badge | P-08, P-09, P-18, P-26 | 10 states | Text plus colour; passenger label, not internal name |
| Ticket card | P-09 | Screen, print | Code as text |
| Data table | Back office | Standard, compact, card-on-mobile | Column priority defined per table |
| Exception tile | P-24 | Count, oldest, error | Links to a filtered list |
| Audit entry | P-26, P-32 | Compact, expanded | Before and after, actor, reason |
| Confirmation dialog | All destructive actions | Standard, typed confirmation | Names the object and consequence |
| Empty state | All lists | First-use, no-results, filtered-out | Each has a different action |
| Error panel | All | Inline, page, blocking | Always includes a next action |

### 10.2 Microcopy rules

| Rule | Example |
|---|---|
| Name the thing | "Seat C1 was just taken" not "An error occurred" |
| State the consequence | "Cancelling releases both seats and refunds ৳2,000" |
| Give the next action | "Choose another seat" not "Try again" |
| No false certainty | "Availability is checked when you reserve" |
| No internal vocabulary | "Awaiting confirmation" not "PaymentPending" |
| Time is absolute and local | "Held until 14:32 (GMT+6)" |
| Money always has a currency | "৳2,500" not "2500" |
| Errors do not blame | "We could not confirm your payment" not "You entered something wrong" |

### 10.3 Passenger-facing state vocabulary

| Internal state | Passenger label | Tone |
|---|---|---|
| Draft | Not started | Neutral |
| Held | Reserved — awaiting payment | Informative, with expiry |
| PaymentPending | Awaiting confirmation | Informative, with last check |
| Confirmed | Confirmed | Positive |
| Failed | Payment failed | Negative, with retry where possible |
| Expired | Reservation expired | Neutral, with restart |
| Cancelled | Cancelled | Neutral, with refund state |
| PartiallyRefunded | Partially cancelled | Neutral, with remaining passengers |
| Refunded | Refunded | Positive |
| Abandoned | Not completed | Neutral, usually not shown |

The back office shows the internal state **and** the passenger label, so a support
conversation and the screen agree.

### 10.4 Component library (shadcn/ui)

The interface is built on **shadcn/ui** (latest stable release) with its underlying **Radix
primitives** and **Tailwind CSS** design tokens. The product does not maintain a private component
package; screens compose shadcn components and a small set of product-specific components built on
the same tokens.

**Design decision:** the component library is **shadcn/ui**. Status **F** — consistent with the
approved frontend direction and the fastest path to a coherent, accessible component base without a
bespoke kit.

| Choice | Decision | Status |
|---|---|---|
| Library | shadcn/ui components + Radix primitives + Tailwind design tokens | F |
| Product-specific components | Allowed; must be built from the design tokens and pass through the accessibility patterns in §8 | F |
| Version pinning | Pin the shadcn/ui major version and Tailwind version at implementation planning; never mix major versions | F |

#### 10.4.1 Adoption map — design component to shadcn/ui component

| Design component (from §10.1) | shadcn/ui component | State coverage | Notes |
|---|---|---|---|
| Journey search bar | `Command` + `Input` | Idle, loading, empty, success | `Command` (cmdk) powers the station quick-pick; the compact passenger-desktop layout is custom, composed from these primitives |
| Service card | `Card` + `Badge` | Available, sold out, cancelled | Sold out and cancelled are content states within one card; never a different component |
| Class selector | `RadioGroup` + `Card` | Available, unavailable, fare missing | Options carry fare and availability; fare-missing classes are omitted per the P-03 state matrix |
| Fare breakdown | `Card` + tabular layout | Compact, full | Money right-aligned with tabular figures; identical numbers on fare, review, and ticket screens |
| Booking state badge | `Badge` | All ten states | Text plus colour; passenger label from §6.3, never the internal state alone |
| Ticket card | `Card` | Screen, print | Code rendered as text; print variant via print stylesheet |
| Data table (back office) | `Table` | Standard, compact, card-on-mobile | Column priority from §7.4 |
| Exception tile | `Card` | Count, oldest, error | Links to a filtered list |
| Confirmation dialog | `AlertDialog` | Standard, typed | §6.6 destructive and irreversible actions |
| Empty state | Custom (Card + tokens) | First-use, no-results, filtered-out | No shadcn primitive exists; composed per §6.2 |
| Error panel | Custom (Card, Badge, Alert) | Inline, page, blocking | Always includes a next action; §6.4 |

Components considered and deliberately not used: `Dialog`, `DropdownMenu`, `Tabs`, `Toast`,
`Skeleton`, `Progress`, and chart components. Where a screen needs one of these, the product
component is composed from shadcn tokens/primitives; nothing is hand-rolled outside that boundary.

#### 10.4.2 Product-specific components built on shadcn primitives and tokens

| Product component | Built from | Behaviour enforced |
|---|---|---|
| Seat map | Design tokens + custom map renderer | §7.3, §8.6; tap/click and keyboard selection, scroll and zoom containment, list-view alternative |
| Hold timer / countdown | Design tokens + custom | §6.5, §8.7; absolute expiry time, warning threshold, no silent expiry |
| Step indicator | Design tokens + custom | §6.2, §8.3; text plus position, not colour alone |
| Ticket code presentation | Design tokens + custom | §8.8; code as text, offline-friendly, screen and print |
| Audit entry | Design tokens + custom | §6.2; compact and expanded views |

#### 10.4.3 Composition rules

1. **Accessibility first:** Radix primitives own focus management and ARIA state; custom wrappers
   must not override ARIA or focus behaviour, and must still meet WCAG 2.1 AA (§8).
2. **States stay expressible:** shadcn variants express only what the primitive supports. Complex
   states (held, expired, partially refunded, sold out) are composed around shadcn primitives
   (Card, Badge) while preserving text-plus-non-colour cues (§8.5).
3. **Responsiveness is the screen's responsibility:** shadcn components are not automatically
   responsive; every adapted layout follows §7 surface adaptation.
4. **Money and time:** tabular figures for times/money (§10.2), currency always shown, absolute
   expiry times.
5. **Motion:** no decorative motion on the booking path; transitions, where used, come from design
   tokens.

#### 10.4.4 Deferred decisions

- Dark mode: deferred; the token set is light-first for v1.
- Icon set: shadcn defaults acceptable for v1; icons must stay paired with text for seat states
  (§8.5).
- Chart components for back-office reports: no component assumed until M6; a chart primitive will
  be evaluated then.

---

## 11. Traceability

### 11.1 Page to requirement and use case

| Page | Requirements | Use case | Status |
|---|---|---|---|
| P-01, P-02, P-03 | FR-01…FR-07 | UC-P-01 | F |
| P-04 | FR-18, FR-19 | UC-P-03 | C (DQ-10) |
| P-05, P-06 | FR-13…FR-26 | UC-P-03 | F |
| P-07, P-08 | FR-27…FR-39 | UC-P-04 | F |
| P-09 | FR-40…FR-45 | UC-P-05 | B (DQ-07) |
| P-10 | FR-46…FR-53 | UC-P-06 | B (DQ-08, DQ-13) |
| P-11 | FR-08, FR-44 | UC-P-02, UC-P-05 | C (DQ-16) |
| P-12…P-16 | FR-09…FR-11 | UC-P-02 | F |
| P-17…P-20 | FR-12, FR-78 | UC-P-07 | F |
| P-24…P-26 | FR-61, FR-71, FR-73, FR-74 | UC-A-02 | F |
| P-27, P-28 | FR-65, FR-77 | UC-A-02 | C (DQ-13) |
| P-29 | FR-67 | UC-A-04 | F |
| P-30 | FR-57, FR-58, FR-72 | UC-A-02 | F |
| P-31, P-32 | FR-66, FR-68, FR-69 | UC-A-04 | F |
| P-33…P-38 | FR-62…FR-64 | UC-A-01 | C (DQ-23) |
| P-39, P-40 | FR-70, FR-76, FR-79 | UC-A-03 | F |
| P-41…P-44 | FR-41, FR-43; no inspector FR | UC-T-01, UC-T-02 | B (RQ-01) |

### 11.2 Coverage gaps exposed by this design

| Gap | What the UX cannot specify | Reference |
|---|---|---|
| No requirement for boarding or inspection | P-41…P-44 have no requirement behind them | G-02, G-03, RQ-01 |
| No modification flow | P-26 and P-10 can only cancel and rebook | G-04 |
| No waitlist or sold-out action | P-02 offers no "notify me" or waitlist affordance | G-10 |
| No notification preferences | P-19 shows language only | G-12 |
| No account deletion | P-19 and P-20 have no erasure action | G-07 |
| No chargeback surface | P-26 has no dispute state | G-06 |
| No inspector device or shift model | P-41 cannot say how the inspector is authenticated | G-11, RQ-02 |

---

## 12. Decisions and open questions

### 12.1 UX decisions taken in this document

These are reversible design choices, recorded so they can be challenged in review.

| ID | Decision | Rationale | Reversible? |
|---|---|---|---|
| UXD-01 | One back-office application under `/admin` for Operator and Admin | Shared screens; permission-gated actions; avoids drift | Yes, with route aliases |
| UXD-02 | Checkout is four steps: seats, details, review, payment | One decision per screen; each step is refresh-safe | Yes |
| UXD-03 | Seat map defaults to list view on mobile | Small viewports make a map unusable and inaccessible | Yes |
| UXD-04 | Payment status is a page, not a modal | It must survive refresh, email, and a closed tab | No |
| UXD-05 | No card fields anywhere in the product | Keeps the merchant out of cardholder-data scope (NFR-10) | No |
| UXD-06 | Internal state names are never shown to passengers | Prevents support conversations that contradict the screen | Yes |
| UXD-07 | Guest lookup requires reference plus contact detail | Reference alone is guessable and not an authorisation | No |
| UXD-08 | Hold countdown is always visible during checkout | Time is the main cause of failed payment attempts | Yes |
| UXD-09 | Back-office tables paginate; no infinite scroll | Operators need position and reproducibility | Yes |
| UXD-10 | Every blocking error shows a correlation id | Makes support actionable without exposing internals | No |
| UXD-11 | Checkout is scoped to an opaque draft id, not a service id | Two tabs cannot share a passenger set, and the URL exposes no service or personal data | Yes |

### 12.2 Unresolved UX decisions

| ID | Question | Why it matters | Depends on |
|---|---|---|---|
| UQ-01 | Is the Ticket Inspector a fourth role, an Operator permission, or external? | Determines whether P-41…P-44 exist, and their navigation | RQ-01 |
| UQ-02 | Is ticket validation in-product at all, and is offline validation allowed? | Decides the whole inspection surface and its failure states | RQ-02, RQ-06 |
| UQ-03 | May a hold be extended, and by how much? | Changes the countdown, the warning, and the expired state | CP-01, DQ-06 |
| UQ-04 | What passenger data may an inspector see? | Sets the content of P-42 and the privacy notice | RQ-04 |
| UQ-05 | Is boarding recorded, and does it block reuse? | Adds a state and an action to P-42 and P-09 | RQ-03, G-02 |
| UQ-06 | Does an inspector get a manifest and a shift assignment? | Enables P-43 and binds the session to a service | RQ-05, G-11 |
| UQ-07 | What is the ticket artefact: PDF, wallet pass, SMS, in-app only? | Changes P-09 layout, email content, and accessibility work | DQ-07, CP-17 |
| UQ-08 | Is guest booking allowed, and is lookup by reference plus phone or email? | Changes P-11, P-13 placement, and the post-purchase account prompt | DQ-16, DQ-22 |
| UQ-09 | Are seats assigned, and can passengers choose them? | Decides whether P-04 is a map, a preference, or absent | DQ-10 |
| UQ-10 | Is partial cancellation permitted? | Adds per-passenger selection to P-10 | DQ-08, FR-49 |
| UQ-11 | Is the refund executed by API or manually by an Admin? | Changes P-10 copy and the P-27 queue | DQ-13 |
| UQ-12 | What happens when payment succeeds after the hold expires? | Decides the P-08 late-success state and whether a re-claim action exists | DQ-15 |
| UQ-13 | Which languages must ship, and is right-to-left required? | Affects layout mirroring, form width, and every string | CP-16, DQ-19 |
| UQ-14 | Is there a support channel in-product, and what is its SLA? | Decides whether P-21 and error pages offer chat, phone, or email | DQ-27 |
| UQ-15 | Are identity documents required at booking, and which types? | Adds or removes fields in F-05 and P-42 | DQ-17 |
| UQ-16 | Which back-office functions are in v1? | Decides whether P-33…P-38 ship at all | DQ-23, DQ-05 |
| UQ-17 | Is there a waitlist or sold-out notification? | Adds an affordance to P-02 and a new state | DQ-09, G-10 |
| UQ-18 | What is the maximum passengers per booking, and is there a purchase limit? | Sets the stepper bound and the limit message | CP-03, CP-04 |
| UQ-19 | Must the ticket be printable, and on what paper size? | Changes P-09 print layout | DQ-07 |
| UQ-20 | Are return and multi-leg journeys in v1? | Adds a journey type to F-01 and a leg model to P-03 | DQ-05, FR-02 |

### 12.3 What is deliberately not designed yet

| Area | Reason |
|---|---|
| Waitlist and sold-out alerts | No requirement, no policy (G-10, DQ-09) |
| Ticket modification and rebooking | No requirement (G-04) |
| Chargeback and dispute handling | No requirement (G-06) |
| Account deletion and data-subject requests | No requirement (G-07) |
| Notification preference centre | No requirement (G-12) |
| Inspector device provisioning | No requirement (G-11) |
| Marketing, loyalty, and promotions | Out of scope; no requirement |

---

## 13. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial UX structure: navigation for three roles plus conditional inspection, 44 pages and routes, page responsibilities, 8 journeys, 19 forms, state model, responsive and accessibility specifications, 12 wireframes, 11 design decisions, 20 open UX questions | Product Design |
| 0.2 | 2026-11-30 | Added §10.4 Component library: adoption map of design components to shadcn/ui components, product-specific components, composition rules, deferred items; scope note clarified | Product Design |
| 0.3 | 2026-12-07 | Registered P-45 `/about` in the public page register at the owner's request; status stays provisional pending formal approval | Frontend |
| 0.4 | 2026-12-07 | §8.9 records the motion allowance: entrance and state feedback only, functional feedback permitted on the booking path, money and timer digits never animated | Frontend |
| 0.5 | 2026-12-08 | F-07 adds the travel-date input to P-04: required, defaults from the scheduled departure date or today, rejects past dates, and reloads date-scoped availability while clearing the selection | Frontend |
