# Google Stitch Prompt Pack — Railway Ticket Booking System

**Document status:** Draft for review — version 0.1
**Date:** 2026-12-02
**Author:** Senior Product Designer / Design Systems Architect
**Inputs:** `docs/design/design-system.md`, `docs/design/screen-specification.md`, `docs/agile/06-ux-design.md`
**Purpose:** Prescriptive, copy-paste prompts for generating the product's high-fidelity screens in Google Stitch with one consistent visual language.

---

## 0. How to use this pack

1. Read `docs/design/design-system.md` once. It defines the tokens every prompt repeats.
2. Read `docs/design/screen-specification.md` for the screen you are about to generate.
3. Open Google Stitch and start a **new project per surface group** (Passenger, Back office, Mobile).
4. Paste the **Style Lock** (§3.1) first, then the screen prompt. Each prompt assumes the Style Lock
   is prepended; the first screen includes a full worked example.
5. Generate **one screen per prompt**. Do not ask Stitch for a whole flow in one generation.
6. Review the output against the consistency checklist (§8) before generating the next screen.
7. Use the repair prompts (§7) for targeted fixes. Do not regenerate a good screen from scratch
   because one label is wrong.
8. Export approved screens to Figma for hand-off. Treat exported code as a visual reference, not
   production code.

**Rule:** Stitch produces static visual designs, not working software. Screens must not imply that
payment, seat locking, ticket validation, or email delivery is implemented.

---

## 1. Mode details

Google Stitch changes frequently. These mode settings describe the *intent* of each mode so the
pack still applies if the labels change.

### 1.1 Tool mode

| Mode | Use | Avoid |
|---|---|---|
| **Standard / production** | Every committed screen in this pack. Prioritises fidelity to the prompt and the reference system. | — |
| **Experimental / creative** | Early moodboards, hero photography exploration, layout divergence. | Never use for final screens or for consistency-critical screens (checkout, ticket, admin tables). |

If the tool offers a choice between a faster model and a higher-fidelity model, use the
higher-fidelity one for checkout, ticket, and admin data screens.

### 1.2 Prompt mode

| Setting | Decision |
|---|---|
| Prompt style | Prescriptive: role, screen, platform, layout, components, copy, constraints. |
| Scope | One screen per generation. |
| Length | Keep the screen-specific prompt under roughly 350 words; the Style Lock adds ~180 words. If the tool truncates, split the screen into vertical regions and generate them separately. |
| Input | Text first. Add one reference image only for the home hero or a moodboard; do not feed mismatched references into checkout screens. |
| Output | High-fidelity static UI, light theme, production-quality. |
| Code | Exported code is a reference. Never present it as the implementation. |

### 1.3 Device mode

| Target | Viewport | When |
|---|---|---|
| Desktop | 1440×1024 | Default for every screen. |
| Mobile | 390×844 | Separate prompt for passenger and operator mobile. |
| Tablet | 768×1024 | Only where the screen has a distinct tablet layout (results, checkout, admin tables). |

Do not ask for "responsive" in a single generation. Generate desktop first, freeze it, then generate
the mobile variant using the desktop screen as the visual reference.

### 1.4 Content mode

- Use the same sample data across every screen (§3.2).
- Write real English copy, not lorem ipsum.
- Use `৳` BDT amounts and 24-hour times.
- Label sample and demo data where the screen could be mistaken for live operations.
- Keep policy values as placeholders: "Held until 14:32" is a UI sample, not a policy decision.

### 1.5 Iteration mode

| Step | Action |
|---|---|
| 1 | Generate the screen. |
| 2 | Compare against the checklist in §8. |
| 3 | Fix one issue at a time with a repair prompt (§7). |
| 4 | Freeze the approved screen and name it with its screen ID. |
| 5 | Generate the next screen using the frozen screen as a style reference where the tool allows it. |

Never iterate on two screens at once. Drift is cumulative.

---

## 2. Consistency design

Consistency is enforced by five locks applied to every generation: style, navigation, content,
components, and states.

### 2.1 Style Lock (prepend to every prompt)

```text
STYLE LOCK — apply to every screen.

You are designing a production-quality web application for a Bangladesh railway ticket booking platform. The visual direction is modern, calm, trustworthy, and premium: a well-designed travel product with fintech-grade clarity. Light theme only.

Colours: primary deep railway green #087443; primary dark #075B36; navy #172B4D; warm amber accent #F4B544; page background #F8FAFC; white surfaces #FFFFFF; primary text #172033; muted text #64748B; borders #E2E8F0. Amber is an accent only and must never be used as text on white. Use green sparingly for primary actions, active navigation, and selected states. Status colours: success #05603A on #ECFDF3; warning #93370D on #FFFAEB; danger #B42318 on #FEF3F2; info #175CD3 on #EFF8FF. Always pair status colour with a text label and an icon.

Typography: Inter for Latin text, Noto Sans Bengali for Bangla. Clear hierarchy: 36px page title, 24px section heading, 16px body, 14px labels and helper text, 12px captions. Use tabular numerals for prices, times, seat numbers, and references. Currency is Bangladeshi Taka shown as ৳2,500.

Layout: 8-point spacing; 1280px maximum content width; 24–32px gutters; 8px input and button radius; 12–16px card radius; 1px #E2E8F0 borders; soft shadows; generous whitespace; left-aligned content. Buttons and inputs are 44px high. Cards use 24px padding. No dense walls of text.

Components: shadcn/ui-style components with restrained styling. One filled primary button per viewport. Secondary actions are outline or ghost. Inputs have visible labels above the field. Tables use aligned columns, tabular numbers, and a clear header.

Imagery: one authentic railway photograph on the home hero only, with a dark green/navy scrim for text contrast. Use simple line icons elsewhere. No generic AI travel imagery, no watermarks, no fake live-train screens.

Accessibility: WCAG 2.1 AA contrast, visible focus rings, 44px touch targets, labels on every input, and text plus colour for every status.

Use realistic Bangladeshi railway sample data, clearly illustrative. Do not invent business policies such as refund percentages, cancellation windows, hold durations, or purchase limits. Show those as configurable placeholders only.

Do not use dark mode, glassmorphism, decorative gradients, 3D, neon, cartoon mascots, lorem ipsum, excessive animation, or a generic AI dashboard look.
```

### 2.2 Navigation Lock

| Surface | Locked navigation |
|---|---|
| Public desktop | Brand left; `Search`, `My bookings`, `About`, `Help`; `Sign in` or account menu right. Brand is the home link. |
| Public mobile | 56px header; bottom bar with `Home`, `Search`, `Bookings`, `Account`. |
| Checkout | Minimal header: brand, step indicator, Help. No footer, no marketing, no bottom bar. |
| Admin sidebar | Overview: Dashboard. Management: Trains, Stations, Routes, Schedules, Fares. Operations: Bookings, Payments, Tickets, Refunds, Notifications, Reconciliation. System: Reports, Audit Logs, Settings. |
| Operator sidebar | Dashboard, Bookings, Tickets, Notifications, Reconciliation, Reports, Audit. Admin-only items are absent, not disabled. |

### 2.3 Content Lock

Use this exact data unless a screen needs a different row:

| Field | Value |
|---|---|
| Passenger | Rahim Uddin |
| Email | rahim.uddin@example.com |
| Phone | +880 1712 345678 |
| Booking reference | `RM-7K4Q2P` |
| Payment reference | `pay_01J8X4C2` |
| Ticket code | `RM7K-4Q2P-9X3F` |
| Train | Subarna Express 701 |
| Class | AC Chair |
| Coach / seats | Coach C · Seat C1 (window), Seat C2 (aisle) |
| Route | Dhaka → Chattogram |
| Date | Sat, 29 Nov 2026 |
| Time | 07:30 → 12:10 (4h 40m) |
| Fare | Base ৳2,200 + charges ৳300 = ৳2,500 |
| Refund example | Original ৳2,500 − charge ৳500 = ৳2,000 |
| Admin user | Nusrat Jahan (Admin) |
| Operator user | Tanvir Ahmed (Operator) |
| Stations | Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, Rangpur, Cumilla, Cox's Bazar |

