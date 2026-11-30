# Use Cases — Railway Ticket Booking System

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-30
**Prepared by:** Senior Business Analyst
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1, `06-ux-design.md` v0.2, `07-system-architecture.md` v0.2

---

## 0. Document control

### 0.1 Purpose

This document defines the detailed use cases for the major features of the Railway Ticket Booking System. Each use case describes one feature of the booking lifecycle, the administration and operations work, or the ticket inspection work, using a fixed field set.

### 0.2 Scope and non-goals

In scope: detailed use cases for the major features — passenger booking lifecycle, administration and operations, and ticket inspection.

Not in scope: test scenarios (see `11-testing-strategy.md`), release planning (see `12-implementation-roadmap.md`), and detailed screen behaviour (see `06-ux-design.md`).

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement, acceptance criterion, or business rule. |
| **C** | Conditional — applies only when a decision resolves a dependency. |
| **B** | Blocked — cannot be finalised until a decision is answered. |

### 0.4 Conventions

- Use case identifiers follow the convention already used in `03-user-stories.md`: `UC-P-01` for passenger use cases, `UC-A-01` for administration and operations use cases, and `UC-T-01` for ticket inspector use cases.
- Success scenarios are written from the workflow steps in `05-workflows-and-edge-cases.md` (WF-01 through WF-11) and the requirement intent in `02-requirements.md`.
- A behaviour that is not fixed by an approved source is written as pending or as a decision reference (`DQ`, `RQ`, or `CP`), never as an invented constant.

---

## 1. Use case format

Every use case in this document uses the following fields:

| Field | Content |
|---|---|
| **Use Case ID** | Stable identifier, for example `UC-P-01`. |
| **Name** | Short, business-facing name of the use case. |
| **Primary actor** | The actor who initiates the use case. |
| **Preconditions** | The state that must hold before the use case can start. |
| **Trigger** | The event or action that starts the use case. |
| **Main success scenario** | Ordered, numbered steps that lead to successful completion. |
| **Alternative flows** | Table of alternative paths: ID, Condition, Behaviour. |
| **Exception flows** | Table of failure paths: ID, Condition, Required behaviour. |
| **Postconditions** | The state that must hold after success, or the state that must hold after a handled failure. |

---

## 2. Use case catalogue

### 2.1 Passenger use cases

#### UC-P-01 — Search for a journey

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-01 |
| **Name** | Search for an available journey |
| **Primary actor** | Passenger |
| **Preconditions** | Station list and service schedules are available and current; the authoritative inventory source (DQ-02) is reachable; the travel date is within the bookable horizon. |
| **Trigger** | The passenger submits an origin, a destination, and a travel date. |
| **Main success scenario** | 1. The passenger enters origin, destination, and travel date. 2. The system validates that origin and destination differ and are known stations, and that the date is within the permitted horizon. 3. The system queries the inventory source for services on that date. 4. The system returns each service with identifier, operator, times, duration, classes, availability state, and lowest fare per class (FR-03). 5. The passenger opens a service and sees stops, leg durations, and the fare breakdown (FR-07). 6. The passenger selects a service and class and continues to the booking step (UC-P-03). |
| **Alternative flows** | See the alternative flows table below. |
| **Exception flows** | See the exception flows table below. |
| **Postconditions** | The journey results are presented with authoritative availability; sold-out classes are visible but not selectable; no stale availability is presented as live. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | No service operates on the requested route or date | Show an explicit no-services message and suggest the nearest dates with services; do not show an error page. |
| A2 | Some classes are sold out | Show the service with per-class availability; sold-out classes are visible but not selectable (FR-05, AC-02). |
| A3 | The passenger searches a return or multi-leg journey | If DQ-05 excludes it, show "not supported" rather than an error (FR-02). |
| A4 | The passenger changes the date | Re-run the search and discard the previous result set. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The inventory source is unreachable | Show a clear availability-unavailable state, offer retry, and do not present cached availability as live. |
| F2 | Inventory data is older than CP-07 | Do not present the result as live; refresh or state that data is delayed. |
| F3 | The station is invalid or unknown | Reject with a field-level message; do not submit the query. |
| F4 | The date is outside the bookable horizon | Explain the permitted range. |

**Postconditions:** The passenger sees services with authoritative availability and can select a service and class.

