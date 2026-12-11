# Screen Specification — Railway Ticket Booking System

**Document status:** Draft for review — version 0.20
**Date:** 2026-12-11
**Author:** Senior Product Designer / UI/UX Architect
**Inputs:** `docs/agile/06-ux-design.md` v0.2, `docs/design/design-system.md`, `docs/requirements/02-requirements.md`, `docs/agile/04-business-rules.md`
**Companion documents:** `docs/design/design-system.md`, `docs/design/google-stitch-prompt-pack.md`

---

## 0. Document control

### 0.1 Purpose

This document specifies every screen of the product at high-fidelity layout level: what appears,
in what order, how it adapts across devices, which states exist, and what the user can do. It is the
screen-level companion to the design system and the source for the Stitch prompt pack.

`docs/agile/06-ux-design.md` remains authoritative for route names, page responsibilities, form
fields, and behavioural rules. This document does not redefine business policy.

### 0.2 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — screen and layout follow approved documents |
| **C** | Conditional — layout exists; content or availability depends on a parameter or open decision |
| **B** | Blocked — cannot be completed until an open decision is answered |
| **P** | Proposed — requested by the current design brief, but not yet in the page register; requires approval |

### 0.3 Screen sources

| Source | Use |
|---|---|
| `06` §2 | Route map and page register |
| `06` §3 | Page responsibilities |
| `06` §5 | Forms and fields |
| `06` §6 | States and error taxonomy |
| `06` §7–8 | Responsive and accessibility rules |
| `design-system.md` | Visual tokens and component anatomy |

---

## 1. Screen inventory

### 1.1 Passenger and public screens

| ID | Route | Screen | Status |
|---|---|---|---|
| P-01 | `/` | Home and journey search | F |
| P-02 | `/search` | Search results | F |
| P-03 | `/trains/[serviceId]` | Journey detail and class selection | F |
| P-04 | `/book/[draftId]/seats` | Seat selection | C (DQ-10) |
| P-05 | `/book/[draftId]/passengers` | Passenger details | F |
| P-06 | `/book/[draftId]/review` | Review and hold | F |
| P-07 | `/booking/[ref]/payment` | Payment handoff | F |
| P-08 | `/booking/[ref]` | Booking status and details | F |
| P-09 | `/booking/[ref]/ticket` | Digital ticket | B (DQ-07) |
| P-10 | `/booking/[ref]/cancel` | Cancellation and refund | B (DQ-08, DQ-13) |
| P-11 | `/lookup` | Guest booking lookup | C (DQ-16) |
| P-12 | `/login` | Sign in | F |
| P-13 | `/register` | Create account | C (DQ-16) |
| P-14 | `/verify` | Verify email | F |
| P-15 | `/forgot-password` | Forgot password | F |
| P-16 | `/reset-password` | Reset password | F |
| P-17 | `/dashboard/passenger` | Account overview | F |
| P-18 | `/dashboard/passenger/bookings` | My bookings | F |
| P-19 | `/dashboard/passenger/profile` | Profile | F |
| P-20 | `/dashboard/passenger/security` | Security and sessions | F |
| P-21 | `/help` | Help and FAQ | F |
| P-22 | `/legal/[doc]` | Legal documents | C (DQ-29) |
| P-23 | `/error`, `/not-found` | Error pages | F |
| P-45 | `/about` | About the service | P |

### 1.2 Back-office screens

| ID | Route | Screen | Status |
|---|---|---|---|
| P-24 | `/dashboard/admin` | Operations dashboard | F |
| P-25 | `/dashboard/admin/bookings` | Booking search | F |
| P-26 | `/dashboard/admin/bookings/[ref]` | Booking detail and repair | F |
| P-27 | `/dashboard/admin/refunds` | Refund queue | C (DQ-13) |
| P-28 | `/dashboard/admin/refunds/[id]` | Refund detail | C (DQ-13) |
| P-29 | `/dashboard/admin/reconciliation` | Reconciliation | F |
| P-30 | `/dashboard/admin/deliveries` | Notifications and deliveries | F |
| P-31 | `/dashboard/admin/reports` | Reports | F |
| P-32 | `/dashboard/admin/audit` | Audit trail | F |
| P-33 | `/dashboard/admin/catalogue/stations` | Stations | C (DQ-23) |
| P-34 | `/dashboard/admin/catalogue/routes` | Routes | C (DQ-23) |
| P-35 | `/dashboard/admin/catalogue/services` | Schedules and services | C (DQ-23) |
| P-36 | `/dashboard/admin/catalogue/services/[id]` | Service editor | C (DQ-23) |
| P-37 | `/dashboard/admin/fares` | Fares | C (DQ-23) |
| P-38 | `/dashboard/admin/quotas` | Quotas | C (DQ-10, DQ-23) |
| P-39 | `/dashboard/admin/users` | Users and roles | F |
| P-40 | `/dashboard/admin/parameters` | Settings and parameters | F |
| P-46 | `/dashboard/admin/catalogue/trains` | Trains | P |
| P-47 | `/dashboard/admin/payments` | Payment attempts | P |
| P-48 | `/dashboard/admin/tickets` | Issued tickets | P |

Admin uses the `/dashboard/admin` paths above. Operator opens the same P-24…P-32 layouts under
`/dashboard/operator` with the reduced navigation set in §5; the two role roots are separate, so a
cross-role link is refused and redirected to the signed-in role's own root. P-46 also has a
read-only Operator projection at `/dashboard/operator/trains` and
`/dashboard/operator/trains/[id]`; train mutations remain Admin-only.

### 1.3 Inspection screens

| ID | Route | Screen | Status |
|---|---|---|---|
| P-41 | `/inspect` | Code entry / scan | B (RQ-01) |
| P-42 | `/inspect/[code]` | Validation result | B (RQ-01) |
| P-43 | `/inspect/manifest` | Service manifest | B (RQ-01, RQ-05) |
| P-44 | `/inspect/history` | Inspection log | B (RQ-01, RQ-03) |

Inspection screens are specified in `06` §2.4 and §4.8. This document defines only their visual
shell (see §7) because the actor and flow are unresolved.

### 1.4 Navigation decision

**UXD-02 — About in the header.** The header carries five destinations plus the brand:
`Search`, `My bookings`, `About`, `Help`, and `Sign in / Account`. The brand is the home link. This
satisfies the five-destination rule in `06` §1.1 and the brief's request for About without
crowding. About also appears in the footer.

**UXD-03 — Operator uses the same back office.** The separate Operator experience is a reduced
navigation and permission set on the same shell (`06` UXD-01), not a second visual system. This
prevents the two consoles from drifting and keeps status vocabulary identical. Each role has its
own route root — `/dashboard/admin` and `/dashboard/operator` — so Admin-only pages are not
reachable from an Operator session, and the reverse.

**UXD-04 — Payments and Tickets are list views.** The brief's "Payments" and "Tickets" modules are
read-only filtered lists that open the existing booking detail. They do not introduce new
financial actions.

---

## 2. Global shells

### 2.1 Public shell

| Region | Desktop | Mobile |
|---|---|---|
| Header | 72 px; brand left; links centre; auth right | 56 px; brand or back; menu; auth icon |
| Content | Max 1280 px; 32 px side margin | Full width; 16 px margin |
| Footer | 4 columns; 64 px top padding | Accordion columns; 48 px padding |
| Bottom nav | Not shown | 64 px + safe area; Home, Search, Bookings, Account |

Header states: signed out (Sign in button), signed in (avatar menu), checkout (minimal: brand,
"Secure booking" lock label, Help link, no footer or bottom nav).

### 2.2 Checkout shell (P-04…P-07)

| Region | Desktop | Mobile |
|---|---|---|
| Header | 64 px: brand, step indicator, "Need help?" link | 56 px: back, "Step 2 of 4", help icon |
| Progress | 4 steps: Seats → Passengers → Review → Payment | Current step label plus 4 dots |
| Content | Form column + 360 px sticky summary | Single column |
| Primary action | In the form footer and the sticky summary | Pinned above the bottom safe area |
| Footer | None | None |

The checkout shell never shows marketing content, recommendations, or a second primary action.

### 2.3 Back-office shell

| Region | Specification |
|---|---|
| Sidebar | 264 px white; role-reduced groups; brand at top; user card and sign out at bottom |
| Header | 64 px; breadcrumbs left; search, environment badge, notifications, avatar right |
| Content | 24–32 px padding; page title 30 px; actions top-right |
| Density | Tables 56 px rows; 14 px body; compact 44 px option |
| Responsive | Below 1280 px the sidebar collapses to 72 px icons; below 1024 px it becomes a drawer |
| Environment | Staging badge in amber; production has no badge |

### 2.4 Operator shell

Same shell as Admin with a reduced sidebar, served under `/dashboard/operator`. Admin-only
destinations are absent, not disabled. Role badge reads "Operator". The dashboard tiles are
operational, not revenue-analytics led.

---

## 3. Passenger screens

### 3.1 P-01 — Home and journey search