All values are illustrative. The date is not a live timetable, and the refund example is a layout
sample, not a cancellation policy. Hold times and refund deductions come from `CP-01` and `CP-06`.

### 2.4 Component Lock

Use these names and anatomies in every prompt:

| Component | Locked anatomy |
|---|---|
| Public header | 72px, brand left, 5 links, account right, 1px bottom border |
| Journey search card | From / swap / To / date / passengers / primary button |
| Service card | Train name + number → timeline → class & fare row → action |
| Journey timeline | Station, time, duration line, stop count |
| Seat map | Coach tabs, legend, aisle, 40px seats, five states |
| Fare summary | Base, charges, divider, total |
| Hold timer | Clock icon, "Held until 14:32", fixed height |
| Status badge | Dot + text, 24px high, status palette |
| Stepper | 4 steps, numbered circles, text plus position |
| Data table | Header, 56px rows, aligned numerics, named row action |
| Stat card | Label, large value, delta with arrow and text, icon |
| Empty state | Icon, title, explanation, one or two actions |
| Error panel | Icon, what happened, what was preserved, next action, reference ID |
| Ticket card | Brand, status, passenger, journey, seat, code, footer |

### 2.5 State Lock

For every data-bearing screen, design these states as separate Stitch screens when requested:

| State | Visual rule |
|---|---|
| Loading | Layout-shaped skeletons; no spinner-only page |
| Empty | Explain why; offer one next action |
| Recoverable error | Say what happened, what is preserved, and the retry |
| Blocking error | Plain explanation, reference ID, support route |
| Pending | Honest status with last-checked time; never a false success |
| Success | Page-level confirmation that survives refresh |

Do not ask one generation to show all states. Generate the default screen first, then one state per
follow-up prompt.

### 2.6 Screen naming

Name every Stitch frame with the screen ID and state:

```text
P-01 Home — default — desktop
P-02 Results — empty — desktop
P-06 Review — hold warning — desktop
P-04 Seats — default — mobile
P-24 Admin dashboard — default — desktop
```

This keeps the file list traceable to `screen-specification.md`.

---

## 3. Prescriptive master prompt

Use this once at the start of a project, or as the first message in a new Stitch project, to set the
product context. It is not a screen prompt.

```text
You are the senior product designer for a Bangladesh railway ticket booking platform. Design a complete, connected, production-quality web application, not a landing page.

The product lets passengers search trains between stations, compare schedules and fares, check segment-based seat availability, select seats, hold them briefly, pay through SSLCommerz, receive an electronic ticket, and manage or cancel bookings. Administrators manage users, trains, stations, routes, schedules, fares, bookings, payments, refunds, tickets, notifications, reports, audit logs, and settings. Railway operators use the same back office with a reduced, operational navigation and no administrative controls.

There are exactly three roles: Passenger, Admin, and Operator. Do not add a fourth role. Ticket inspection is conditional and must not be designed as an implemented feature.

The design must feel like a modern travel product combined with a well-designed fintech product: calm, premium, trustworthy, and precise. Deep railway green #087443, navy #172B4D, warm amber #F4B544, off-white #F8FAFC, white surfaces, dark slate text #172033, muted slate #64748B, light borders #E2E8F0. Inter typography with Noto Sans Bengali support. 8-point spacing. 44px controls. Generous whitespace. Restrained shadows. One primary action per screen.

Respect these product truths in every screen:
- Seat availability is per journey segment, not for the whole train.
- The server computes fares and totals; the interface never implies the client can set a price.
- A returned browser page does not confirm payment. A booking is confirmed only after server-side verification.
- A ticket exists only after verified payment.
- Duplicate payment notifications must never create duplicate tickets or payments.
- Refunds never exceed the captured amount and depend on configurable policy.
- The interface never invents refund percentages, cancellation windows, hold durations, or passenger limits.

Design desktop, tablet, and mobile layouts. Design loading, empty, error, pending, and success states, not only the happy path. Do not use dark mode, glassmorphism, decorative gradients, 3D, neon, cartoon mascots, lorem ipsum, or generic AI dashboard styling.

Deliver a coherent product ecosystem with a single visual language.
```

---

## 4. Screen prompt template

Every screen prompt follows this shape. The Style Lock is prepended separately.

```text
SCREEN: [ID and name]
PLATFORM: [Desktop web 1440×1024 / Mobile web 390×844 / Tablet 768×1024]
GOAL: [the one decision this screen supports]
STATUS: [Fixed / Conditional / Blocked / Proposed]

LAYOUT (top to bottom):
1. [header / nav]
2. [primary content region]
3. [secondary region]
4. [sticky action or summary]

CONTENT:
- [section and exact copy]
- [data rows]
- [empty/help text]

COMPONENTS:
- [component names from the Component Lock]
- [states shown]

COPY:
- H1: "..."
- Primary action: "..."
- Supporting: "..."

CONSTRAINTS:
- [business rules this screen must not violate]
- [what must not appear]

DELIVER: one high-fidelity static screen. No code. No additional screens.
```

---

## 5. Screen prompts

> Prepend the **Style Lock** (§2.1) to each prompt below. The first prompt is shown in full as a
> worked example.

### S-00 — Design system sheet (generate first)

```text
SCREEN: Design system foundations sheet
PLATFORM: Desktop canvas, 1440×1024

Create a clean design-system reference sheet for a railway ticket booking product. Show, in labelled sections:

1. Colour swatches with hex values: primary #087443, primary dark #075B36, navy #172B4D, amber #F4B544, background #F8FAFC, surface #FFFFFF, text #172033, muted #64748B, border #E2E8F0, success #05603A/#ECFDF3, warning #93370D/#FFFAEB, danger #B42318/#FEF3F2, info #175CD3/#EFF8FF.
2. Type scale samples: 36px page title, 30px section heading, 24px card heading, 16px body, 14px label, 12px caption. Use Inter.
3. Buttons: primary, secondary, outline, ghost, danger, disabled, loading. 44px height, 8px radius.
4. Inputs: rest, focus, error, disabled. 44px height, visible label, helper text.
5. Status badges: Confirmed, Awaiting confirmation, Payment failed, Refund processing, On hold.
6. Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64.
7. Radius and elevation samples.
8. Seat states: available, selected, on hold, booked, unavailable, each with icon/pattern and text.

Keep the sheet on a white background with generous whitespace. No dark mode. Label each section clearly.
```

### S-01 — Home (desktop)

```text
SCREEN: P-01 Home — default — desktop
PLATFORM: Desktop web, 1440×1024
GOAL: Start a journey search and build trust.
STATUS: Fixed

LAYOUT:
1. Public header: brand "RAILWAY" left; links Search, My bookings, About, Help; "Sign in" button right.
2. Full-width hero, 580px tall, authentic railway photograph with a deep green-to-navy scrim. Left-aligned headline and supporting line. A white journey search card overlaps the bottom edge of the hero.
3. Search card: From "Dhaka" with a searchable combobox, a circular swap button between fields, To "Chattogram", date "Sat, 29 Nov 2026", passengers "1", and a green "Search trains" button.
4. A slim resume banner below the search card: "You have a reservation held until 14:32" with route "Dhaka → Chattogram · 2 passengers" and a "Continue" link.
5. Popular routes: five cards — Dhaka → Chattogram, Dhaka → Sylhet, Dhaka → Rajshahi, Dhaka → Khulna, Dhaka → Rangpur. Each shows a starting fare and a "Search" link.
6. "How it works": three steps — Search trains, Choose seats, Pay securely — with simple line icons.
7. "Why book with us": four features — availability checked at reservation, server-verified fares, secure SSLCommerz payment, ticket by email and account.
8. "Simple booking process": a four-step horizontal timeline.
9. "Travel information": three editorial cards with short titles.
10. FAQ: six accordion rows, first closed.
11. Support CTA band and a professional 4-column footer.

COPY:
- H1: "Your journey starts here"
- Support: "Search trains, compare fares, and book with confidence."
- Primary: "Search trains"
- Availability note: "Sample routes shown. Availability is checked when you search."

CONSTRAINTS:
- The search card is the only saturated green block above the fold.
- Do not claim live availability or show real-time train data.
- No carousel, no autoplay video, no more than one primary button.
- Show the BDT symbol ৳ for all fares.

DELIVER: one high-fidelity desktop home page. No code.
```