#### UC-P-02 — Create an account or continue as guest

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-02 |
| **Name** | Create an account or continue as guest |
| **Primary actor** | Passenger |
| **Preconditions** | DQ-16 has been answered for guest booking; email delivery is operational for verification and reset messages. |
| **Trigger** | The passenger chooses to register, continue as guest, or sign in. |
| **Main success scenario** | 1. The passenger chooses to continue as guest or register. 2. For registration, the passenger supplies email and password; the system validates format and strength and sends a verification message. 3. The passenger verifies the address and is signed in. 4. The passenger adds one or more travellers with name, age or date of birth, gender, and contact reference (FR-13). 5. The system validates each traveller record and marks the booking ready for seat selection. 6. If DQ-17 requires it, the passenger supplies an identity document and sees its verification status. |
| **Alternative flows** | A1, A2, A3, A4. |
| **Exception flows** | F1, F2, F3, F4, F5. |
| **Postconditions** | The passenger is authenticated or identified as a guest; traveller details are validated; the booking is ready for seat selection. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Guest booking is permitted | The passenger supplies only the contact details needed to issue and retrieve the ticket; no account is created (FR-08). |
| A2 | The passenger books for others | The booking records purchaser and travellers as distinct parties (FR-15). |
| A3 | The passenger is already signed in | Skip registration; prefill contact details from the profile. |
| A4 | Identity verification is pending | Allow the booking to continue only if policy permits; otherwise hold the booking and state what is awaited (DQ-17). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The email is already registered | Do not reveal that the address exists on the sign-in or reset path (FR-10, FR-11). |
| F2 | The verification link is expired or reused | Reject with a clear message and offer a new link. |
| F3 | A traveller detail is invalid | Block progression, identify the offending field, and preserve entered data. |
| F4 | Too many failed sign-in attempts | Throttle further attempts without disclosing whether the account exists (FR-10). |
| F5 | The identity document is rejected | Explain the rejection reason and the permitted retry path (DQ-17). |

**Postconditions:** The passenger holds an authenticated session or a guest identifier, and traveller details are valid for the booking.

#### UC-P-03 — Create a booking and hold inventory

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-03 |
| **Name** | Create a booking and hold inventory |
| **Primary actor** | Passenger |
| **Preconditions** | The passenger has selected a service, class, and traveller set (UC-P-01, UC-P-02); inventory units are available; fare data is configured for the service and class (FR-17, AC-04). |
| **Trigger** | The passenger confirms the traveller set and continues. |
| **Main success scenario** | 1. The passenger confirms the traveller set and requests to continue. 2. The system computes the total server-side from configured fares and ignores any client-supplied amount (FR-17). 3. The system creates a booking in Draft, then claims an exclusive hold on the required inventory for CP-01 and moves to Held (FR-19). 4. The system assigns a unique, non-guessable booking reference (FR-21). 5. The system displays the total, the hold expiry time, and the passenger list for confirmation. 6. The passenger proceeds to payment (UC-P-04). |
| **Alternative flows** | A1, A2, A3, A4. |
| **Exception flows** | F1, F2, F3, F4, F5. |
| **Postconditions** | The booking is Held with a server-computed total and an expiry; inventory is held; duplicates are prevented. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Some requested units are unavailable | Offer the remaining available units or ask the passenger to choose again; never silently substitute. |
| A2 | The passenger changes the traveller count | Recompute the total and adjust the hold atomically; release any surplus units. |
| A3 | The passenger abandons before payment | The hold expires at CP-01 and inventory is released automatically (FR-20). |
| A4 | The passenger returns to the booking within the hold window | Restore the same booking and hold; do not create a second booking (FR-23). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Two passengers contend for the last unit | Exactly one hold succeeds; the other is refused with an unavailable message and no charge (FR-19, NFR-06, AC-04). |
| F2 | Booking submission is duplicated by a double click or retry | At most one booking exists; the passenger is shown the existing booking (FR-23). |
| F3 | The traveller count exceeds CP-03 | Reject with the applicable limit stated (FR-24). |
| F4 | The purchase limit CP-04 is exceeded | Reject and do not create a hold (FR-25, pending DQ-18 for limit values). |
| F5 | Fare data is missing for the selection | Block progression; do not invent a price. |

**Postconditions:** A booking exists in the Held state with a server-computed total and a hold expiry.