**Purpose:** start a search and resume an in-progress booking.
**Primary action:** Search trains.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ RAILWAY      Search   My bookings   About   Help              [ Sign in ]    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────────────────────────────────────────────────────────────────┐   │
│   │  HERO: railway photograph, deep green/navy scrim                     │   │
│   │                                                                      │   │
│   │  Your journey starts here                                            │   │
│   │  Search trains, compare fares, and book in minutes.                  │   │
│   │                                                                      │   │
│   │  ┌────────────────────────────────────────────────────────────────┐  │   │
│   │  │ From [Dhaka ▾]   ⇄   To [Chattogram ▾]                         │  │   │
│   │  │ Date [Sat, 29 Nov 2026]   Passengers [1 ▾]                     │  │   │
│   │  │                                    [ Search trains → ]         │  │   │
│   │  └────────────────────────────────────────────────────────────────┘  │   │
│   └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   [ Resume banner: reservation held until 14:32 · Continue → ]               │
│                                                                              │
│   Popular routes          How it works          Why book with us             │
│   Dhaka → Chattogram      Search → Choose → Pay  Live availability           │
│   Dhaka → Sylhet          three illustrated      Server-verified fares       │
│   Dhaka → Rajshahi        steps                  Ticket by email             │
│   Dhaka → Khulna                                                        │
│   Dhaka → Rangpur                                                       │
│                                                                              │
│   Simple booking process   Travel information   FAQ                         │
│   Support CTA                                                               │
├──────────────────────────────────────────────────────────────────────────────┤
│ Footer: Product · Legal · Contact · Language                                 │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### Content order

1. Header.
2. Hero with a 520–600 px photographic panel, dark scrim, headline, supporting line, and search
   card overlapping the bottom edge.
3. Resume banner, only when a live hold exists.
4. Popular routes — five cards with route, starting fare placeholder, and "Search" link.
5. How it works — three steps with icons.
6. Why book with us — four features: honest availability, server-verified fares, secure payment,
   ticket by email.
7. Simple booking process — vertical or horizontal timeline.
8. Travel information — three editorial cards (station arrival, baggage, accessibility). Content is
   illustrative until approved.
9. FAQ — six accordion items.
10. Support CTA — contact route per DQ-27.
11. Footer.

#### Search card

| Field | Control | Width |
|---|---|---|
| From | Station combobox with search | 1fr |
| Swap | Icon button between fields, 44×44 | 44 px |
| To | Station combobox | 1fr |
| Date | Date picker, past dates disabled | 180 px |
| Passengers | Stepper 1…CP-03 | 140 px |
| Submit | Primary button, full-width on mobile | Auto |

Desktop: two rows — route row, then date/passengers/action row. Mobile: stacked fields, swap button
inline between From and To, submit full width.

#### States

| State | Behaviour |
|---|---|
| Default | Empty or prefilled from the last search in the session. |
| Validation error | Inline under the field; no navigation; focus moves to the first invalid field. |
| Loading stations | Combobox skeleton rows; typing still works on cached results. |
| No station match | "No stations match 'X'. Check the spelling." plus nearest matches. |
| Resume available | Banner above the marketing sections, dismissible for the session. |
| Signed in | Header account menu; no Sign in button. |

#### Copy

- H1: "Your journey starts here"
- Support: "Search trains, compare fares, and book with confidence."
- Submit: "Search trains"
- Resume: "You have a reservation held until 14:32."
- Availability note near routes: "Sample routes shown. Availability is checked when you search."

#### Rules

- No live schedule or availability claim in promotional content.
- The hero never autoplays video.
- The search card is the only primary-coloured block above the fold.
- The form does not collect passenger details.

---

### 3.2 P-02 — Search results

**Purpose:** compare services for one journey.
**Primary action:** Select a service.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ RAILWAY      Search   My bookings   About   Help              [ Account ]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Dhaka → Chattogram · Sat, 29 Nov 2026 · 1 passenger        [ Modify search ] │
├──────────────────┬───────────────────────────────────────────────────────────┤
│ Filters          │ 12 trains        Sort: Departure ▾                       │
│                  │ ┌───────────────────────────────────────────────────────┐ │
│ Departure        │ │ Subarna Express 701                                   │ │
│ □ Early  □ Day   │ │ 07:30 Dhaka ───────── 4h 40m ───────── 12:10 CTG      │ │
│ Arrival          │ │ AC Chair ৳1,250 · 42 seats   AC Berth ৳1,800 · 12     │ │
│ Class            │ │                                  [ View seats → ]    │ │
│ Price            │ └───────────────────────────────────────────────────────┘ │
│ Train type       │ ┌───────────────────────────────────────────────────────┐ │
│ [Clear all]      │ │ ...                                                   │ │
└──────────────────┴───────────────────────────────────────────────────────────┘
```

#### Content order

1. Journey summary bar: origin → destination, date, passengers, "Modify search".
2. Results toolbar: result count, sort select, mobile filter button.
3. Filter rail (desktop) / bottom sheet (mobile): departure window, arrival window, class, price
   range, train type, availability only.
4. Service cards.
5. Pagination or "Load more" for long result sets; server-side.
6. No-results state with nearest three dates.

#### Service card anatomy

| Row | Content |
|---|---|
| Header | Train name, train number, train type badge |
| Timeline | Departure station and `07:30` → duration and line → arrival station and `12:10` |
| Availability | Per class: class name, fare, seat count or "Sold out" |
| Footer | "View seats" primary link; "Sold out" disabled with reason |
| Extra | Platform only if known; never invented |

Desktop cards are full-width rows; tablet two columns; mobile one column with the timeline stacked
and the fare pinned to the bottom.

#### States

| State | Visual |
|---|---|
| Loading | Three skeleton cards plus a filter skeleton; toolbar remains stable. |
| Empty | "No trains found for this date." Nearest three dates as buttons; "Change search". |
| Filtered empty | "No trains match these filters." "Clear filters" primary; result count 0. |
| Error | Error card: "We could not load trains right now." Retry; search preserved. |
| Partial | Some classes missing a fare: omit the class with a small note, do not blank the card. |
| Sold out | Card visible, classes marked "Sold out", action disabled with an explanation. |

#### Copy

- Result count: "12 trains"
- Empty: "No trains found for Sat, 29 Nov 2026."
- Error: "We could not load trains right now. Your search is safe."
- Availability: "Seats are confirmed when you reserve."

#### Rules

- Availability is a hint, not a promise.
- The lowest fare is shown per service, with class context.
- Filters apply to the query, not only to rendered rows.
- Sorting never changes the URL contract (`06` §2.5).

---

### 3.3 P-03 — Journey detail and class selection

**Purpose:** understand one service and choose a class.
**Primary action:** Continue with this class.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Back to results        Subarna Express 701        Sat, 29 Nov 2026          │
├──────────────────────────────────────────────────────────┬───────────────────┤
│ Journey timeline                                         │ Your selection     │
│ 07:30 Dhaka                                              │ AC Chair           │
│   │ 3h 05m                                               │ ৳1,250            │
│ 10:35 Cumilla                                            │ 42 seats           │
│   │ 1h 35m                                               │ [ Continue ]       │
│ 12:10 Chattogram                                         │                   │
│                                                          │ Fare breakdown     │
│ Stops (6)  [Show all]                                    │ Base      ৳1,100  │
│                                                          │ Charges     ৳150  │
│ Travel classes                                           │ Total     ৳1,250  │
│ (•) AC Chair   ৳1,250   42 seats                         │                   │
│ ( ) AC Berth   ৳1,800   12 seats                         │                   │
│ ( ) Shovan     ৳650     Sold out                         │                   │
└──────────────────────────────────────────────────────────┴───────────────────┘
```

#### Content order

1. Back link and service header (name, number, date).
2. Journey timeline with stops; collapsed to the origin, destination, and two intermediate stops.
3. Class selector cards with fare, availability, and features.
4. Fare breakdown for the selected class.
5. Sticky summary with class, fare, availability, and Continue.
6. Service notes: cancellation policy link (content blocked by DQ-29), baggage note (illustrative).

#### States

| State | Visual |
|---|---|
| Loading | Timeline skeleton and three class skeletons. |
| Withdrawn | "This train is not running on this date." Search again; no class selection. |
| Fare missing | Class omitted with "Fare unavailable"; do not show ৳0. |
| Sold out | Class visible but disabled with "Sold out"; reason on hover/focus. |
| Error | Section-level error with retry; header remains. |

#### Copy

- H1: train name.
- Primary: "Continue with AC Chair"
- Fare note: "Total includes all charges. The server confirms the final fare."
- Availability: "42 seats available for Dhaka → Chattogram."

#### Rules

- Availability is scoped to the selected journey segment, never the whole train.
- The fare shown is the server value for the segment and class.
- Changing class invalidates the previous seat selection.

---

### 3.4 P-04 — Seat selection