### S-02 — Home (mobile)

```text
SCREEN: P-01 Home — default — mobile
PLATFORM: Mobile web, 390×844

Adapt the desktop home page to mobile:
- 56px header with brand and a menu icon.
- Hero 460px tall with the same photograph and scrim.
- Headline 38px, supporting line 17px.
- Search card stacked: From, swap button inline, To, date, passengers, full-width "Search trains" button.
- Resume banner stacked with a full-width Continue link.
- Popular routes as a horizontally scrollable row of compact cards, with the first card fully visible.
- How it works as three stacked steps.
- Why book with us as a 2×2 grid.
- FAQ as accordion rows.
- Footer collapsed into accordion groups.
- Bottom navigation: Home, Search, Bookings, Account, 64px tall with safe-area padding.

Keep the same colours, type, and components. No horizontal page scroll. Do not show a desktop layout squeezed into a phone.

DELIVER: one high-fidelity mobile home screen.
```

### S-03 — Search results (desktop)

```text
SCREEN: P-02 Search results — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Journey summary bar spanning the content width: "Dhaka → Chattogram", "Sat, 29 Nov 2026", "1 passenger", and a "Modify search" outline button.
3. Left filter rail, 280px: Departure time checkboxes (Early, Morning, Afternoon, Evening), Arrival time, Travel class, Price range, Train type, and "Clear all" link. Use a white card with 1px border.
4. Main results column: toolbar with "12 trains", a sort select "Departure time", and a compact filter button hidden on desktop.
5. Six service cards. First card: "Subarna Express 701", badge "Intercity"; timeline "07:30 Dhaka — 4h 40m — 12:10 Chattogram"; two class rows: "AC Chair ৳1,250 · 42 seats" and "AC Berth ৳1,800 · 12 seats"; primary link "View seats".
6. Second card sold out in one class; third card has a "Sold out" state; others normal.
7. Pagination at the bottom: "Page 1 of 2" with Previous and Next.

COPY:
- H1: "Trains from Dhaka to Chattogram"
- Result count: "12 trains"
- Availability: "Seats are confirmed when you reserve."
- Sold out: "Sold out for this class"

CONSTRAINTS:
- Availability is segment-based and described as a hint, not a guarantee.
- Do not show seat numbers on the results page.
- Do not use green for sold out; use a neutral badge with text.
- Sort and filters must look like real controls, not decoration.

DELIVER: one high-fidelity desktop results screen.
```

### S-04 — Search results (mobile)

```text
SCREEN: P-02 Search results — default — mobile
PLATFORM: Mobile web, 390×844

Adapt the results page:
- 56px header with back arrow, "Dhaka → Chattogram", and a filter icon with a badge showing "2".
- Summary row: date and passenger count, with "Modify" as a text link.
- A horizontally scrollable row of filter chips: "Departure", "Class", "Price", "Train type".
- Service cards stacked, one per row: train name and number, timeline stacked vertically, class rows with fare and seat count, and a full-width "View seats" button.
- Sold-out card visible with a disabled action and reason.
- Sticky bottom bar: "12 trains" on the left and "Sort" on the right.
- No bottom navigation on this screen; the back arrow is the primary escape.

Keep the same card anatomy and colours. No horizontal overflow.

DELIVER: one high-fidelity mobile results screen.
```

### S-05 — Journey detail (desktop)

```text
SCREEN: P-03 Journey detail — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "Back to results", train name "Subarna Express 701", and date "Sat, 29 Nov 2026".
3. Two columns: left 1fr, right 360px sticky summary.
4. Left: a vertical journey timeline with six stops — Dhaka 07:30, Cumilla 10:35, Chattogram 12:10, plus intermediate stops. Show duration between stops and a "Show all stops" link.
5. Travel classes as three selectable cards: AC Chair ৳1,250 / 42 seats, AC Berth ৳1,800 / 12 seats, Shovan ৳650 / Sold out. Selected card uses a green border and a radio indicator.
6. A fare breakdown card: Base fare ৳1,100, Charges ৳150, Total ৳1,250.
7. A note: "Fares are confirmed by the server when you continue."
8. Right summary: selected class, fare, availability, "Continue with AC Chair" primary button, and a small cancellation-policy link.

COPY:
- H1: "Subarna Express 701"
- Primary: "Continue with AC Chair"
- Availability: "42 seats available for Dhaka → Chattogram."
- Policy link: "Cancellation policy"

CONSTRAINTS:
- Availability is for the selected segment only.
- Do not show a fare of ৳0 for a missing fare; omit the class with a note.
- Do not include payment fields.

DELIVER: one high-fidelity desktop journey detail screen.
```

### S-06 — Seat selection (desktop)

```text
SCREEN: P-04 Seat selection — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Checkout header: brand, step indicator "Step 2 of 4 · Seats", "Need help?" link. No footer.
2. Coach tabs: C, D, E; C selected.
3. Legend row: Available, Selected, On hold, Booked, Unavailable — each with a distinct icon or pattern, not colour alone.
4. Main seat map in a white card: 2+2 layout with a centre aisle, 40px seats, window markers, seat labels A1–A4, B1–B4, C1–C4, D1–D4. Show C1 and C2 selected green with a check; B3 on hold with a hatched amber fill and clock; A4 booked with an X; D2 unavailable with a slash.
5. Left/below the map: "Let us choose seats for you" secondary action.
6. Right sticky summary: "Your selection", two rows "Seat C1 · Window ৳1,250" and "Seat C2 · Aisle ৳1,250", "2 of 2 seats selected", total ৳2,500, primary "Continue", and a text link "Choose from list".
7. A segment notice above the map: "Showing seats for Dhaka → Chattogram only."

COPY:
- H1: "Choose your seats"
- Primary: "Continue"
- Notice: "Seats are shown for your journey segment only."

CONSTRAINTS:
- Never imply a seat is free for the whole train route.
- Do not use colour as the only difference between seat states.
- Keep the summary visible without scrolling on a 1024px-tall viewport.

DELIVER: one high-fidelity desktop seat selection screen.
```

### S-07 — Seat selection (mobile)

```text
SCREEN: P-04 Seat selection — default — mobile
PLATFORM: Mobile web, 390×844

Adapt seat selection for mobile:
- 56px checkout header with back arrow and "Step 2 of 4".
- Segment notice in a soft info panel.
- Default to a list view grouped by coach: "Coach C" with rows "C1 · Window · ৳1,250" and "C2 · Aisle · ৳1,250", each with a checkbox. Selected rows use a green left border and check.
- A segmented control at the top: "List" and "Map". Map is available but not default.
- Sticky bottom summary above the safe area: "2 seats · ৳2,500" and a full-width Continue button.
- A text link "Let us choose seats".

Do not squeeze the desktop map into the phone. The list is a first-class view.

DELIVER: one high-fidelity mobile seat selection screen.
```

### S-08 — Passenger details (desktop)

```text
SCREEN: P-05 Passenger details — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Checkout header, "Step 3 of 4 · Passengers".
2. Two columns: form 1fr, sticky summary 360px.
3. Form: Passenger 1 card with seat badge "C1", fields Full name, Age, Gender, Identity document type (optional), Identity document number (masked), and a checkbox "This passenger is the purchaser". Passenger 2 card with seat "C2" and the same fields.
4. Contact details card: contact name, email, phone, preferred language, and notification checkboxes.
5. A privacy note: "We use these details only for this booking and your ticket."
6. Right summary: journey, passengers, seats, total ৳2,500, primary "Continue to review".
7. One field shows an inline error example: "Enter the name as printed on the ID."

COPY:
- H1: "Passenger details"
- Helper: "Enter names exactly as they appear on the ID used at boarding."
- Primary: "Continue to review"

CONSTRAINTS:
- Do not collect payment data.
- Do not show the full identity number after entry; mask it.
- Keep all entered values visible; do not clear fields on error.

DELIVER: one high-fidelity desktop passenger details screen.
```

### S-09 — Review and hold (desktop)