#### UC-P-04 — Pay through SSLCommerz

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-04 |
| **Name** | Pay through SSLCommerz |
| **Primary actor** | Passenger |
| **Preconditions** | The booking is Held with a valid, unexpired hold; the merchant account is active and credentials are configured (DQ-12); the gateway is reachable. |
| **Trigger** | The passenger proceeds from the hold step to payment. |
| **Main success scenario** | 1. The system initiates a payment for the server-computed total with a unique transaction reference (FR-27). 2. The passenger is handed to the gateway's hosted checkout and selects an instrument (FR-28). 3. The passenger completes authentication and payment on the gateway. 4. The gateway redirects the passenger back to the booking site. 5. The system shows "awaiting confirmation" and does not confirm on the redirect alone (FR-29, AC-06). 6. The system validates the transaction server-to-server (FR-30). 7. On verified success, the system confirms the booking, consumes the hold, and issues tickets (FR-40). 8. The system shows confirmation and triggers the notification (UC-P-05, UC-P-07). |
| **Alternative flows** | A1, A2, A3, A4. |
| **Exception flows** | F1, F2, F3, F4, F5, F6, F7, F8. |
| **Postconditions** | The booking is Confirmed or Failed; the hold is consumed or released; a ticket is issued only on verified success. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | A notification arrives before the passenger returns | Process it, confirm the booking, and show the confirmed state when the passenger arrives. |
| A2 | The passenger never returns to the site | The booking remains Payment Pending until reconciliation resolves it (FR-38, AC-14). |
| A3 | Payment is verified after hold expiry | Apply the DQ-15 rule and record which rule was applied (FR-34). |
| A4 | The gateway offers several instruments | Show exactly the instruments enabled for the merchant account (FR-39, DQ-11). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The passenger cancels at the gateway | The booking moves to Failed, the hold is released, and retry is offered without re-entering details (FR-33, AC-09). |
| F2 | The attempt exceeds CP-02 | Treat as a timeout, move to Failed, release the hold, offer retry (FR-33). |
| F3 | The gateway returns a success page but validation fails | Do not confirm; keep Payment Pending; flag for reconciliation; show an honest status (AC-06). |
| F4 | The captured amount differs from the booking total | Reject confirmation, flag the mismatch, and do not issue a ticket (FR-36, AC-03). |
| F5 | A duplicate capture is detected | Issue no second ticket; refund the surplus (FR-35, AC-10). |
| F6 | A duplicate gateway notification arrives | Process idempotently; no extra ticket or refund (FR-31, AC-07). |
| F7 | Verified success is followed by a failure notice | Keep the booking Confirmed, retain both events, and raise an alert (FR-32, AC-08). |
| F8 | The gateway is unreachable | Fail closed: no confirmation, no ticket, clear retry message (NFR-20, AC-19). |

**Postconditions:** The booking is Confirmed or Failed; the hold is consumed or released; a ticket is issued only on verified success.

#### UC-P-05 — Receive and retrieve the ticket

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-05 |
| **Name** | Receive and retrieve the ticket |
| **Primary actor** | Passenger |
| **Preconditions** | The booking is Confirmed through a verified payment; the ticket format is defined (DQ-07); the email provider is configured (DQ-21). |
| **Trigger** | A verified payment confirms the booking, or the passenger requests ticket retrieval. |
| **Main success scenario** | 1. The system issues one ticket per passenger (FR-40). 2. The ticket carries reference, passenger name, service, travel date and departure time, origin, destination, class, seat or berth where assigned, amount paid, issue time, and verification code (FR-42). 3. The system emails the ticket or a secure link to it (FR-54). 4. The passenger opens the email or signs in and downloads the ticket. 5. At boarding, the verification code is checked server-side (FR-43). |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | A ticket exists for the confirmed booking; retrieval paths are available; the verification code resolves. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Email delivery fails | The ticket remains retrievable by account or by booking reference plus contact detail (FR-44, AC-12). |
| A2 | The passenger requests a re-send | Send again within rate limits and record the request (FR-45). |
| A3 | The passenger has no account (guest) | Retrieve using booking reference plus the purchase contact detail (FR-44). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The confirmation email hard-bounces | Record the bounce, suppress the address, keep the ticket retrievable, and surface the failure to the operator role (FR-58, AC-12). |
| F2 | The passenger supplies the wrong contact detail | Deny retrieval without revealing whether the booking exists. |
| F3 | The verification code does not resolve | Treat the ticket as invalid and direct the passenger to the operator role. |
| F4 | The ticket is requested after CP-17 | Explain that the ticket is no longer available online and state the alternative. |