**Purpose:** choose seats or accept automatic allocation.
**Primary action:** Continue to passenger details.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Journey      Step 2 of 4 · Seats      Hold starts when you continue      │
├───────────────────────────────────────────────┬──────────────────────────────┤
│ Coach  [C] [D] [E]                            │ Your selection               │
│ Legend: ○ Available  ● Selected  ◍ Held  ✕ Booked │ Seat C1 · Window  ৳1,250  │
│                                               │ Seat C2 · Aisle   ৳1,250  │
│        ┌─────────────────────────────┐        │ ───────────────────────────  │
│        │  [A1][A2]   [A3][A4]        │        │ 2 of 2 selected              │
│        │  [B1][B2]   [B3][B4]        │        │ Total           ৳2,500       │
│        │  [C1][C2]   [C3][C4]        │        │ [ Continue → ]               │
│        └─────────────────────────────┘        │ [ Choose from list ]         │
│                                               │                              │
│ [ Accept automatic allocation ]               │                              │
└───────────────────────────────────────────────┴──────────────────────────────┘
```

#### Content order

1. Checkout header and step indicator.
2. Travel date field; changing it reloads availability for that date and clears the selection.
3. Coach/class tabs.
4. Seat legend, sticky above the map.
5. Seat map with aisle, window markers, and seat states.
6. "Choose from list" alternative.
7. "Accept automatic allocation" secondary action.
8. Sticky selection summary: travel date, seats, position, fare, count, Continue.
9. Segment notice: "Seats are shown for Dhaka → Chattogram only."

#### Mobile

- List view is the default; the map is opt-in.
- The map scrolls inside its own container; the page never scrolls horizontally.
- The summary is a sticky bottom bar above the global bottom nav, or replaces it during checkout.
- Seat controls are 44×44 px.

#### States

| State | Visual |
|---|---|
| Loading | Map skeleton with legend; summary skeleton. |
| No seats | "No seats left in AC Chair for this segment." Try another class. |
| Seat taken | Toast plus inline message: "Seat C1 was just taken." Selection preserved for the rest. |
| Held | Hatched seat with clock icon; not selectable. |
| Expired hold | Timer turns danger; "Reservation expired" with restart. |
| Unassigned seating (DQ-10) | Map replaced by a class and remaining-count selector; no fake seat numbers. |
| Error | "We could not check seats." Retry; existing selection preserved. |

#### Copy

- H1: "Choose your seats"
- Segment note: "Showing seats for Dhaka → Chattogram."
- Selection: "2 of 2 seats selected"
- Auto: "Let us choose seats for you"
- Conflict: "That seat was just taken. Choose another seat."

#### Rules

- Seat availability is per journey segment.
- Until journey segments exist, availability is per travel date: a seat booked for one date
  remains available on other dates.
- One seat per passenger when assigned seating applies.
- The list view has identical validation and is not a degraded fallback.
- Never imply a seat is available for the entire train route.

**Implemented (2026-12-07; dated 2026-12-08).** P-04 ships at `/trains/[id]/seats` with real
data: the class list, coach list, and seat map come from the train's coach configuration, and
availability is server-derived from `seatLegs`. A required travel-date field appears above the
class list; it defaults to the train's scheduled departure date when that is today or later,
otherwise today, and rejects past dates. Changing it refetches `GET /trains/{id}/coaches` with
`?travelDate=`, updates the journey header and summary, clears the seat selection, and keeps
`?date=` in the URL so reloads and sign-in redirects return to the same run. States are
available, selected, held, booked/blocked, with a legend and live counts. Continuing calls
`POST /api/v1/holds` with the selected date; a `409` refreshes the map and clears lost seats,
and a guest is sent to sign in with the selected seats and date preserved. P-05 and P-06 show
the held travel date and keep it in their "Change" links. The countdown is display-only and
never overrides the server. Automatic allocation, the "choose from list" alternative, and
per-segment scoping are not implemented while journey segments do not exist; inventory is
whole-run per train and travel date.

---

### 3.5 P-05 — Passenger details

**Purpose:** capture one complete record per traveller and the contact details.
**Primary action:** Continue to review.

#### Layout — desktop

Two columns: passenger cards (left, 1fr) and sticky order summary (right, 360 px).

#### Content order

1. Step indicator: Step 3 of 4.
2. Passenger blocks, numbered, one per traveller; seat shown in the block header.
3. Contact details block.
4. Consent to contact use, if required.
5. Sticky summary with seats, count, total, and Continue.

#### Passenger block fields

| Field | Control | Required |
|---|---|---|
| Full name | Text | Yes |
| Age or date of birth | Number or date | Yes |
| Gender | Select | Yes |
| Identity document type | Select | C (DQ-17) |
| Identity document number | Masked text | C (DQ-17) |
| Passenger is the purchaser | Checkbox | No |

#### Contact block fields

| Field | Control | Required |
|---|---|---|
| Contact name | Text | Yes |
| Email | Email | Yes |
| Phone | Telephone | C (DQ-22) |
| Preferred language | Select | No |
| Notification choices | Checkbox group | C |

#### States

| State | Visual |
|---|---|
| Validation | Inline error per field plus a summary at the top on submit. |
| Server error | Form values preserved; error banner with retry. |
| Duplicate passenger | Warning if two passengers have identical name and document, unless allowed. |
| Prefill | Signed-in purchaser prefills contact and first passenger; fields remain editable. |

#### Copy

- H1: "Passenger details"
- Helper: "Enter names exactly as they appear on the ID used at boarding."
- Primary: "Continue to review"
- Privacy: "We use these details only for this booking and your ticket."

#### Rules

- Do not collect payment data.
- Do not collect data no requirement needs.
- Mask identity numbers after entry and on review.
- Preserve all input on failure.

**Implemented (2026-12-07).** P-05 ships at `/trains/[id]/passengers?hold={reference}` and reads
the server-side hold, so a reload keeps the seats. Each passenger block shows the seat held for
it; the purchaser prefills the first name, contact name, and email. Submit validates locally,
then calls `PATCH /api/v1/holds/{reference}/passengers`; the server re-validates and requires
exactly one passenger per held seat. An expired hold shows a restart path, and a release action
returns the seats immediately. Identity (DQ-17) and phone (DQ-22) fields remain omitted.

---

### 3.6 P-06 — Review and hold

**Purpose:** confirm the purchase and create the hold.
**Primary action:** Confirm and continue to payment.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Details        Step 4 of 4 · Review                    Held until 14:32    │
├──────────────────────────────────────────────────────────┬───────────────────┤
│ Journey                                                  │ Fare summary      │
│ Subarna Express 701 · Sat, 29 Nov 2026                   │ Base      ৳2,200  │
│ 07:30 Dhaka → 12:10 Chattogram · AC Chair                │ Charges     ৳300  │
│                                              [ Change ]  │ ───────────────   │
│ Passengers                                               │ Total     ৳2,500  │
│ 1. Rahim Uddin   Seat C1   ৳1,250                        │                   │
│ 2. Karim Uddin   Seat C2   ৳1,250                        │ [ Confirm & pay ] │
│                                              [ Change ]  │                   │
│ Before you pay                                           │                   │
│ · Seats held for CP-01 once you continue.                │                   │
│ · Cancellation rules: see the applicable policy.         │                   │
│ · Payment is handled by SSLCommerz.                      │                   │
│ [ ] I have read the fare and cancellation policy         │                   │
└──────────────────────────────────────────────────────────┴───────────────────┘
```

#### Content order

1. Checkout header with hold state.
2. Journey summary with Change.
3. Passenger summary with seats and per-passenger fare, with Change.
4. Fare breakdown: base, charges, discounts, total.
5. "Before you pay" rules: hold duration (`CP-01`), cancellation policy link, gateway statement.
6. Consent checkbox, not pre-checked.
7. Sticky summary with total and primary action.

#### States

| State | Visual |
|---|---|
| Hold active | Timer running; primary enabled. |
| Hold expiring | Amber timer; helper "Your reservation expires soon." |
| Hold expired | Timer danger; primary replaced by "Start again"; data preserved. |
| Fare changed | Banner: "The fare changed while you were booking." New total shown before hold. |
| Seat conflict | "Some seats are no longer available." Alternatives listed; no generic error. |
| Duplicate submit | Button disabled; "This request is already being processed." |

#### Copy

- H1: "Review your booking"
- Primary: "Confirm and pay"
- Hold: "Your seats are held until 14:32."
- Consent: "I have read the fare rules and cancellation policy."
- Gateway: "Payment is handled by SSLCommerz. We never see your card details."

#### Rules

- The hold is created only on confirmation.
- The total is the server-computed value.
- No card fields on this page.
- The cancellation link is present but content may be blocked by DQ-29.

**Implemented (2026-12-07).** P-06 ships at `/trains/[id]/review?hold={reference}`. The hold was
already created on the seat step, so this page never creates one. It shows the live countdown,
the passenger-to-seat assignments, contact details, and the server-computed fare and total,
with a release action and a link back to passenger details. Expiry replaces the summary with a
restart path. "Confirm and pay" stays disabled because the SSLCommerz handoff and
server-verified confirmation do not exist yet; ticket issuance remains blocked.

---

### 3.7 P-07 — Payment handoff

**Purpose:** create the payment attempt and hand over to SSLCommerz.
**Primary action:** Pay now.