```text
SCREEN: P-06 Review and hold — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Checkout header, "Step 4 of 4 · Review", hold timer "Held until 14:32" in a neutral pill on the right.
2. Two columns: review 1fr, sticky fare summary 360px.
3. Review sections:
   - Journey: "Subarna Express 701 · Sat, 29 Nov 2026 · 07:30 → 12:10 · Dhaka → Chattogram · AC Chair" with a "Change" link.
   - Passengers: two rows, "Rahim Uddin · Seat C1 · ৳1,250" and "Karim Uddin · Seat C2 · ৳1,250", with a "Change" link.
   - Fare breakdown: Base fare ৳2,200, Charges ৳300, divider, Total ৳2,500.
   - "Before you pay": three bullet lines — seats held for a configurable period, cancellation rules link, payment handled by SSLCommerz.
   - Consent checkbox: "I have read the fare rules and cancellation policy."
4. Right summary: total ৳2,500 and primary "Confirm and pay".
5. A small secure note: "We never see your card details."

COPY:
- H1: "Review your booking"
- Primary: "Confirm and pay"
- Hold: "Your seats are held until 14:32."

CONSTRAINTS:
- Do not invent the hold duration; show it as a sample time.
- No card fields on this page.
- The consent checkbox is not pre-checked.
- The cancellation link may point to a policy page that is pending approval.

DELIVER: one high-fidelity desktop review screen.
```

### S-10 — Payment handoff (desktop)

```text
SCREEN: P-07 Payment — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Minimal checkout header: brand left, "Secure payment" with a lock icon, Help link right.
2. Centred white card, 560px wide, on the off-white background.
3. Card content: "Secure payment" title; booking reference RM-7K4Q2P; "2 passengers · AC Chair"; "Dhaka → Chattogram · Sat, 29 Nov 2026"; a divider; "Amount due" with ৳2,500 in 36px bold; a full-width primary "Pay now with SSLCommerz" button.
4. Below the button: a lock icon and "You will be redirected to SSLCommerz. We never store your card details."
5. A secondary text link "Return to booking".
6. Small print: "Your booking is not confirmed until we verify the payment."

COPY:
- H1: "Secure payment"
- Primary: "Pay now with SSLCommerz"
- Pending note: "Your booking is not confirmed until we verify the payment."

CONSTRAINTS:
- Do not show card number, CVV, or any card form.
- Do not show a success state on this screen.
- Do not add navigation or footer links beyond Help and Return.

DELIVER: one high-fidelity desktop payment handoff screen.
```

### S-11 — Payment pending (desktop)

```text
SCREEN: P-08 Booking status — awaiting confirmation — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "My bookings" and booking reference "RM-7K4Q2P".
3. Two columns: status 1fr, journey summary 360px.
4. Status card: a large info icon and headline "We are confirming your payment"; supporting text "This usually takes a few seconds. You can close this page."; facts "Booking RM-7K4Q2P", "Amount ৳2,500", "Last checked 14:32:10"; primary "Check again" and secondary "View booking".
5. A timeline: "14:31 Booking created", "14:31 Payment initiated", "14:32 Awaiting confirmation".
6. A support line: "Reference for support: pay_01J8X4C2".
7. Right: journey summary with route, date, time, class, seats, total, and a disabled "View ticket" action with the note "Available after confirmation".

COPY:
- H1: "Awaiting confirmation"
- Body: "We are confirming your payment with SSLCommerz."
- Reassurance: "You can close this page. We will email you when it is confirmed."

CONSTRAINTS:
- Never say "confirmed" or "successful" on this screen.
- Do not show a second payment form.
- Do not use a spinner without a status and last-checked time.

DELIVER: one high-fidelity desktop pending-payment screen.
```

### S-12 — Booking confirmation (desktop)

```text
SCREEN: P-08 Booking status — confirmed — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. A success hero band in soft green: check-circle icon, "Booking confirmed", "Your seats are booked and your ticket is ready."
3. Booking reference RM-7K4Q2P in large monospace with a copy icon; payment status badge "Paid".
4. Journey card: Subarna Express 701, Sat, 29 Nov 2026, 07:30 → 12:10, Dhaka → Chattogram, AC Chair, Coach C, Seats C1 and C2.
5. Passenger rows: Rahim Uddin and Karim Uddin, each with seat and ticket link.
6. Payment summary: total paid ৳2,500, method "SSLCommerz", payment reference pay_01J8X4C2.
7. Primary action row: "View ticket", "Download ticket", "Email ticket"; secondary "Go to My bookings".
8. A note: "Your ticket has also been sent to rahim.uddin@example.com."

COPY:
- H1: "Booking confirmed"
- Primary: "View ticket"
- Note: "Keep your booking reference for support."

CONSTRAINTS:
- Show this state only after server-side verification.
- Do not show a confetti explosion or excessive animation.
- The success signal must be text + icon, not colour alone.

DELIVER: one high-fidelity desktop confirmation screen.
```

### S-13 — Digital ticket (desktop)

```text
SCREEN: P-09 Digital ticket — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "My bookings", pager "Ticket 1 of 2" with previous/next.
3. A large white ticket card, 720px wide, 24px radius, with a subtle perforation divider:
   - Top strip: brand "RAILWAY" and a green "CONFIRMED" badge.
   - Passenger name "Rahim Uddin" in 24px.
   - "Subarna Express 701 · AC Chair".
   - "Sat, 29 Nov 2026 · 07:30 → 12:10".
   - "Dhaka → Chattogram".
   - "Coach C · Seat C1 · Window".
   - A QR placeholder square on the left and the code "RM7K-4Q2P-9X3F" in monospace on the right, with "Present this code with a photo ID at boarding."
   - Footer: "Booking RM-7K4Q2P · Paid ৳2,500 · Issued 29 Nov 2026".
4. Action row: Download PDF, Print, Email again, Cancel booking (outline danger).
5. Delivery note: "Sent to rahim.uddin@example.com."
6. Small print: "QR code is a sample placeholder until ticket inspection is approved."

COPY:
- H1: "Your ticket"
- Code note: "Present this code with a photo ID at boarding."
- QR label: "Sample QR placeholder"

CONSTRAINTS:
- The code must be readable as text, not only as an image.
- Do not claim the QR is a working verification system.
- Do not include unnecessary personal data.
- Print-friendly: white background, no navigation, no shadow.

DELIVER: one high-fidelity desktop ticket screen.
```

### S-14 — My bookings (desktop)

```text
SCREEN: P-18 My bookings — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Account shell: left sidebar with Overview, My bookings, Profile, Security, Sign out.
3. Page header: "My bookings" and a reference search field on the right.
4. Tabs: All, Upcoming, Completed, Cancelled. "Upcoming" selected.
5. A table with columns: Booking, Route, Journey date, Passengers, Status, Payment, Total, Action.
6. Rows:
   - RM-7K4Q2P, Dhaka → Chattogram, Sat 29 Nov 2026, 2, Confirmed, Paid, ৳2,500, "View".
   - RM-7K4Q2Q, Dhaka → Sylhet, Fri 4 Dec 2026, 1, Awaiting confirmation, Pending, ৳1,250, "View".
   - RM-7K4Q2R, Dhaka → Rajshahi, Sun 6 Dec 2026, 1, Cancelled, Refund processing, ৳900, "View".
7. Pagination below.
8. Empty-state link: "No bookings yet? Search trains".

COPY:
- H1: "My bookings"
- Search: "Search by booking reference"
- Empty: "No bookings in this tab."

CONSTRAINTS:
- Status labels are passenger labels, not internal state names.
- Refunded bookings show the refund state, not only "Cancelled".
- No horizontal scroll at 1024px.

DELIVER: one high-fidelity desktop bookings list.
```

### S-15 — Booking details (desktop)