**Postconditions:** The ticket exists, is retrievable, and has a resolvable verification code.

#### UC-P-06 — Cancel a booking and obtain a refund

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-06 |
| **Name** | Cancel a booking and obtain a refund |
| **Primary actor** | Passenger |
| **Preconditions** | The booking is Confirmed; CP-05 and CP-06 are configured from the approved refund policy; the refund execution mode is fixed (DQ-13). |
| **Trigger** | The passenger requests cancellation. |
| **Main success scenario** | 1. The system evaluates eligibility from CP-05 and shows the rule and the computed refund before confirmation (FR-46, FR-47, AC-15). 2. The passenger confirms. 3. The system moves the booking to Cancelled and releases the inventory units. 4. The system submits the refund through the chosen mechanism (FR-48). 5. The refund moves through Requested, Approved, Processing, Completed (FR-51). 6. The passenger is notified at each terminal state (FR-51). |
| **Alternative flows** | A1, A2, A3, A4. |
| **Exception flows** | F1, F2, F3, F4, F5. |
| **Postconditions** | Inventory is released; the refund is bounded and append-only; the booking is terminal; an audit entry exists. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Partial cancellation is permitted | Cancel selected passengers only; the booking becomes Partially Refunded and the remaining passengers are unaffected (FR-49). |
| A2 | The railway cancels the service | Apply the DQ-08 rule to all affected bookings and record the origin as the railway operator (FR-50). |
| A3 | The refund requires approval | Hold the refund in Requested until an authorised Admin approves (FR-77, DQ-13). |
| A4 | The passenger cancels within the hold window before payment | No refund is needed; simply release the hold. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Cancellation is not permitted by CP-05 | Show the rule and the reason; do not offer cancellation. |
| F2 | The refund would exceed the captured amount | Reject and flag; never allow the ledger to go negative (FR-52, AC-16). |
| F3 | The gateway refund call fails | Mark Failed, surface to the operator role, and do not retry indefinitely (FR-53). |
| F4 | The booking is already refunded | Reject the duplicate request idempotently. |
| F5 | Inventory release fails after cancellation | Retry release; alert if the unit remains held beyond CP-01. |

**Postconditions:** Seats are released, the refund is bounded, and the booking is terminal.

#### UC-P-07 — Manage profile and notifications

| Field | Content |
|---|---|
| **Use Case ID** | UC-P-07 |
| **Name** | Manage profile and notifications |
| **Primary actor** | Passenger |
| **Preconditions** | The passenger is authenticated, or holds a guest booking reference; the email provider is configured and the sending domain is verified. |
| **Trigger** | The passenger opens profile settings or a notification surface. |
| **Main success scenario** | 1. The passenger opens profile settings and edits contact details. 2. The system validates format and, for an email change, sends a confirmation to the new address. 3. The passenger confirms; the new address becomes active. 4. Booking and refund events trigger the notifications defined in DQ-20. |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3. |
| **Postconditions** | The active contact detail is updated; notification sends are queued or attempted; delivery failures are surfaced. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | A confirmation was not received | The passenger triggers a resend, subject to rate limits (FR-45). |
| A2 | The passenger changes the phone only | Apply immediately after format validation. |
| A3 | The booking is for a guest | Notifications go to the contact detail captured at purchase; the guest cannot edit it after issue. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The new address bounces | Keep the old address active and tell the passenger the change did not complete. |
| F2 | The email provider is unavailable | Queue and retry; the booking is unaffected (FR-56, AC-13). |
| F3 | The address is on the suppression list | Inform the passenger that delivery is blocked and offer an alternative retrieval path. |

**Postconditions:** The contact detail is valid and notifications are attempted or queued.

### 2.2 Administration and operations use cases

#### UC-A-01 — Manage services, schedules, fares, and quotas