#### Layout

Centred card, max 560 px, on `--color-bg`; checkout header with brand and secure indicator.

```text
┌──────────────────────────────────────────────┐
│  Secure payment                              │
│                                              │
│  Booking RM-7K4Q2P                           │
│  2 passengers · AC Chair                     │
│  Dhaka → Chattogram · Sat, 29 Nov 2026       │
│                                              │
│  Amount due                       ৳2,500     │
│                                              │
│  [ Pay now with SSLCommerz → ]               │
│                                              │
│  🔒 You will be redirected to SSLCommerz.     │
│  We never store your card details.           │
│                                              │
│  [ Return to booking ]                       │
└──────────────────────────────────────────────┘
```

#### Content order

1. Secure payment label and lock icon.
2. Booking reference, journey summary, passenger count.
3. Amount due, visually dominant.
4. Pay now button.
5. Gateway explanation and what happens next.
6. Return link.
7. Support reference in small text.

#### States

| State | Visual |
|---|---|
| Idle | Pay now enabled. |
| Initiating | Button loading, label "Starting secure payment…", page locked. |
| Redirecting | Full-card message "Redirecting to SSLCommerz…" with a manual link. |
| Gateway unavailable | Error card: "Payments are temporarily unavailable." Retry; booking preserved. |
| Attempt exists | "You already have a payment in progress." Check status; do not start a duplicate. |

#### Payment state variants

The brief's seven payment states map to the authoritative surfaces below. A browser return never
proves success; only server-to-server verification confirms the booking.

| # | UI state | Where it appears | Copy | Allowed action |
|---|---|---|---|---|
| 1 | Payment initiated | P-07 initiating | "Starting secure payment…" | Wait; the page locks |
| 2 | Redirecting to gateway | P-07 redirecting | "Redirecting to SSLCommerz…" | Manual link if the redirect stalls |
| 3 | Payment successful (unverified) | P-08 awaiting | "We are confirming your payment" | Check again; close page |
| 4 | Payment failed | P-08 failed | "Your payment was not completed" | Retry payment; change seats |
| 5 | Payment cancelled | P-08 failed variant | "You cancelled the payment" | Retry payment |
| 6 | Pending verification | P-08 awaiting | "Awaiting confirmation · last checked 14:32:10" | Check again |
| 7 | Verification in progress | P-08 awaiting | "We are checking with SSLCommerz" | Automatic polling; no duplicate attempt |

"Payment successful (unverified)" is deliberately not called "confirmed". The confirmed state is
shown only after verification and is the booking confirmation screen (§3.8).

#### Copy

- H1: "Secure payment"
- Primary: "Pay now with SSLCommerz"
- Note: "You will leave this site to complete payment."
- Pending note: "Your booking is not confirmed until we verify the payment."

#### Rules

- Never confirm a booking from this page.
- Never collect card data.
- One active attempt at a time.
- The amount comes from the server.

---

### 3.8 P-08 — Booking status and details