```text
SCREEN: P-08 Booking details — confirmed — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link, booking reference, status badge "Confirmed".
3. Two columns: details 1fr, summary 360px.
4. Details sections:
   - Journey: train, date, times, route, class, seats, "View ticket" link.
   - Passengers: two rows with name, age, gender, seat.
   - Payment: amount paid, method, payment reference, paid at, status.
   - Booking timeline: created, payment initiated, payment verified, ticket issued, email sent.
   - Cancellation eligibility: "Eligible for cancellation" with a link; show the rule reference as a placeholder, not a percentage.
5. Right summary: total, status, "View ticket" primary, "Cancel booking" outline danger, "Need help?" link.
6. A refund section placeholder: "Refund status will appear here if you cancel."

COPY:
- H1: "Booking RM-7K4Q2P"
- Primary: "View ticket"
- Cancel: "Cancel booking"

CONSTRAINTS:
- Do not compute or display a refund percentage; show a policy placeholder.
- Do not show internal state names.
- Do not allow editing a confirmed booking from this screen.

DELIVER: one high-fidelity desktop booking details screen.
```

### S-16 — Cancellation and refund (desktop)

```text
SCREEN: P-10 Cancellation — review step — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link, "Cancel booking", booking reference.
3. A three-step indicator: Eligibility, Review, Result. "Review" active.
4. Warning panel: "Cancelling releases both seats and cannot be undone."
5. Fare calculation card:
   - Original fare ৳2,500
   - Cancellation charge ৳500 (sample amount for layout only; label "Per the applicable policy")
   - Divider
   - Refund amount ৳2,000 (sample calculation only, not a policy)
   - Refund method "Original payment method"
   - Expected timing "Configurable policy — shown here as a placeholder"
6. Acknowledgement checkbox: "I understand the cancellation charge and the refund amount."
7. Destructive primary button: "Cancel booking and refund ৳2,000"; secondary "Keep booking".
8. A policy note: "Eligibility and charges are set by the applicable fare policy. The final amount is confirmed by the server."

COPY:
- H1: "Cancel this booking?"
- Body: "Review the charge and refund before you confirm."
- Primary: "Cancel booking and refund ৳2,000"

CONSTRAINTS:
- Do not invent a refund percentage or a cancellation window.
- Do not pre-check the acknowledgement.
- Do not show "Refunded" before execution completes; use Requested, Approved, Processing, Completed, Failed.
- Partial cancellation is not shown unless the policy allows it.

DELIVER: one high-fidelity desktop cancellation review screen.
```

### S-17 — Profile and security (desktop)

```text
SCREEN: P-19/P-20 Profile and security — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Account sidebar.
3. Two-column content: profile form 1fr, security panel 360px.
4. Profile form: full name "Rahim Uddin", email "rahim.uddin@example.com" with a "Change" link, phone "+880 1712 345678", language "English", notification checkboxes for booking updates and ticket delivery. Primary "Save changes".
5. Security panel: "Password" with "Change password"; "Active sessions" with two device rows, "Chrome on Windows · Dhaka · Active now" and "Safari on iPhone · Chattogram · 2 days ago", each with "Revoke"; "Sign out everywhere" outline danger.
6. A note: "Changing your email requires confirmation at the new address."

COPY:
- H1: "Profile and security"
- Save: "Save changes"
- Sessions: "Active sessions"

CONSTRAINTS:
- Do not show passwords.
- Do not show full session tokens or IP addresses.
- Destructive session actions require confirmation.

DELIVER: one high-fidelity desktop profile and security screen.
```

### S-18 — Sign in and create account (desktop)

```text
SCREEN: P-12 Sign in — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Minimal centred layout on a soft off-white background with a very subtle rail-line pattern.
2. Brand at the top centre.
3. White card 440px wide: "Sign in", "Welcome back. Sign in to manage your bookings."
4. Fields: Email, Password with a reveal icon, "Remember me" checkbox, "Forgot password?" link.
5. Primary "Sign in" full width.
6. Divider and secondary link "Create an account".
7. A small note: "By continuing, you agree to the Terms and Privacy Policy."
8. No footer clutter.

Then generate a matching "Create account" screen:
- Card 440px, title "Create your account".
- Fields: Full name, Email, Phone (optional), Password with strength hint, Confirm password, language select, terms consent checkbox.
- Primary "Create account".
- Link "Already have an account? Sign in".

COPY:
- Sign in H1: "Sign in"
- Sign up H1: "Create your account"
- Sign up helper: "Book faster and keep all your tickets in one place."

CONSTRAINTS:
- Do not disclose whether an email exists.
- Do not show social login unless approved.
- Do not use a dark auth panel or a split-screen photograph.

DELIVER: two high-fidelity desktop auth screens with identical layout and tokens.
```

### S-19 — Password reset and verification (desktop)

```text
SCREEN: P-15/P-16/P-14 Password recovery — desktop
PLATFORM: Desktop web, 1440×1024

Generate three matching centred cards, 440px wide:

1. "Forgot password" — email field, primary "Send reset link", helper "If an account exists for this email, we will send a link." Link "Back to sign in".
2. "Set a new password" — new password, confirm password, primary "Set new password", helper "Use at least the number of characters shown in the policy." Link "Back to sign in".
3. "Verify your email" — a check icon, "Check your email", "We sent a verification link to rahim.uddin@example.com.", secondary "Resend link", link "Back to sign in".

Use the same brand placement, card size, spacing, and typography as the sign-in screen. No illustrations.

CONSTRAINTS:
- Do not reveal whether an email is registered.
- Do not show a password strength meter as the only guidance; state the rule.
- Expired and already-used token states use the same card with a clear explanation and a resend action.

DELIVER: three high-fidelity desktop auth screens.
```

### S-20 — Help, FAQ, and About (desktop)

```text
SCREEN: P-21 Help — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Page hero: "How can we help?" with a search field.
3. Topic cards: Booking, Payment, Ticket, Cancellation and refund, Account. Five cards with icons.
4. FAQ accordion with eight questions, first open:
   - "How long are seats held?"
   - "When is my booking confirmed?"
   - "Where is my ticket?"
   - "Can I cancel my booking?"
   - "How long does a refund take?"
   - "Can I book for someone else?"
   - "What ID do I need at boarding?"
   - "How do I change my email?"
5. Answers use policy placeholders: "The hold time for your booking is shown before you pay." Do not invent durations or refund percentages.
6. Support CTA: "Still need help?" with a contact route placeholder.
7. Footer.

Then generate a matching About page:
- Hero "About this service".
- Three sections: how booking works, security and payment, coverage.
- A clear note: "Route and schedule examples are illustrative."

COPY:
- H1: "How can we help?"
- Support: "Still need help? Contact support."

CONSTRAINTS:
- Do not state unapproved cancellation or refund policy.
- Do not invent a phone number or a physical address.
- Keep the reading column under 760px.

DELIVER: two high-fidelity desktop pages.
```

### S-21 — Guest booking lookup (desktop)

```text
SCREEN: P-11 Guest lookup — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Centred card 480px on the off-white background.
3. Title "Find your booking", supporting text "Enter the booking reference and the email or phone used at purchase."
4. Fields: Booking reference (uppercase, monospace), Email or phone.
5. Primary "Find my booking" full width.
6. A privacy note: "For your security, we do not say which detail was incorrect."
7. Secondary link "Sign in instead".
8. An error example below the fields: "We could not find a booking with those details."

CONSTRAINTS:
- The error message must be identical for an unknown reference and a mismatched contact detail.
- Do not show a list of bookings.
- Do not put the reference in the URL after submit.

DELIVER: one high-fidelity desktop guest lookup screen.
```

### S-22 — Admin dashboard (desktop)

```text
SCREEN: P-24 Admin dashboard — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Back-office shell: white sidebar 264px, brand at top, grouped navigation, user card at bottom; 64px header with breadcrumbs "Overview", search, "Staging" badge, notifications, avatar.
2. Page title "Dashboard" and a date-range control "Last 7 days".
3. Seven stat cards in a responsive grid: Total users 12,480; Total trains 42; Total bookings 3,214; Confirmed bookings 2,906; Total revenue ৳482,500; Pending payments 38; Pending refunds 12. Each with a small trend and icon.
4. Two charts side by side: "Booking trend" line chart for 7 days and "Revenue trend" line chart. Green primary series, navy secondary.
5. Two smaller charts: "Booking status" horizontal bar and "Payment status" donut.
6. Recent tables: Recent bookings (5 rows) and Recent payments (5 rows), each with a "View all" link.
7. An exception strip: "3 deliveries failed", "2 settlements unmatched", "1 refund failed" with links.
8. A small "Sample data" label in the page header area because this is a design mock.

COPY:
- H1: "Dashboard"
- Subtitle: "What needs attention today."
- Sample label: "Sample data for design review"

CONSTRAINTS:
- Use realistic numbers, not random noise.
- Every chart has labelled axes or values, a legend, and a table alternative link.
- Do not show API keys, secrets, or real personal data.
- Revenue is visible because this is the Admin view; the Operator variant will remove it.

DELIVER: one high-fidelity desktop admin dashboard.
```