| Field | Content |
|---|---|
| **Use Case ID** | UC-A-01 |
| **Name** | Manage services, schedules, fares, and quotas |
| **Primary actor** | Admin |
| **Preconditions** | The admin is authenticated and holds the Admin role; catalogue management is in scope (DQ-23); capacity per service is known. |
| **Trigger** | The admin creates or edits a service, sets fares, or allocates quotas. |
| **Main success scenario** | 1. The admin creates or edits a service with route, stopping pattern, dates, and classes. 2. The admin sets fares per class with an effective date. 3. The system validates that the change does not exceed capacity or contradict existing inventory. 4. The system saves the change and records author, timestamp, and previous value (FR-63, FR-68). 5. New bookings use the new values from the effective date; confirmed bookings are untouched (FR-62, NFR-26). |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | The catalogue change is applied from its effective date and audited; earlier confirmed bookings are unaffected. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | The change applies to future dates only | Apply from the effective date; leave earlier services unchanged. |
| A2 | The admin corrects a fare immediately | Allow with an effective timestamp of now; audit both values. |
| A3 | A quota reduction would strand existing bookings | Reject the change or require an explicit override with a reason; never invalidate confirmed tickets. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Quota allocation exceeds capacity | Reject with the capacity figure (FR-64). |
| F2 | A fare overlaps an existing effective period | Reject or require a clear resolution; do not silently pick one. |
| F3 | A schedule edit would alter a confirmed booking | Block the retroactive effect and explain which bookings are affected. |
| F4 | An unauthorised user attempts the change | Deny server-side and record a security event (NFR-09). |

**Postconditions:** The catalogue change is recorded and effective from the stated date.

#### UC-A-02 — Administer bookings and refunds

| Field | Content |
|---|---|
| **Use Case ID** | UC-A-02 |
| **Name** | Administer bookings and refunds |
| **Primary actor** | Admin or Operator |
| **Preconditions** | The admin or operator holds the appropriate role; the booking exists and permits the action. |
| **Trigger** | The admin searches bookings, issues a refund, or performs a controlled repair. |
| **Main success scenario** | 1. The admin searches by reference, email, or phone and opens the booking (FR-71). 2. The admin reviews state history, payment attempts, and notification history (FR-61). 3. For a repair, the admin supplies a mandatory reason and confirms (FR-73). 4. The system applies the change, attributes it to the user, and records it separately from system-driven transitions (FR-68, AC-22). 5. For a refund, the amount and reason are recorded and the refund enters the normal lifecycle (FR-65, FR-51). |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | The repair or refund is applied with attribution and audit; the refund remains bounded. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | A confirmed booking warrants a goodwill refund | Apply the policy from CP-06; if outside policy, require explicit authorisation. |
| A2 | The refund needs second approval | Remain in Requested until a different Admin approves (FR-77). |
| A3 | The booking is stuck because the gateway never responded | Reconciliation resolves it first; manual repair only if reconciliation cannot (FR-38). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | A repair would confirm without verified payment | Refuse; any override must be explicit and audited. |
| F2 | The refund exceeds the captured amount | Reject (FR-52). |
| F3 | The reason is omitted | Reject the action; the reason is mandatory (FR-73). |
| F4 | The operator attempts an admin-only action | Deny server-side (NFR-09, FR-79). |

**Postconditions:** Any applied repair or refund is attributed and audited, and refunds stay within the captured-amount ceiling.

#### UC-A-03 — Manage users, roles, and policy parameters

| Field | Content |
|---|---|
| **Use Case ID** | UC-A-03 |
| **Name** | Manage users, roles, and policy parameters |
| **Primary actor** | Admin |
| **Preconditions** | The admin is authenticated and holds the Admin role; the parameter to change exists in the register (SRS section 0.5). |
| **Trigger** | The admin assigns a role or changes a policy parameter. |
| **Main success scenario** | 1. The admin assigns Passenger, Operator, or Admin to a user and the system records the assignment with actor and time. 2. The admin changes a parameter with an effective date. 3. The system validates the value against its permitted range. 4. The system audits the change and applies it from the effective date (FR-70, AC-21). |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | Access changes are effective immediately with session revocation; parameter changes are effective-dated and audited. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Access is revoked | Remove the role immediately; active sessions are invalidated (FR-78). |
| A2 | A parameter changes during peak traffic | Apply from the effective date; in-flight bookings keep the value captured at creation (NFR-26). |
| A3 | The admin changes their own role | Permit only if another Admin remains; otherwise refuse to avoid lockout. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | A fourth role is attempted | Reject (FR-79). |
| F2 | The parameter value is outside its permitted range | Reject with the allowed range. |
| F3 | The last Admin attempts to remove their own role | Refuse and explain. |
| F4 | An unauthorised user attempts a role assignment | Deny and log (FR-76, NFR-09). |

**Postconditions:** Only the three approved roles can exist; parameter changes are audited and effective-dated.

#### UC-A-04 — Report, reconcile, and audit