**Purpose:** tell the truth about a pending or resolved payment and show the full booking.
**Primary action:** Depends on state — View ticket, Retry payment, or Check again.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← My bookings                          Booking RM-7K4Q2P                     │
├──────────────────────────────────────────────────────────┬───────────────────┤
│  ◷ Awaiting confirmation                                 │ Journey           │
│  We are confirming your payment with SSLCommerz.         │ Dhaka → CTG       │
│  Last checked 14:32:10 · We check again automatically.   │ Sat, 29 Nov 2026  │
│                                                          │ 07:30 → 12:10     │
│  [ Check again ]   [ View booking ]                      │ AC Chair          │
│                                                          │ Seats C1, C2      │
│  Booking timeline                                        │ Total     ৳2,500  │
│  · 14:31 Booking created                                 │                   │
│  · 14:31 Payment initiated                               │ [ View ticket ]   │
│  · 14:32 Awaiting confirmation                           │                   │
│                                                          │ Need help?        │
│  Reference for support: pay_01J8X4C2                     │                   │
└──────────────────────────────────────────────────────────┴───────────────────┘
```

#### Content order

1. Back link and booking reference.
2. State banner: icon, passenger label, one-sentence explanation, last checked time.
3. Primary and secondary actions for the state.
4. Booking timeline.
5. Journey summary card.
6. Passenger and seat list.
7. Payment summary: amount, method label, attempt reference.
8. Support reference and help link.
9. Cancellation entry point, only when eligible (`CP-05`).

#### State banner variants

| State | Icon | Headline | Actions |
|---|---|---|---|
| Awaiting confirmation | Clock, info | "We are confirming your payment" | Check again, View booking |
| Confirmed | Check circle, success | "Your booking is confirmed" | View ticket, Email ticket |
| Payment failed | Alert, danger | "Payment failed" | Retry payment, Change seats |
| Expired | Clock, neutral | "This reservation expired" | Search again |
| Cancelled | X circle, neutral | "This booking was cancelled" | View refund status |
| Refunded | Check circle, success | "This booking was refunded" | View refund details |

#### Confirmation variant

When confirmed, this page becomes the booking confirmation screen:

- Success icon, "Booking confirmed".
- Booking reference, payment status, journey, passengers, seats, total paid.
- Actions: View ticket, Download ticket, Email ticket, Go to My bookings.
- A note that the ticket is also sent by email.

#### States

| State | Visual |
|---|---|
| Loading | Banner and summary skeleton; no false state. |
| Unknown reference | Safe not-found page, identical for wrong reference and unauthorised access. |
| Pending too long | "This is taking longer than usual." Support reference; no claim of failure. |
| Network loss | Offline banner; last known state with timestamp. |
| Verified after load | Banner updates in place with a polite announcement. |

#### Copy

- Pending: "We are confirming your payment. This usually takes a few seconds."
- Pending reassurance: "You can close this page. We will email you when it is confirmed."
- Confirmed: "Your booking is confirmed."
- Failed: "Your payment was not completed. Your seats may still be available."
- Expired: "This reservation expired at 14:32."

#### Rules

- Never show "confirmed" from a browser return alone.
- Polling is silent; only state changes are announced.
- The support reference is always visible on pending and failure states.
- The page survives refresh and is retrievable from My bookings.

---

### 3.9 P-09 — Digital ticket

**Purpose:** present a valid ticket per passenger.
**Status:** Blocked by DQ-07 for format and validity details.

#### Layout — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← My bookings                                             Ticket 1 of 2      │
│                                                                              │
│   ┌──────────────────────────────────────────────────────────────────────┐   │
│   │ RAILWAY                                        CONFIRMED             │   │
│   │                                                                      │   │
│   │ Rahim Uddin                                                          │   │
│   │ Subarna Express 701 · AC Chair                                       │   │
│   │ Sat, 29 Nov 2026 · 07:30 → 12:10                                     │   │
│   │ Dhaka → Chattogram                                                   │   │
│   │ Coach C · Seat C1 · Window                                           │   │
│   │                                                                      │   │
│   │ ┌──────────────┐   RM7K-4Q2P-9X3F                                    │   │
│   │ │  QR PLACEHOLDER │  Present this code with photo ID at boarding.    │   │
│   │ └──────────────┘                                                     │   │
│   │                                                                      │   │
│   │ Booking RM-7K4Q2P · Paid ৳2,500 · Issued 29 Nov 2026                 │   │
│   └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   [ Download PDF ]   [ Print ]   [ Email again ]   [ Cancel booking ]        │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### Content order

1. Back link and ticket pager.
2. Ticket card: brand, status, passenger, train, journey, seat, class, code, booking reference,
   amount paid, issue date.
3. Action row: download, print, email again, cancel (only when eligible).
4. Delivery status note: "Sent to rahim@example.com".
5. Support link.

#### States

| State | Visual |
|---|---|
| Loading | Ticket skeleton with reserved code area. |
| Code unavailable | Reference plus "Contact support" — never a blank ticket. |
| Email failed | Ticket still available; delivery note with re-send. |
| Cancelled | Ticket watermarked "Cancelled"; no boarding use. |
| Print | Print stylesheet: white background, no shadow, no navigation. |

#### Copy

- Code note: "Present this code with a photo ID at boarding."
- QR label: "QR code is a sample placeholder until inspection is approved."
- Email: "Ticket sent to rahim@example.com."
- Cancelled: "This ticket is no longer valid for travel."

#### Rules

- Code is text, not only an image.
- The QR is a visual placeholder; it is not proof of an implemented inspection system.
- The ticket contains no unnecessary personal data.
- Ticket format and validity follow DQ-07 and CP-17.

---

### 3.10 P-10 — Cancellation and refund

**Purpose:** show eligibility and consequence before commitment.
**Status:** Blocked by DQ-08 and DQ-13.

#### Layout

Three-step flow inside the account shell:

1. **Eligibility** — booking summary, eligibility result, rule that applied.
2. **Review** — original fare, cancellation charge, expected refund, timing, acknowledgement.
3. **Result** — cancellation confirmed, seats released, refund state.

#### Content order

1. Booking summary.
2. Eligibility banner: eligible or not, with the rule reference (`CP-05`).
3. Refund calculation: original fare, deduction, net refund, method, expected timing.
4. Passenger selection, only if partial cancellation is permitted.
5. Reason, only if policy requires it.
6. Acknowledgement checkbox naming the amount.
7. Destructive confirm button.
8. Result with refund state and reference.

#### Refund states

Use the five states from `FR-51`: **Requested, Approved, Processing, Completed, Failed**.
Do not collapse them into four. "Pending" is not a state label in this product.

#### States

| State | Visual |
|---|---|
| Not eligible | Rule and reason; no destructive action. |
| Eligible | Calculation and confirm. |
| Already cancelled | Result with refund state; no second cancellation. |
| Refund failed | Danger banner, reference, support route. |
| Partial cancellation | Per-passenger checkboxes and recalculated total. |

#### Refund history view

A separate tab within the account area, reachable from My bookings and the account menu; it is not
a new route. It lists every refund for the signed-in passenger:

| Column | Content |
|---|---|
| Refund reference | `RFD-...`, monospace |
| Booking | Reference and route |
| Amount | Refunded amount in BDT |
| State | Requested, Approved, Processing, Completed, Failed |
| Requested | Date and time |
| Updated | Last state change |
| Action | View booking; support link on Failed |

Desktop uses a table; mobile uses cards. The empty state says "No refunds yet." The view never
shows a refund as "Completed" before the gateway confirms it.

#### Copy

- H1: "Cancel booking"
- Confirm: "Cancel booking and refund ৳2,000"
- Acknowledgement: "I understand the cancellation charge and the refund amount."
- Result: "Your booking is cancelled. Your refund is Processing."

#### Rules

- Eligibility and refund come only from `CP-05` and `CP-06`.
- The refund never exceeds the captured amount.
- A failed refund is surfaced, not retried indefinitely.
- The confirmation names the exact amount and seats released.

---

### 3.11 P-11 — Guest booking lookup

**Purpose:** prove ownership of a guest booking.

| Element | Specification |
|---|---|
| Layout | Centred card, max 480 px |
| Fields | Booking reference; email or phone used at purchase |
| Primary | "Find my booking" |
| Error | "We could not find a booking with those details." Identical for wrong reference and wrong contact. |
| Security | Rate-limited; no account enumeration; no reference in the URL after submit. |
| Status | C — depends on DQ-16 guest booking. |

---

### 3.12 P-12…P-16 — Authentication

Shared layout: centred card, max 440 px, brand above, no footer, one primary action. Background
`--color-bg` with a subtle rail-line pattern at 3% opacity.

| Screen | Fields | Primary | Notes |
|---|---|---|---|
| P-12 Sign in | Email, password, remember me | Sign in | Generic failure; throttle message with wait time; link to forgot password. |
| P-13 Register | Email, password, confirm, full name, phone (C), language, terms consent | Create account | Duplicate email returns the same success screen; password policy stated before typing. |
| P-14 Verify | Token from link | Continue | Verified, expired, already used; resend link. |
| P-15 Forgot | Email | Send reset link | Always "If the address exists, a link was sent." |
| P-16 Reset | New password, confirm | Set new password | Single-use token; success signs out other sessions. |

States: idle, submitting, field error, throttled, expired token, success. Errors appear inline and in
a summary; no field is cleared on failure.

---

### 3.13 P-17 — Account overview

**Purpose:** orientation: next journey and recent activity.

| Region | Content |
|---|---|
| Greeting | "Hello, Rahim" plus account completeness prompt if needed |
| Next journey | Card with route, date, seats, status, View ticket / View booking |
| Recent bookings | Three most recent rows with status badges |
| Quick actions | Search trains, My bookings, Profile |
| Notifications | Unread count and link |
| Empty | "No upcoming journeys" plus Search trains |

Desktop: two columns (next journey 2/3, side panel 1/3). Mobile: stacked cards.

The account menu contains: Overview, My bookings, My tickets, Notifications, Profile, Security,
Sign out. "My tickets" opens P-18 filtered to confirmed bookings; "Notifications" opens the
notification panel below.

#### Account notifications

A side panel on P-17 (and a section in P-19 preferences) lists booking and ticket updates:

| Element | Specification |
|---|---|
| Item | Icon, title, one-line body, relative time, booking link |
| Types | Booking confirmed, payment failed, ticket issued, refund state changed |
| Read state | Unread dot plus text; "Mark all as read" |
| Empty | "No notifications yet." |
| Retention | Follows the booking record retention policy; no separate notification store is assumed |
| Preferences | Booking updates and ticket delivery are always on; optional marketing is not part of v1 |

Notifications never expose full payment details or identity numbers. A notification is a summary,
not the authoritative record; the booking detail page remains the source of truth.

---

### 3.14 P-18 — My bookings

**Purpose:** find one booking among many.

| Element | Specification |
|---|---|
| Tabs | All, Upcoming, Completed, Cancelled — underline style |
| Search | Optional reference search |
| Desktop | Table: reference, route, date, passengers, status, payment, total, action |
| Mobile | Cards with the same data, status badge top-right |
| Actions | View details, View ticket, Cancel when eligible |
| Empty | "No bookings yet" plus Search trains |
| Loading | Row skeletons, tabs stable |
| Error | "We could not load your bookings." Retry |

Cancelled and refunded bookings show the refund state, not only "Cancelled".

**Implemented account routes (2026-12-10).** `/dashboard/passenger` renders the P-17 overview,
`/dashboard/passenger/bookings` renders P-18 for every booking, `/dashboard/passenger/tickets`
shows P-18 filtered to `Confirmed` bookings as tickets, and `/dashboard/passenger/payments` lists
the payment attempts for the passenger's bookings. The ticket and payment lists are sub-views of
P-18, not new numbered pages. `/dashboard` is a shared entry point that redirects each signed-in
role to its own route root: `/dashboard/passenger` for a Passenger, `/dashboard/operator` for an
Operator, and `/dashboard/admin` for an Admin. The dashboard navigation, the account menu link, and
the path guards are chosen from the session role. Old `/account` and
`/dashboard/bookings|tickets|payments` paths redirect to their new locations.

---

### 3.15 P-19 — Profile

| Region | Content |
|---|---|
| Personal details | Full name, email, phone, language |
| Email change | Requires confirmation at the new address |
| Preferences | Notification choices, language |
| Save | Inline success message, not a disappearing toast |
| Danger zone | Account deletion route, only if approved (not in v1 unless a requirement exists) |

---

### 3.16 P-20 — Security

| Region | Content |
|---|---|
| Password | Change password form with current and new password |
| Sessions | Active sessions with device, location (coarse), last active, revoke |
| Sign out everywhere | Confirmation dialog naming the consequence |
| Last sign-in | Timestamp and method |

---

### 3.17 P-21 — Help and FAQ

| Region | Content |
|---|---|
| Search | "Search help" input |
| Topics | Booking, payment, ticket, cancellation, account |
| FAQ | Accordion, six to ten questions per topic |
| Contact | Support route per DQ-27; never a fake phone number |
| Status | Link to service status only if a page exists |

Content must not state unapproved policy. Where policy is open, say "The policy for this booking is
shown before you confirm."

---

### 3.18 P-45 — About (proposed)

| Region | Content |
|---|---|
| Hero | Short statement of the service and the market |
| How it works | Three steps |
| Trust | Security, payment partner, support |
| Coverage | Stations and routes, described as illustrative until data is approved |
| CTA | Search trains |

Status P: requires page-register approval. Until approved, About content can live on `/help`.

---

### 3.19 P-23 — Error pages

| Type | Layout |
|---|---|
| 404 | Centred, max 560 px: "We could not find that page." Search trains, Go home. |
| 403 | "You do not have access to this page." Go to your home; sign in as another account. |
| 500 | "Something went wrong." Reference id, Retry, Contact support. |
| Offline | Banner plus page-level state; preserved input. |
| Maintenance | "We are making improvements." Expected return only if known; status link. |

---

## 4. Back-office screens

### 4.1 P-24 — Operations dashboard

**Purpose:** show what needs attention now.

#### Layout

1. Page title, "Updated HH:MM" freshness badge, and date-range control (last 7 or last 30 days).
2. Seven stat cards for Admin: Total users, Total trains, Total bookings, Confirmed bookings, Total
   revenue, Pending payments, Pending refunds. Operator sees four: Total bookings, Confirmed
   bookings, Held right now, Pending payments.
3. Charts: booking trend (line), revenue trend (line, Admin), booking status distribution (bar),
   payment status distribution (donut).
4. Recent tables: bookings (Admin also sees the booking total), payments, users, audit activity.
5. Exception tiles: refunds, deliveries, reconciliation — reported as "Not tracked yet" while no
   module backs them.
6. Attention bar: real exceptions only, and it is absent when nothing needs attention.

#### Rules

- Every dashboard route requires a verified session. Guests are sent to sign in and returned to the
  requested page. The sidebar shows only the sections for the signed-in role, and a path outside the
  signed-in role's route root is refused and redirected to that role's own dashboard.
- Admin opens `/dashboard/admin`; Operator opens `/dashboard/operator`; Passenger opens
  `/dashboard/passenger`. `/dashboard` is shared and redirects by verified role.
- Figures come from `GET /api/v1/dashboard/overview?range=7|30`, which is guarded for Admin and
  Operator and refuses a passenger session. The server aggregates the selected window; the page
  renders what the API returned and never computes or invents a figure.
- Booking, confirmed-booking, and (Admin) revenue counts are scoped to the selected window with a
  delta against the preceding equal-length window. User and train counts are all-time. The freshness
  badge shows the response's `generatedAt`.
- Revenue is shown only to Admin. An Operator response contains no money key at all: no revenue card,
  no revenue trend, no amounts in the recent-bookings table, and no recent-payments panel.
- Revenue is net of completed refunds. A refunded booking keeps its original total in the booking
  list and the recent-bookings table, but stops contributing to the revenue card and trend once the
  reversal is `Completed`; `Processing` and `Failed` refunds do not reduce revenue. Only paid
  bookings are counted.
- A metric with no backing module is listed in the response's `notAvailable` and rendered as
  "Not tracked yet" with the reason. Pending refunds (blocked on DQ-13), deliveries, and
  reconciliation are reported this way today.
- A tile or panel links to a filtered list only when that page exists; otherwise it renders without a
  link rather than pointing at an unbuilt route.
- Empty state names the window ("No bookings in this period") and the freshness badge still shows the
  aggregation time. A failed request renders an error panel with the problem detail and a reload link,
  never stale or zeroed figures.

#### Operator variant

Served at `/dashboard/operator`. Remove revenue cards and user growth. Keep pending payments, holds,
exceptions, and today's bookings.

**Implemented (2026-12-10).** `/dashboard/admin` and `/dashboard/operator` now render live figures
from the dashboard aggregation endpoint. Both compose the same presentational sections
(`components/dashboard/OverviewSections.tsx`), so the variants cannot drift apart visually; the
role difference comes from the keys the service omits. The delivery queue and reconciliation
exception tables were replaced by "Not tracked yet" tiles because those modules do not exist yet; the
previous sample rows were removed. Detail pages for bookings, payments, refunds, deliveries,
reconciliation, reports, and audit are not built yet, so those cards are currently non-interactive.

---

### 4.2 P-25 — Booking search

| Element | Specification |
|---|---|
| Search | One field for a booking reference or the purchaser's email |
| Filters | State and an inclusive travel-date range |
| Table | Reference, purchaser, train, travel date, booking date, state, payment, total (Admin only), actions |
| Row action | Cancel (Admin and Operator) for a live booking; opens the cancellation preview dialog |
| Export | None yet |
| Empty | "No bookings match." Clear filters. |
| Error | Problem detail with retry; filters preserved |

**Purpose:** find any booking and read its state without leaving the list.

#### Layout

1. Page title with a role badge ("Admin view" or "Operator view") and one line of description.
2. Filter toolbar: search box, state select, travel-date range, Search, and Reset.
3. Table at `xl` and wider: Reference (with passenger and seat counts), Purchaser, Train (with
   class and coach), Travel, Booked (with the last update), State, Payment, Total for Admin, and
   Actions.
4. Card rows below `xl`, carrying the same fields as labelled pairs.
5. Footer: "Load more" while the cursor has another page, otherwise "End of list".

#### Rules

- Admin opens `/dashboard/admin/bookings`; Operator opens `/dashboard/operator/bookings`. Both see
  every booking, newest first. The route sits inside the role's own dashboard root, so a passenger
  session is redirected home and a guest is sent to sign in.
- The search box resolves by shape: an `RM-` reference is matched exactly after trimming and
  uppercasing; a complete email address is matched case-insensitively against the purchaser. A value
  that is neither is refused with a field-level message instead of an empty result.
- Travel dates bound the travel date inclusively. The two date inputs constrain each other in the
  browser, and a reversed pair is read as `[earlier, later]` before it reaches the API.
- The first page is rendered on the server with the caller's session cookie; search, filter, and
  "load more" requests continue client-side through the cursor. Applying a filter replaces the
  result set and returns to the first page.
- Money is Admin-only. The Operator response omits every money key, so no Total column is rendered
  and the page states that amounts are withheld rather than showing blank cells.
- Payment is stated from the stored flag, not inferred from the state: a `Confirmed` booking without
  a captured payment shows "Unpaid".
- Empty state says "No bookings match." and offers Clear filters; a failed request shows the problem
  detail with a retry action and keeps the current filters.
- Every row carries a Cancel action, shown disabled for a closed state (`Draft`, `Cancelled`,
  `Refunded`, `PartiallyRefunded`, `Abandoned`) with the reason in its title. The server preview
  remains the authority on eligibility.
- Opening the dialog reads `GET /api/v1/bookings/{ref}/cancel-preview` before enabling the confirm
  button. It shows eligibility, the refund rule, and the destination; the amount appears only in an
  Admin session because the Operator response omits the money key.
- Confirming requires a reason of 5–500 characters, calls `POST /api/v1/bookings/{ref}/cancel`, then
  reports the booking's new state and the refund outcome (`Completed`, `Processing`, `Failed`, or no
  refund due) in the same dialog and replaces the row in place. A failed reversal leaves the booking
  cancelled and says the refund is kept as Failed for manual retry.

**Implemented (2026-12-10).** `/dashboard/admin/bookings` and `/dashboard/operator/bookings` render
the shared `BookingsView` over `GET /api/v1/bookings`. Deferred elements of the original P-25
register are stated rather than mocked: the phone search (blocked on `DQ-22` phone collection), the
payment-state and train filters, the CSV export, and the row "Open" action (P-26 is not built). The
service filter has no data model at all. Tiles and panels on P-24 now link here, including the
state-filtered links from Confirmed, Held, and Pending payments. The per-row Cancel action is now
built on both routes: it reads the preview, requires a reason, reports the automatic refund outcome,
and stays provisional until `DQ-08`/`DQ-13` and `CP-05`/`CP-06` are approved.

---

### 4.3 P-26 — Booking detail and repair

**Purpose:** the single source of truth for one booking.

| Region | Content |
|---|---|
| Header | Reference, state badge (internal + passenger label), purchaser, total |
| Tabs | Overview, Passengers, Payments, Tickets, Deliveries, History |
| Overview | Journey, seats, fare snapshot, timeline |
| Payments | Attempts, gateway validation result, events, refunds |
| Tickets | Issued tickets, code state (never the full code unless permitted), delivery |
| Deliveries | Email attempts, provider status, re-send |
| History | Audit entries with actor, action, before/after, reason |
| Actions | Re-send ticket, controlled repair, view audit; refund approval only for Admin |

#### Controlled repair

- Repair type select, reason (required), evidence reference.
- Before/after diff.
- No repair that confirms a payment without gateway verification.
- Every repair is audited.

---

### 4.4 P-27 / P-28 — Refunds

| Screen | Content |
|---|---|
| Queue | Refund reference, booking, amount, state, age, requester, action |
| Detail | Original payment, captured amount, computed refund, rule, evidence, history |
| Actions | Approve, reject, record manual execution (Admin only) |
| States | Requested, Approved, Processing, Completed, Failed |
| Guardrail | Amount is read-only and computed; edits require a separate manual-refund path |

Operator sees refund state but cannot approve.

**Provisional (2026-12-10):** the P-25 row Cancel action is intended for **both** Admin and Operator and
cancels immediately with an automatic full refund, so the "Admin only" guardrail above is overridden.
The backend and the P-25 row action/dialog are implemented (`09` §11.3); the dedicated refund queue is
not built yet. An Operator never receives the refund amount, and a failed reversal leaves the booking
cancelled while the stored reason is shown.

---

### 4.5 P-29 — Reconciliation

| Region | Content |
|---|---|
| Period selector | Date range, gateway |
| Summary | Matched count/amount, unmatched count/amount, exceptions |
| Table | Payment/refund reference, booking, amount, gateway status, match status |
| Actions | View booking, export exceptions |
| Rule | Never change a payment outcome from this screen |

---

### 4.6 P-30 — Notifications and deliveries

| Region | Content |
|---|---|
| Filters | Type, status, date, recipient |
| Table | Recipient, type, related booking, attempt count, provider status, sent date |
| Detail | Payload summary (no secrets), attempts, bounce reason |
| Actions | Re-send, view booking |
| States | Queued, Sent, Delivered, Bounced, Failed |

---

### 4.7 P-31 — Reports

| Report | Content |
|---|---|
| Bookings | Volume by date, route, class, state |
| Revenue | Captured, refunded, net; Admin only |
| Payments | Attempts, success rate, failures |
| Refunds | Requested, completed, failed |
| Occupancy | Segment and class utilisation |
| User activity | Registrations, sign-ins, role changes |

Each report: date range, filters, chart plus table, export CSV/PDF. Charts include a table
alternative.

---

### 4.8 P-32 — Audit trail

| Element | Specification |
|---|---|
| Filters | Actor, entity type, entity id, action, date range |
| Table | Timestamp, actor, action, entity, reason, correlation id |
| Detail | Before/after diff, request metadata (no secrets) |
| Export | CSV |
| Rule | Append-only; no edit or delete action |

---

### 4.9 P-33 — Stations

| Region | Content |
|---|---|
| List | Code, name, local name, location, status, routes served |
| Form | Code, name, local name, location (district/division), status |
| Detail | Metadata and routes |
| Rules | Code immutable after use; deactivation not deletion |

---

### 4.10 P-34 — Routes

| Region | Content |
|---|---|
| List | Name, origin, destination, stops, distance, status |
| Editor | Ordered stop list with add, remove, reorder |
| Validation | At least two stops; no duplicate station; distance non-negative |
| Rules | Editing a route used by a service requires a new version or an effective date |

---

### 4.11 P-35 / P-36 — Schedules and services

| Region | Content |
|---|---|
| List | Train, route, departure, arrival, running days, status |
| Editor | Service code, route, running days, stop times, platform, coach composition, effective window |
| Validation | Times increase along the route; coach seat totals match inventory |
| Distinction | Recurring schedule vs dated service is labelled explicitly |

---

### 4.12 P-37 — Fares

| Region | Content |
|---|---|
| List | Service/route, class, base fare, charges, effective window, status |
| Editor | Service or route, class, base fare, charges, effective dates |
| Rules | Money is integer minor units; publishing creates a version; never edit a fare used by a booking |
| Status | C — depends on DQ-23 |

---

### 4.13 P-38 — Quotas

| Region | Content |
|---|---|
| List | Class, segment, quota, sold, held, remaining |
| Editor | Allocation per class and segment |
| Rules | Cannot exceed inventory; changes audited |
| Status | C — DQ-10, DQ-23 |

---

### 4.14 P-39 — Users and roles

| Region | Content |
|---|---|
| Search | Email or name |
| Filters | Role, status |
| Table | User, email, role, status, registered, last sign-in, action |
| Detail | Profile, bookings, sessions, role history |
| Role assignment | Radio: Passenger, Operator, Admin only |
| Account actions | Activate, deactivate, or suspend where permitted; each is audited |
| Guardrails | Elevation to Admin warns; no self-demotion without another Admin |

---

### 4.15 P-40 — Settings and parameters

| Section | Content |
|---|---|
| General | Product name, support route, timezone, languages (`CP-16`) |
| Booking | Hold duration (`CP-01`), payment timeout (`CP-02`), passenger limit (`CP-03`) |
| Payment | Gateway environment, enabled methods; secrets are masked and never editable in the UI |
| Notifications | Sender identity, retry policy (`CP-15`), template status |
| Account | Admin security settings |

Each parameter shows current value, unit, last changed by, effective time, and reason. Saving
requires a reason and is audited. Secrets and API keys are never displayed.

---

### 4.16 P-46 — Trains (proposed)

| Region | Content |
|---|---|
| List | Train name, number, type, classes, default coach composition, status |
| Form | Name, number, type, classes, and Coach & Seat Configuration: dynamic coaches with coach number, class, seat count, and automatic or custom seat numbers. One fare per travel class is entered with the composition; every coach of that class shares it. Capacity and the advertised "from" fare are derived from the configuration |
| Detail | Services using the train, composition history, per-class fares. A **View** row action opens a dated roster at `/dashboard/admin/catalogue/trains/[id]?date=YYYY-MM-DD` (Operator: `/dashboard/operator/trains/[id]?date=…`): train facts, sold/held/available counts, and each passenger's seat label, booking reference, and booking state. Backed by `GET /api/v1/trains/{id}/roster`; Admin and Operator read-only |
| Status | P — the backend roster endpoint is implemented; the detail page, date control, and row action are not built, and page-register approval is still pending |

---

### 4.17 P-47 — Payment attempts (proposed)

| Region | Content |
|---|---|
| List | Payment reference, booking, passenger, amount, method, transaction id, state, date |
| Filters | State, date, gateway, amount range |
| Actions | Open booking; no state changes |
| Status | P — read-only view; authoritative actions stay in P-26 |

---

### 4.18 P-48 — Issued tickets (proposed)

| Region | Content |
|---|---|
| List | Ticket reference, booking, passenger, train, journey date, status, issued date |
| Filters | Status, date, train |
| Actions | Open booking, view delivery status, re-send |
| Status | P — read-only list; issuance remains server-controlled |

---

## 5. Operator experience

The Operator uses the same back-office shell at `/dashboard/operator` with these differences:

| Area | Operator |
|---|---|
| Dashboard | Operational tiles only; no revenue analytics |
| Bookings | Full search and detail; controlled repair allowed |
| Tickets | Lookup and re-send allowed; no issuance |
| Notifications | Full delivery status and re-send |
| Refunds | Read-only state; cannot approve |
| Reconciliation | Read-only |
| Reports | Operational reports; no revenue configuration |
| Audit | Read-only |
| Catalogue | Trains: read-only list and dated passenger/seat roster; no edit, delete, status change, or fares |
| Other catalogue | Fares, quotas, stations, routes, services, users, and parameters are absent |

Operator navigation labels: Dashboard, Bookings, Trains, Tickets, Notifications, Reconciliation,
Reports, Audit. The role badge reads "Operator". Admin-only controls are absent, not disabled, and
are also refused server-side. Operator paths live under `/dashboard/operator`; Admin paths live
under `/dashboard/admin`; neither role can open the other's root.

---

## 6. Inspection screens (blocked)

Visual shell only; the actor and flow are unresolved (`RQ-01`).

| Screen | Shell |
|---|---|
| P-41 Scan | Focused, no sidebar; large code input; camera permission on activation; manual entry always available |
| P-42 Result | One verdict in 32–40 px type; icon + text + colour; passenger, journey, class, seat; first-use time |
| P-43 Manifest | Simple list; expected, boarded, not boarded; refresh |
| P-44 History | Recent validations; time, code, verdict, actor, note |

Do not build until `RQ-01` resolves. If offline validation is not approved, the screen fails closed
with a manual-reference fallback.

---

## 7. State matrix

Every data-bearing screen implements the states in `06` §6.1. The table below records the visual
treatment for the highest-traffic screens.

| Screen | Loading | Empty | Recoverable error | Success |
|---|---|---|---|---|
| P-01 Home | Static shell; station skeleton | — | Inline field errors | Search navigates |
| P-02 Results | 3 skeleton cards | Nearest dates | Error card + Retry | Result list |
| P-03 Detail | Timeline skeleton | Withdrawn service | Section error + Retry | Class selected |
| P-04 Seats | Map skeleton | No seats in class | Retry; selection preserved | Seats selected |
| P-05 Passengers | — | — | Field + server error | Advance to review |
| P-06 Review | Fare skeleton | — | Conflict alternatives | Hold created |
| P-07 Payment | Button loading | — | Gateway unavailable | Redirect |
| P-08 Status | Banner skeleton | — | Safe not-found | Confirmed / pending / failed |
| P-09 Ticket | Ticket skeleton | — | Code unavailable | Ticket shown |
| P-10 Cancel | Eligibility skeleton | — | Not eligible / refund failed | Cancelled + refund state |
| P-18 Bookings | Row skeletons | No bookings | Retry | Lists |
| P-24 Dashboard | Tile skeletons | Per-section empty state naming the window | Error panel with problem detail + reload | Tiles + charts |
| P-25 Search | Table skeleton | No matches | Retry | Table |
| P-26 Detail | Section skeletons | — | Section error | Full record |
| P-29 Reconciliation | Table skeleton | No settlement data | Partial failure stated | Matched/unmatched |
| P-31 Reports | Chart skeleton | No activity | Export failure | Figures + export |
| P-40 Parameters | List skeleton | — | Save conflict | New value + audit |
| P-41 Scan | Camera starting | — | Camera denied → manual | Input ready |
| P-42 Result | Verdict skeleton | — | Cannot validate now | Verdict |

---

## 8. Responsive behaviour

| Surface | Mobile (360–639) | Tablet (640–1023) | Desktop (1024+) |
|---|---|---|---|
| Header | 56 px; menu; auth icon | 64 px; condensed links | 72 px; full links |
| Home hero | 480 px; stacked search | 560 px; 2-column search | 600 px; single-row search |
| Results | Cards; filter sheet | 2-column cards | Filter rail + rows |
| Journey detail | Stacked; sticky CTA | 2 columns | Timeline + summary |
| Seat map | List view default; map opt-in | Map fits width | Map + sticky summary |
| Checkout | One step; sticky action | One step, wider | Form + summary |
| Ticket | Full-width card | Centred card | Centred card + actions |
| Account | List rows; bottom nav | 2-column cards | Sidebar + content |
| Back office | Drawer; table → cards | Icon sidebar; scroll tables | Fixed sidebar; dense tables |
| Inspection | One-handed, large verdict | Centred card | Centred, keyboard-first |

Rules: no horizontal page scroll at 320 px; tables become key-value cards; sticky actions never
cover a focused field; charts reflow to a table on mobile.

---

## 9. Baseline alignment and approvals needed

The current brief adds or changes the following relative to the approved page register. Each item
needs explicit approval before implementation.

| # | Item | Current baseline | Proposed treatment | Status |
|---|---|---|---|---|
| 1 | About page | Not in register | `/about` (P-45); also in footer. Registered in `06` §2.2 and shipped provisionally at the owner's request (2026-12-07) | P |
| 2 | Trains management | `trains` collection exists; no page | `/admin/catalogue/trains` (P-46) | P |
| 3 | Payments list | Payment data under booking detail | `/admin/payments` (P-47), read-only | P |
| 4 | Tickets list | Ticket data under booking detail | `/admin/tickets` (P-48), read-only | P |
| 5 | Separate Operator app | `06` UXD-01 shares one back office | Same shell, reduced navigation | Resolved by UXD-03 |
| 6 | Refund states | Brief lists 4 | Use 5 (`FR-51`) | Corrected |
| 7 | "Booking confirmation" page | Part of P-08 | Confirmed state of P-08 | Resolved |
| 8 | Home marketing sections | P-01 must not be a marketing carousel | Supporting sections below the search | Resolved |
| 9 | 12-hour time | Brief says "where appropriate" | 24-hour timetables; 12-hour reminders | Resolved |
| 10 | Dark mode | Not in v1 | Deferred | Resolved |

Items 1–4 are scope additions. P-45 was added to the page register in `06` §2.2 on 2026-12-07
at the owner's request; items 2–4 remain unregistered and must not be implemented until the
product backlog and page register are updated.

---

## 10. Traceability

| Screen group | Requirements | UX reference |
|---|---|---|
| Search and discovery | FR-01…FR-07 | `06` P-01…P-03 |
| Seat selection and hold | FR-08…FR-20, INV-01…INV-06 | `06` P-04…P-06 |
| Payment | FR-21…FR-38 | `06` P-07, P-08 |
| Ticket | FR-39…FR-45 | `06` P-09, P-11 |
| Cancellation and refund | FR-46…FR-53 | `06` P-10 |
| Account and auth | FR-09…FR-12, FR-75…FR-79 | `06` P-12…P-20 |
| Back office | FR-61…FR-74 | `06` P-24…P-40 |
| Inspection | Conditional on RQ-01 | `06` P-41…P-44 |

---

## 11. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-12-02 | Initial high-fidelity screen specification for passenger, Admin, and Operator surfaces; baseline deltas recorded | Senior Product Designer / UI/UX Architect |
| 0.2 | 2026-12-04 | P-39 role and status changes use a simple confirmation without a reason field | Senior Product Designer / UI/UX Architect |
| 0.3 | 2026-12-06 | Provisional class-and-capacity seat step shipped at `/trains/[id]/seats`; P-04 stays Conditional on DQ-10, with no seat numbers, no live availability, and Continue disabled until seat inventory and holds exist | Frontend |
| 0.4 | 2026-12-07 | Provisional P-05 passenger and P-06 review screens shipped at `/trains/[id]/passengers` and `/trains/[id]/review`; validation and the draft are client-only, no booking/hold/payment/ticket is created, identity (DQ-17) and phone (DQ-22) fields are omitted, and Confirm and pay stays disabled until DQ-10, CP-01, CP-03, and the booking engine exist | Frontend |
| 0.5 | 2026-12-07 | P-04 now uses the real coach/seat composition and live server availability; P-05 and P-06 read the server hold, show assigned seats, the countdown, and server totals, and release seats explicitly. Whole-run inventory is interim; payment and ticket issuance stay blocked | Frontend |
| 0.6 | 2026-12-07 | P-21 Help shipped at `/help` with topic and FAQ filtering; P-45 About shipped provisionally at `/about` at the owner's request with illustrative route and fare examples. Public routes moved under the `(public-route)` layout, which now owns the header, footer, and mobile tab bar | Frontend |
| 0.7 | 2026-12-07 | P-46 Add Train now includes the Coach & Seat Configuration section: dynamic coaches, class, seat count, automatic or custom seat numbers, and derived capacity | Frontend |
| 0.8 | 2026-12-08 | Dashboard routes are guarded by a verified Better Auth session in `proxy.ts` and again in the dashboard layout; the verified role selects the sidebar sections and refuses Admin-only sections to Operators | Frontend |
| 0.9 | 2026-12-08 | P-46 adds one fare per travel class to the Coach & Seat Configuration, shared by every coach of that class; capacity and the advertised "from" fare are server-derived, and existing trains without class fares keep the single train fare | Frontend |
| 0.10 | 2026-12-08 | P-04 adds a required travel-date field above the class list. Changing it refetches date-scoped availability, clears the selection, updates the banner and summary, and preserves `?date=` across reloads and sign-in; P-05 and P-06 show the held date and keep it in change links. Inventory is now per train and travel date until dated services exist | Frontend |
| 0.11 | 2026-12-09 | Passenger account area shipped: `/account` overview, `/account/bookings`, `/account/tickets`, and `/account/payments`, all inside the dashboard shell. `/dashboard` now sends passengers to `/account` instead of the public home page. Ticket issuance itself is still pending; tickets show confirmed bookings | Frontend |
| 0.12 | 2026-12-10 | Passenger account area moved under `/dashboard`: `/dashboard`, `/dashboard/bookings`, `/dashboard/tickets`, and `/dashboard/payments`. Dashboard navigation, the account menu link, and path guards are now selected from the session role, so staff and passengers each get their own links. Ticket issuance is still pending | Frontend |
| 0.13 | 2026-12-10 | Each role gets its own route root: passenger pages moved to `/dashboard/passenger`, `/dashboard/passenger/bookings`, `/dashboard/passenger/tickets`, and `/dashboard/passenger/payments`, while staff stay on `/dashboard/admin`. `/dashboard` is shared and redirects by session role. Public links, the account menu, and mobile tabs use the role-appropriate path, and old `/account` and `/dashboard/bookings|tickets|payments` URLs redirect | Frontend |
| 0.14 | 2026-12-10 | Operator dashboard shipped at `/dashboard/operator` as the operational P-24 variant: operational counts, ticket delivery trend, delivery queue, reconciliation exceptions, and audit activity. `proxy.ts` now allows only the signed-in role's own route root, so Admin, Operator, and Passenger cannot open each other's dashboards. Back-office register paths updated to `/dashboard/admin` and UXD-03 amended for separate role roots | Frontend |
| 0.15 | 2026-12-10 | P-24 sample figures replaced by live server aggregates from `GET /api/v1/dashboard/overview?range=7\|30` on both `/dashboard/admin` and `/dashboard/operator`. Window-scoped KPIs with prior-window deltas, zero-filled daily trends, state distributions, and the recent tables now come from the API; the freshness badge shows `generatedAt`. Refunds, deliveries, and reconciliation render "Not tracked yet" because no module backs them, and tiles link only to pages that exist. Operator responses contain no money key at all | Frontend |
| 0.16 | 2026-12-10 | P-25 booking search shipped at `/dashboard/admin/bookings` and `/dashboard/operator/bookings`: one search box resolving a reference or purchaser email, a state select, and an inclusive travel-date range over `GET /api/v1/bookings`, with server-rendered first page and cursor "Load more". Table/card columns cover reference, purchaser, train/class/coach, travel, booked and last update, state, and payment; Total is Admin-only because the API omits the money key for an Operator. Phone search, payment-state and train filters, CSV export, and the P-26 "Open" row action are deferred and stated as such; P-24 tiles and panels now link here | Frontend |
| 0.17 | 2026-12-10 | P-25/P-27 record the planned per-row Cancel action for Admin and Operator with an automatic full refund: the `09` §11.3 backend and its cancel-preview are implemented provisionally, there is no approval step (overriding the "Admin only" guardrail), an Operator sees no amount, and a failed reversal leaves the booking cancelled with the stored reason. The row action and dialog are not built yet | Backend |
| 0.18 | 2026-12-11 | P-25 now renders the per-row Cancel action for Admin and Operator. The dialog loads the cancel preview, requires a 5–500 character reason, shows the refund rule, destination, and an Admin-only amount, then reports the refund state and updates the row in place; closed bookings keep a disabled action with the reason in its title. Provisional on DQ-08/DQ-13 and CP-05/CP-06; the P-27 refund queue is still unbuilt | Frontend |
| 0.19 | 2026-12-11 | P-24 revenue is now net of completed refunds: a refunded booking stops contributing to the revenue card and trend while keeping its original total in the booking list and recent-bookings table. Processing and failed reversals are not deducted, and only paid bookings are counted | Backend |
| 0.20 | 2026-12-11 | P-46 records the dated train roster backed by the new `GET /api/v1/trains/{id}/roster`: train facts, per-class and per-coach sold/held/available counts, and each occupant's seat label, booking reference, and state. `GET /api/v1/trains` is now readable by an Operator, and P-46 is registered as a read-only Operator projection under `/dashboard/operator/trains`. The detail page, date control, row action, and page-register approval remain pending | Backend |