### S-23 — Admin booking search and detail (desktop)

```text
SCREEN: P-25/P-26 Admin bookings — desktop
PLATFORM: Desktop web, 1440×1024

Generate two connected screens.

1. Booking search:
- Back-office shell with "Bookings" active.
- Page title "Bookings", subtitle "Search by reference, email, or phone."
- One search field and filters: State, Payment state, Travel date range, Train.
- Table columns: Reference, Purchaser, Route, Travel date, State, Payment, Total, Updated, Action.
- Eight rows including Confirmed, Awaiting confirmation, Failed, Cancelled, Refund processing.
- Pagination and "Export CSV" secondary action.
- Empty-state example below the table: "No bookings match these filters."

2. Booking detail:
- Breadcrumbs "Bookings / RM-7K4Q2Q".
- Header: reference, state badge "Awaiting confirmation", purchaser "karim.uddin@example.com", total ৳2,500.
- Tabs: Overview, Passengers, Payments, Tickets, Deliveries, History.
- Overview: journey, seats, fare snapshot, booking timeline.
- Payments tab visible: attempt pay_01J8X4C2, state Pending, gateway "VALID · amount ৳2,500 · 14:31:58", last checked 14:32:10.
- Actions: "Re-send ticket" disabled until confirmed, "Controlled repair" menu, "View audit trail".
- A caution note: "A payment cannot be confirmed manually. Only gateway verification confirms a booking."

CONSTRAINTS:
- Show the internal state and the passenger label together.
- Do not show a "confirm payment" button.
- Do not expose full ticket codes or secrets.
- Every repair requires a reason and is audited.

DELIVER: two high-fidelity desktop screens with identical shell and table styling.
```

### S-24 — Admin catalogue: trains, stations, routes (desktop)

```text
SCREEN: P-46/P-33/P-34 Admin catalogue — desktop
PLATFORM: Desktop web, 1440×1024

Generate three list screens using the same shell, page header, table, and filter bar:

1. Trains: columns Train, Number, Type, Classes, Default coaches, Status, Action. Rows: Subarna Express 701, Parjotak Express 815, Turna Nishitha 741, Mohanagar Provati 703. Top-right primary "Add train".
2. Stations: columns Code, Station, Local name, Routes served, Status, Action. Rows: DHK Dhaka ঢাকা, CTG Chattogram চট্টগ্রাম, SYL Sylhet সিলেট, RAJ Rajshahi রাজশাহী.
3. Routes: columns Route, Origin, Destination, Stops, Distance, Status, Action. Rows: Dhaka–Chattogram Express, Dhaka–Sylhet Intercity, Dhaka–Rajshahi Silk Route.

Each screen: search field, status filter, "Export" secondary action, table with 56px rows, pagination, and a right-side detail drawer for the selected row showing key fields and an Edit action.

CONSTRAINTS:
- Use Bangla station names only where they add value; keep the layout stable.
- Do not show fares or quotas on these screens.
- Do not invent operational data beyond the sample rows.
- Deactivation is offered; deletion is not.

DELIVER: three high-fidelity desktop catalogue screens.
```

### S-25 — Admin schedules and fares (desktop)

```text
SCREEN: P-35/P-37 Admin schedules and fares — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Schedules:
- Page title "Schedules", subtitle "Recurring timetable rules and dated services."
- Table columns: Service, Train, Route, Departure, Arrival, Running days, Status, Action.
- Rows: Subarna Express 701, Sat–Thu, 07:30–12:10; Parjotak Express 815, Daily, 06:40–13:20; Turna Nishitha 741, Fri–Wed, 23:00–06:10.
- Primary "Create schedule".
- A side panel explains the difference between a recurring schedule and a dated service, with two labelled examples.

2. Fares:
- Page title "Fares", subtitle "Versioned prices per service, class, and segment."
- Table columns: Service/route, Class, Base fare, Charges, Effective from, Effective to, Status, Action.
- Rows: Subarna Express 701 / AC Chair / ৳1,100 / ৳150 / 01 Nov 2026 / Open; AC Berth / ৳1,600 / ৳200; Shovan / ৳550 / ৳100.
- Primary "Publish fare version".
- A note: "Publishing creates a new version. A fare used by a booking is never edited."

CONSTRAINTS:
- Money is shown in BDT with tabular numerals.
- Do not hardcode a fare rule or discount.
- Do not allow editing a historical version.

DELIVER: two high-fidelity desktop screens.
```

### S-26 — Admin payments and refunds (desktop)

```text
SCREEN: P-47/P-27 Admin payments and refunds — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Payments:
- Page title "Payments", subtitle "Read-only view of payment attempts and gateway verification."
- Summary cards: Captured ৳482,500; Pending 38; Failed 21; Refunded ৳32,400.
- Table columns: Payment reference, Booking, Passenger, Amount, Method, Transaction ID, State, Date.
- Rows with Verified, Pending verification, Failed, Refunded states.
- Filters: State, Date range, Gateway.
- A note: "Payment state is changed only by gateway verification or the refund workflow."

2. Refunds:
- Page title "Refunds", subtitle "Requests awaiting a decision and refunds in flight."
- Table columns: Refund reference, Booking, Original payment, Refund amount, State, Requested, Age, Action.
- Rows: Requested, Approved, Processing, Completed, Failed.
- Primary filter tabs: Needs decision, In progress, Completed, Failed.
- A side panel for one refund: captured ৳2,500, computed refund ৳2,000, policy reference, approve and reject as two distinct buttons, reason field.

CONSTRAINTS:
- The refund amount is read-only and computed from policy.
- Do not show a four-state refund model; use Requested, Approved, Processing, Completed, Failed.
- Do not allow a payment state to be edited manually.

DELIVER: two high-fidelity desktop screens.
```

### S-27 — Admin tickets and notifications (desktop)

```text
SCREEN: P-48/P-30 Admin tickets and notifications — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Tickets:
- Page title "Tickets", subtitle "Issued tickets and delivery status."
- Table columns: Ticket reference, Booking, Passenger, Train, Journey date, Class/seat, Status, Issued, Action.
- Rows: TKT-4Q2P-01 Rahim Uddin, TKT-4Q2P-02 Karim Uddin, one cancelled ticket, one ticket with a failed email.
- Filters: Status, Journey date, Train.
- Row action "Open booking"; no direct issuance.
- A note: "Tickets are issued only after verified payment."

2. Notifications:
- Page title "Notifications", subtitle "Email delivery status and retries."
- Table columns: Recipient, Type, Related booking, Attempts, Provider status, Sent, Action.
- Rows: rahim.uddin@example.com / Ticket / RM-7K4Q2P / 1 / Delivered; karim.uddin@example.com / Ticket / RM-7K4Q2Q / 3 / Failed; one Bounced.
- Row action "Re-send"; a detail drawer shows attempts and a safe payload summary.
- Filters: Type, Status, Date range.

CONSTRAINTS:
- Do not show full email bodies containing personal data.
- Do not show secrets, API keys, or provider credentials.
- Re-send is rate-limited in the real product; show a disabled state after use.

DELIVER: two high-fidelity desktop screens.
```

### S-28 — Admin reports, audit, settings (desktop)