| Field | Content |
|---|---|
| **Use Case ID** | UC-A-04 |
| **Name** | Report, reconcile, and audit |
| **Primary actor** | Admin or Operator |
| **Preconditions** | Bookings and payments exist for the period; settlement data is available from the gateway (DQ-14); the actor holds report access. |
| **Trigger** | The actor runs a report, reconciliation, or audit query. |
| **Main success scenario** | 1. The actor selects a date range and report type. 2. The system produces bookings, captured revenue, refunds, and occupancy per service (FR-66). 3. The system matches verified payments and refunds to settlement lines (FR-67). 4. Unmatched items are listed with a reason. 5. The actor exports the report in a machine-readable format. |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | Reconciliation results are produced; audit entries are immutable. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Settlement file is not yet available | Show the report as provisional and state the missing period. |
| A2 | A refund settles in a later cycle | Mark it as in-flight, not unmatched. |
| A3 | An auditor requests history | Provide a read-only audit query by reference, actor, and date (FR-69). |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The settlement total differs from the system total | Show the delta and the affected bookings; do not adjust records to force a match. |
| F2 | A duplicate settlement line arrives | Flag it; do not double-count revenue. |
| F3 | A report is requested for an empty period | Return an empty, explicit result rather than an error. |
| F4 | An audit entry is edited or deleted | Deny at every layer (NFR-12, AC-18). |

**Postconditions:** Reconciliation results are produced; audit entries cannot be altered.

### 2.3 Ticket inspector use cases

#### UC-T-01 — Validate a ticket at boarding

| Field | Content |
|---|---|
| **Use Case ID** | UC-T-01 |
| **Name** | Validate a ticket at boarding |
| **Primary actor** | Ticket Inspector |
| **Preconditions** | Ticket format and validation method are defined (DQ-07); the inspector has an authenticated device and the permission to validate (RQ-01, RQ-02); the booking is Confirmed and the service is the one being boarded. |
| **Trigger** | The inspector scans or enters a ticket verification code. |
| **Main success scenario** | 1. The inspector scans the ticket or enters the booking reference and verification code. 2. The system resolves the code server-side and returns the booking, passenger, service, class, and travel date (FR-43). 3. The inspector compares the passenger and journey with the physical traveller and train. 4. The system shows the ticket as valid. 5. The inspector admits the passenger. |
| **Alternative flows** | A1, A2, A3, A4. |
| **Exception flows** | F1, F2, F3, F4, F5. |
| **Postconditions** | A valid or invalid validation outcome is returned to the inspector. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | The ticket is for a different service or date | Show "valid for another service" with the actual details; the inspector decides per policy. |
| A2 | The ticket is already used | Show it as already validated, with the time and location of first use (RQ-03). |
| A3 | The passenger has no printed ticket | Look up by booking reference plus passenger name. |
| A4 | The code is unreadable | Allow manual entry of the code. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | The code does not resolve | Show the ticket as invalid and disclose no booking data. |
| F2 | The booking is Cancelled, Refunded, or Expired | Show the state and refuse admission under policy. |
| F3 | A duplicate scan occurs | Show it as already validated; do not record a second boarding. |
| F4 | The network is unavailable | Fall back to the offline rule in RQ-06; never show a stale valid result as live. |
| F5 | The inspector lacks permission | Deny access and log the attempt. |

**Postconditions:** A valid or invalid validation outcome is returned to the inspector.

#### UC-T-02 — Record boarding and handle an invalid ticket

| Field | Content |
|---|---|
| **Use Case ID** | UC-T-02 |
| **Name** | Record boarding and handle an invalid ticket |
| **Primary actor** | Ticket Inspector |
| **Preconditions** | Validation (UC-T-01) returned a result; boarding-record semantics are defined (RQ-03); the inspector is assigned to the service (RQ-05). |
| **Trigger** | The inspector records boarding or handles an invalid ticket. |
| **Main success scenario** | 1. The inspector validates a ticket. 2. The inspector records boarding for the passenger or the whole booking. 3. The system stores the boarding event with time, service, and inspector identity. 4. The system updates the manifest count. 5. On a later scan, the ticket shows as used. |
| **Alternative flows** | A1, A2, A3. |
| **Exception flows** | F1, F2, F3, F4. |
| **Postconditions** | The boarding state is consistent and idempotent; flags are recorded with mandatory notes. |

**Alternative flows**