```text
SCREEN: P-31/P-32/P-40 Admin system — desktop
PLATFORM: Desktop web, 1440×1024

Generate three screens.

1. Reports:
- Page title "Reports", date range "01–30 Nov 2026", report selector "Bookings".
- Four summary cards: Bookings 3,214; Revenue ৳482,500; Refunds ৳32,400; Occupancy 68%.
- A line chart "Bookings by day" and a bar chart "Bookings by class".
- A table alternative below the charts, plus "Export CSV" and "Export PDF".
- A note: "Figures are sample data for design review."

2. Audit log:
- Page title "Audit trail".
- Filters: Actor, Entity type, Entity ID, Action, Date range.
- Table columns: Timestamp, Actor, Action, Entity, Reason, Correlation ID.
- Rows: "Nusrat Jahan · Role changed · user_8321 · Reason: Promoted to Operator · 14:02"; "Tanvir Ahmed · Ticket re-sent · RM-7K4Q2P · Reason: Passenger request · 14:10"; "System · Payment verified · pay_01J8X4C2 · Gateway validation · 14:31".
- Read-only; no edit or delete controls.

3. Settings:
- Page title "Settings".
- Left settings nav: General, Booking, Payment, Notifications, Account.
- General panel: product name, support email, timezone "Asia/Dhaka (GMT+6)", languages "English, Bangla".
- Booking panel: hold duration, payment timeout, maximum passengers — each as a parameter row with current value, last changed by, effective time, and an Edit action.
- A note: "Values are configurable. Saving requires a reason and is audited."
- Secrets are masked and not editable.

CONSTRAINTS:
- Do not show a hardcoded refund percentage or hold duration as a fixed rule.
- Do not expose API keys or passwords.
- Every settings change shows old value, new value, and reason.

DELIVER: three high-fidelity desktop screens.
```

### S-29 — Operator dashboard (desktop)

```text
SCREEN: P-24 Operator dashboard — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Same back-office shell as Admin, but the sidebar is reduced: Dashboard, Bookings, Tickets, Notifications, Reconciliation, Reports, Audit. No Users, Fares, Quotas, Settings, or Catalogue. The role badge reads "Operator".
2. Page title "Operations dashboard", subtitle "Bookings that need attention today."
3. Four operational stat cards: Pending payments 38; Failed deliveries 3; Unmatched settlements 2; Today's bookings 146. No revenue card.
4. A queue list "Needs attention" with rows: booking reference, issue, age, action. Issues: "Payment pending 12 min", "Ticket delivery failed", "Settlement unmatched".
5. Recent bookings table with 6 rows and status badges.
6. A small "Sample data" label.

COPY:
- H1: "Operations dashboard"
- Subtitle: "Resolve booking and delivery exceptions."
- Empty queue: "Nothing needs attention right now."

CONSTRAINTS:
- Operator must not see revenue analytics, user growth, fares, quotas, or settings.
- Admin-only destinations are absent, not disabled.
- No "confirm payment" or "issue refund" action.

DELIVER: one high-fidelity desktop operator dashboard.
```

### S-30 — Operator booking lookup (desktop)

```text
SCREEN: P-25 Operator booking lookup — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Operator shell.
2. Page title "Find a booking", subtitle "Search by booking reference, email, or phone."
3. A large search field with a search icon and a primary "Search" button.
4. Below: three recent searches as chips: RM-7K4Q2P, karim.uddin@example.com, +880 1712 345678.
5. A result panel showing one booking: reference, passenger, route, date, state, payment state, seats, total, and actions "Open booking", "Re-send ticket", "View delivery status".
6. A warning note: "Only permitted repairs are available. Every repair requires a reason and is audited."
7. An empty-state example: "No booking found. Check the reference or ask the passenger for the email used at purchase."

CONSTRAINTS:
- Do not show a list of all bookings on this screen; it is a lookup.
- Do not show a refund approval or payment confirmation action.
- Do not show full ticket codes.

DELIVER: one high-fidelity desktop operator lookup screen.
```

### S-31 — Inspection (blocked; exploratory only)

```text
SCREEN: P-41/P-42 Ticket inspection — exploratory
PLATFORM: Mobile web, 390×844
STATUS: Blocked. Do not implement.

Create an exploratory concept only, with a visible banner: "Concept only — inspection flow not approved."

Layout:
1. Minimal header with brand and "Inspection".
2. One large code input, autofocus, with a "Scan QR" secondary button and "Enter manually" fallback.
3. A result card showing one of four verdicts as a separate frame: Valid (green check), Invalid (red X), Wrong service (amber), Already used (neutral clock). Each verdict uses icon + large text + a one-line explanation.
4. Valid result details: passenger name, journey, class, seat, first-use time.
5. No sidebar, no nested menus, one task per screen.

Constraints:
- Do not present this as an implemented feature.
- Do not show offline validation as available.
- Do not add a fourth role anywhere in the navigation.

DELIVER: one exploratory mobile concept with a clear blocked-status banner.
```

### S-32 — State variants sheet (desktop)

```text
SCREEN: State variants — desktop
PLATFORM: Desktop web, 1440×1024

Create a reference sheet showing the same results card in five states, stacked with labels:

1. Loading — skeleton card with shimmer disabled, layout preserved.
2. Empty — icon, "No trains found for this date", nearest three dates as buttons, "Change search".
3. Recoverable error — "We could not load trains right now", "Your search is safe", Retry button.
4. Pending — "Checking availability…", last checked time, no spinner-only state.
5. Success — a normal service card with fare and seat count.

Use the same card width, spacing, and typography as the results screen. Add a short annotation beside each state describing when it appears.

DELIVER: one high-fidelity state reference sheet.
```

### S-33 — Admin dashboard (mobile/tablet)

```text
SCREEN: P-24 Admin dashboard — mobile — 390×844
PLATFORM: Mobile web

Adapt the admin dashboard for a phone:
- 56px header with menu icon, "Dashboard", notification icon, avatar.
- Sidebar becomes a drawer opened by the menu icon.
- Stat cards stack one per row, 2×2 on tablet.
- Charts become full-width cards; the donut becomes a labelled list.
- Tables become stacked key-value cards with the booking reference as the title and status badge at the top-right.
- A sticky "Filters" button above the bottom safe area where relevant.

Keep the desktop information hierarchy. Do not hide critical exceptions. No horizontal scroll.

DELIVER: one high-fidelity mobile admin dashboard and one tablet variant.
```

### S-34 — Payment state variants (desktop)

```text
SCREEN: P-07/P-08 Payment states — desktop
PLATFORM: Desktop web, 1440×1024

Create a reference sheet with seven cards, each showing the same payment status layout in a different state. Label each card with its number and name:

1. Payment initiated — "Starting secure payment…" with a locked primary button.
2. Redirecting — "Redirecting to SSLCommerz…" with a manual link.
3. Payment successful (unverified) — "We are confirming your payment" with a clock icon, last checked time, and "Check again".
4. Payment failed — "Your payment was not completed" with a danger icon and "Retry payment".
5. Payment cancelled — "You cancelled the payment" with a neutral icon and "Retry payment".
6. Pending verification — "Awaiting confirmation" with last checked time and an automatic-check note.
7. Verification in progress — "We are checking with SSLCommerz" with a progress label, not a bare spinner.

Use the same card width, typography, and spacing across all seven. Show the booking reference RM-7K4Q2P and amount ৳2,500 on each. Add a small annotation: "Confirmed is shown only after server-side verification."

CONSTRAINTS:
- Do not use the word "confirmed" in states 1–7.
- Do not show card fields.
- Do not use a green success treatment for an unverified state.
- Keep the support reference visible on pending and failed states.

DELIVER: one high-fidelity payment state reference sheet.
```

### S-35 — Refund history (desktop)

```text
SCREEN: P-18 Refund history — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header and account sidebar.
2. Page title "Refunds", subtitle "Track refunds for your bookings."
3. A table with columns: Refund reference, Booking, Route, Amount, State, Requested, Updated, Action.
4. Four rows:
   - RFD-8K2M-01, RM-7K4Q2R, Dhaka → Rajshahi, ৳2,000, Processing, 28 Nov 2026, 29 Nov 2026, "View booking".
   - RFD-8K2M-02, RM-7K4Q2S, Dhaka → Sylhet, ৳1,250, Requested, 30 Nov 2026, 30 Nov 2026, "View booking".
   - RFD-8K2M-03, RM-7K4Q2T, Dhaka → Khulna, ৳900, Completed, 20 Nov 2026, 24 Nov 2026, "View booking".
   - RFD-8K2M-04, RM-7K4Q2U, Dhaka → Rangpur, ৳1,100, Failed, 18 Nov 2026, 19 Nov 2026, "Get help".
5. A filter row: State, Date range.
6. Empty-state example: "No refunds yet."
7. A note: "A refund is complete only after the gateway confirms it."

CONSTRAINTS:
- Use the five refund states.
- Do not show a refund as Completed before gateway confirmation.
- Do not show full payment instrument details.

DELIVER: one high-fidelity desktop refund history screen.
```

### S-36 — Passenger notifications (desktop)

```text
SCREEN: P-17 Notifications — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header and account sidebar with "Notifications" active.
2. Page title "Notifications", "Mark all as read" secondary action.
3. A list of notification rows, each with an icon, title, one-line body, relative time, and a booking link:
   - "Booking confirmed · RM-7K4Q2P · Your seats are booked. · 2 hours ago"
   - "Ticket issued · RM-7K4Q2P · Your ticket is ready. · 2 hours ago"
   - "Payment failed · RM-7K4Q2Q · Retry payment to keep your seats. · 1 day ago"
   - "Refund processing · RM-7K4Q2R · ৳2,000 is being returned. · 2 days ago"
4. Unread items use a small green dot plus bold title; read items are muted.
5. Empty state: "No notifications yet."
6. A preferences link: "Manage notification preferences".

CONSTRAINTS:
- Do not expose full payment details or identity numbers.
- Do not mark a refund complete unless the gateway confirmed it.
- Keep the booking detail page as the authoritative record; notifications are summaries.

DELIVER: one high-fidelity desktop notifications screen.
```

---

## 6. Batch generation order

Generate in this order to lock the visual language early and reuse it:

| Batch | Screens | Why |
|---|---|---|
| 1 | S-00 Design system, S-01 Home desktop | Establish tokens and hero composition. |
| 2 | S-03 Results, S-05 Journey detail | Lock the search-to-detail visual language. |
| 3 | S-06 Seats, S-08 Passengers, S-09 Review | Lock checkout structure and summary panel. |
| 4 | S-10 Payment, S-11 Pending, S-12 Confirmed, S-34 Payment states | Lock the money path and honest states. |
| 5 | S-13 Ticket, S-14 Bookings, S-15 Details, S-35 Refund history, S-36 Notifications | Lock the post-purchase surfaces. |
| 6 | S-16 Cancel, S-17 Profile, S-18/S-19 Auth | Complete the account area. |
| 7 | S-20 Help/About, S-21 Lookup, S-32 States | Complete public and state coverage. |
| 8 | S-22 Admin dashboard, S-23 Bookings | Lock the back-office shell. |
| 9 | S-24…S-28 Admin modules | Reuse the shell and table system. |
| 10 | S-29/S-30 Operator, S-31 Inspection | Role-reduced and conditional surfaces. |
| 11 | S-02/S-04/S-07/S-33 Mobile | Adapt frozen desktop screens. |

Freeze each batch before starting the next. If a token changes later, update the Style Lock and
regenerate only the affected batch.

---

## 7. Repair prompts

Use targeted prompts instead of regenerating a whole screen.

### 7.1 Token and contrast repair

```text
Keep the layout and content exactly as they are. Correct only the visual tokens:
- Set primary green to #087443 and hover to #075B36.
- Set body text to #172033 and muted text to #64748B.
- Replace any amber text on white with #8A5A00.
- Ensure every status badge uses the approved status background, border, and text colour.
- Add a visible 2px focus ring to the primary button and the selected input.
Do not move, add, or remove any content.
```

### 7.2 Spacing and alignment repair

```text
Keep all content and colours. Fix alignment and spacing only:
- Use an 8-point spacing scale.
- Align the left edges of the page title, cards, and table.
- Make all buttons and inputs 44px high.
- Use 24px card padding and 16px gaps between cards.
- Right-align money and use tabular numerals.
Do not change the copy or the component order.
```

### 7.3 Mobile adaptation repair

```text
Keep the desktop visual language. Rework this screen for a 390px-wide phone:
- Stack the columns in reading order.
- Convert the table to key-value cards with the reference as the title.
- Keep the primary action in a sticky bottom bar above the safe area.
- Use 44px touch targets.
- Remove any horizontal overflow.
Do not hide required information.
```

### 7.4 State repair

```text
Keep the same screen layout. Replace only the main content region with the [loading / empty / error / pending / success] state:
- [state-specific copy]
- [state-specific action]
- Preserve the header, navigation, and surrounding layout.
Do not show a different page.
```

### 7.5 Copy repair

```text
Keep the layout and visuals. Replace the copy only:
- Use plain, calm English.
- Name the object and the consequence.
- Never say "confirmed" before server verification.
- Never invent a refund percentage, hold duration, or cancellation window.
- Use ৳ for currency and 24-hour times.
Do not change the structure.
```

### 7.6 Role-reduction repair (Operator)

```text
Keep the Admin shell and visual language. Reduce the navigation for the Operator role:
- Remove Users, Trains, Stations, Routes, Schedules, Fares, Quotas, Settings, and refund approval.
- Keep Dashboard, Bookings, Tickets, Notifications, Reconciliation, Reports, Audit.
- Remove revenue cards and revenue configuration.
- Keep the role badge "Operator".
Admin-only items must be absent, not disabled.
```

---

## 8. Consistency review checklist

Run this before freezing any screen.

### Visual

- [ ] Primary green is `#087443`; hover is `#075B36`.
- [ ] Amber is never used as text on white.
- [ ] Background is `#F8FAFC`; surfaces are white.
- [ ] Body text is `#172033`; muted text is `#64748B`.
- [ ] Type hierarchy uses the approved scale, not arbitrary sizes.
- [ ] Buttons and inputs are 44px high.
- [ ] Cards use 12–16px radius, 24px padding, and 1px borders.
- [ ] Spacing follows the 8-point scale.
- [ ] Money uses `৳`, grouping, and tabular numerals.
- [ ] Times use 24-hour format and are aligned.

### Structure

- [ ] The screen has one clear `h1` and one primary action.
- [ ] Navigation matches the Navigation Lock.
- [ ] Checkout screens have no footer and no marketing content.
- [ ] The summary panel is in the same position on every checkout step.
- [ ] Tables use the same header, row height, and action pattern.

### Content

- [ ] Sample data matches the Content Lock.
- [ ] Status labels are passenger labels, not internal state names.
- [ ] Refund states use the five-state model.
- [ ] No refund percentage, hold duration, or cancellation window is invented.
- [ ] No "confirmed" before server verification.
- [ ] No QR claim beyond a visual placeholder.
- [ ] Sample data is labelled illustrative where it could be mistaken for live data.

### Accessibility

- [ ] Contrast passes for text, borders, and focus.
- [ ] Status uses icon + text + colour.
- [ ] Seat states use pattern or icon, not colour alone.
- [ ] Focus is visible on the primary action.
- [ ] Touch targets are 44px.
- [ ] Forms have visible labels and inline error examples.
- [ ] Charts have labels and a table alternative.

### Scope

- [ ] Exactly three roles appear: Passenger, Admin, Operator.
- [ ] Inspection is marked blocked or omitted.
- [ ] No unapproved payment method appears.
- [ ] No card data is collected in the product UI.
- [ ] No secret, API key, or credential is visible.
- [ ] Admin-only actions are absent from the Operator screen.

If any box fails, fix it before generating the next screen.

---

## 9. Hand-off

| Artifact | Destination |
|---|---|
| Approved screens | Figma project, pages grouped by surface: Passenger, Auth, Account, Checkout, Admin, Operator, States, Mobile |
| Frame names | `P-xx Screen — state — device` |
| Design tokens | `docs/design/design-system.md` §12 |
| Screen behaviour | `docs/design/screen-specification.md` |
| Open decisions | `docs/agile/decision-log.md` |
| Implementation | Not started; this pack is design only |

Do not hand exported Stitch code to engineering as production code. It is a visual reference.
Implementation follows the approved stack: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui;
Express, Node.js, TypeScript; MongoDB Atlas with the native driver; Zod; Better Auth; SSLCommerz.

---

## 10. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-12-02 | Initial Stitch prompt pack: mode details, consistency locks, master prompt, 36 screen prompts, repair prompts, review checklist | Senior Product Designer / Design Systems Architect |