| ID | Condition | Behaviour |
|---|---|---|
| A1 | Group booking | Record boarding for the selected passengers only. |
| A2 | Passenger boards at an intermediate stop | Record the actual boarding point if policy requires it. |
| A3 | The inspector flags an issue | Create a reviewable note linked to the booking; do not alter the ticket. |

**Exception flows**

| ID | Condition | Required behaviour |
|---|---|---|
| F1 | Boarding is recorded twice for one passenger | Store one boarding event; the second attempt is idempotent. |
| F2 | Boarding is recorded after departure | Reject or mark as late, per policy (RQ-03). |
| F3 | Boarding is recorded against the wrong service | Prevent by binding the inspector's session to the assigned service. |
| F4 | A flag is submitted without a note | Reject; a note is mandatory for a flag. |

**Postconditions:** The boarding state is consistent and idempotent; flags are recorded with mandatory notes.

---

## 3. Open questions and unclear requirements affecting the use cases

| ID | Question | Blocks | Status |
|---|---|---|---|
| RQ-01 | Is the Ticket Inspector a fourth role, a permission inside Operator, or an external actor? | UC-T-01, UC-T-02, FR-79 | Pending |
| RQ-02 | Does ticket validation occur inside this system at all? | UC-T-01 | Pending |
| RQ-03 | Must boarding be recorded, and does it affect refunds or no-shows? | UC-T-02 | Pending |
| RQ-04 | What passenger data may an inspector see? | UC-T-01 | Pending |
| RQ-05 | Does an inspector need a service manifest and shift assignment? | UC-T-02 | Pending |
| RQ-06 | Is offline validation required? | UC-T-01 | Pending |
| RQ-07 | Who reviews a flagged ticket, and what can they do? | UC-T-02 | Pending |
| RQ-08 | Should Operator-role stories be added to the user stories document? | UC-A-* | Pending |
| RQ-09 | Is ticket modification or rebooking in scope for v1? | UC-P-06 | Pending |
| RQ-10 | Who owns the chargeback response, and is it in scope? | UC-P-04 | Pending |
| DQ-16 | Guest booking permitted? | UC-P-02, UC-P-03, UC-P-05 | Pending |
| DQ-07 | Ticket format and validation method? | UC-P-05, UC-T-01 | Pending |
| DQ-08 | Cancellation and refund policy, including partial cancellation? | UC-P-06 | Pending |
| DQ-10 | Assigned seats vs class quotas? | UC-P-03, UC-A-01 | Pending |
| DQ-13 | Refund execution mode (API or manual)? | UC-P-06, UC-A-02 | Pending |
| DQ-15 | Late payment success rule? | UC-P-04 | Pending |
| DQ-21 | Email provider selection? | UC-P-05, UC-P-07 | Pending |
| DQ-23 | Back-office scope? | UC-A-01 to UC-A-04 | Pending |
| DQ-26 | Retention periods? | Cross-cutting | Pending |
| CP-01, CP-02, CP-03, CP-05, CP-06, CP-17 | Policy parameter values? | Multiple | Pending |

---

## 3. Use case to requirement traceability

| Use case | Requirements | Acceptance criteria |
|---|---|---|
| UC-P-01 | FR-01 to FR-07 | AC-01, AC-02 |
| UC-P-02 | FR-08 to FR-15 | AC-17 |
| UC-P-03 | FR-16 to FR-26 | AC-03, AC-04, AC-05 |
| UC-P-04 | FR-27 to FR-39 | AC-06 to AC-10, AC-19 |
| UC-P-05 | FR-40 to FR-45 | AC-11, AC-12 |
| UC-P-06 | FR-46 to FR-53 | AC-15, AC-16 |
| UC-P-07 | FR-10 to FR-12, FR-54 to FR-60 | AC-13 |
| UC-A-01 | FR-62 to FR-64 | AC-21 |
| UC-A-02 | FR-61, FR-65, FR-73 | AC-22 |
| UC-A-03 | FR-70, FR-76, FR-79 | AC-21 |
| UC-A-04 | FR-66 to FR-69 | AC-14, AC-18 |
| UC-T-01 | FR-41, FR-43; inspector access pending RQ-01 | AC-11 |
| UC-T-02 | Inspector boarding semantics pending RQ-03 | — |

**Coverage note:** The use cases cover the major features of the booking lifecycle, administration, and inspection. Remaining functional requirements are covered through the workflows and the testing strategy.

---

## 4. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial use case catalogue: 13 use cases across passenger, administration, and ticket inspector; format, open questions, and traceability included | Business Analyst |
