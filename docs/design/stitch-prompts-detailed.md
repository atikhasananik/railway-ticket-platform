# Detailed Google Stitch Prompts — Remaining Screens

**Document status:** Draft for review — version 0.1
**Date:** 2026-12-02
**Author:** Senior Product Designer / UI/UX Architect
**Inputs:** `docs/design/design-system.md`, `docs/design/screen-specification.md`, `docs/design/google-stitch-prompt-pack.md`
**Use:** Home (`S-01`) is complete. This file expands every remaining screen into a detailed prompt.

---

## How to use

1. Copy the **Style Lock** below.
2. Copy **one** screen prompt.
3. Paste them together into Google Stitch as one prompt.
4. Generate **one screen per prompt**.
5. Review it against the checklist in §3.
6. Fix issues with the repair prompts in §4, then move to the next screen.

If your Stitch project already holds the visual style, you may paste only the screen prompt. If the
output drifts, paste the Style Lock again.

**Never paste the whole file.** Stitch will truncate it or blend screens.

---

## 1. Style Lock (prepend to every prompt)

```text
STYLE LOCK — apply to every screen.

You are designing a production-quality web application for a Bangladesh railway ticket booking platform. The visual direction is modern, calm, trustworthy, and premium: a well-designed travel product with fintech-grade clarity. Light theme only.

Colours: primary deep railway green #087443; primary dark #075B36; navy #172B4D; warm amber accent #F4B544; page background #F8FAFC; white surfaces #FFFFFF; primary text #172033; muted text #64748B; borders #E2E8F0. Amber is an accent only and must never be text on white. Use green sparingly for primary actions, active navigation, and selected states. Status colours: success #05603A on #ECFDF3; warning #93370D on #FFFAEB; danger #B42318 on #FEF3F2; info #175CD3 on #EFF8FF. Always pair status colour with a text label and an icon.

Typography: Inter for Latin text, Noto Sans Bengali for Bangla. Clear hierarchy: 36px page title, 24px section heading, 16px body, 14px labels and helper text, 12px captions. Use tabular numerals for prices, times, seat numbers, and references. Currency is Bangladeshi Taka shown as ৳2,500.

Layout: 8-point spacing; 1280px maximum content width; 24–32px gutters; 8px input and button radius; 12–16px card radius; 1px #E2E8F0 borders; soft shadows; generous whitespace; left-aligned content. Buttons and inputs are 44px high. Cards use 24px padding.

Components: shadcn/ui-style components with restrained styling. One filled primary button per viewport. Secondary actions are outline or ghost. Inputs have visible labels above the field. Tables use aligned columns, tabular numbers, and a clear header.

Imagery: one authentic railway photograph on the home hero only, with a dark green/navy scrim for text contrast. Use simple line icons elsewhere. No generic AI travel imagery, no watermarks, no fake live-train screens.

Accessibility: WCAG 2.1 AA contrast, visible focus rings, 44px touch targets, labels on every input, and text plus colour for every status.

Use realistic Bangladeshi railway sample data, clearly illustrative. Do not invent business policies such as refund percentages, cancellation windows, hold durations, or purchase limits. Show those as configurable placeholders only.

Do not use dark mode, glassmorphism, decorative gradients, 3D, neon, cartoon mascots, lorem ipsum, excessive animation, or a generic AI dashboard look.
```

### Shared sample data

Use these exact values unless a screen needs a different row:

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
| Admin | Nusrat Jahan |
| Operator | Tanvir Ahmed |

All values are illustrative. The date is not a live timetable, and any refund or hold amount is a
layout sample, not a policy.

---

## 2. Detailed screen prompts

### S-02 — Home (mobile)

```text
SCREEN: P-01 Home — default — mobile
PLATFORM: Mobile web, 390×844

Adapt the approved desktop home page. Keep the same hero photograph, headline, colours, and components, but rebuild the layout for a phone.

LAYOUT:
1. 56px header: brand "RAILWAY" left; menu icon right. No horizontal links.
2. Hero 460px tall: same railway photograph and dark green-to-navy scrim. Headline 38px, supporting line 17px, both left-aligned with 20px side margins.
3. White search card overlapping the hero by 24px: From field, a 44px circular swap button between From and To, To field, date field, passengers stepper, and a full-width 48px green "Search trains" button. Fields stack vertically with 12px gaps.
4. Resume banner: "Reservation held until 14:32", route and passenger line, full-width "Continue" link.
5. "Popular routes" heading with a horizontally scrollable row of five compact cards. Show 1.2 cards so the row is discoverable. Each card: route, "from ৳650", arrow icon.
6. "How it works" as three stacked steps with 40px line icons.
7. "Why book with us" as a 2×2 grid of compact feature cards.
8. "Simple booking process" as a vertical timeline.
9. FAQ accordion with six closed rows.
10. Support CTA card with a full-width outline button.
11. Footer collapsed into four accordion groups.
12. Bottom navigation 64px + safe area: Home, Search, Bookings, Account. Active item green with a filled icon; inactive muted.

COPY:
- H1: "Your journey starts here"
- Support: "Search trains, compare fares, and book with confidence."
- Primary: "Search trains"
- Availability note: "Sample routes shown. Availability is checked when you search."

CONSTRAINTS:
- No horizontal page scroll at 390px.
- No desktop navigation squeezed into the phone.
- Keep the search card as the visual focus.
- Do not claim live availability.

DELIVER: one high-fidelity mobile home screen.
```

---

### S-03 — Search results (desktop)

```text
SCREEN: P-02 Search results — default — desktop
PLATFORM: Desktop web, 1440×1024
GOAL: Compare trains for one journey and choose a service.

LAYOUT:
1. Public header 72px: brand left; Search, My bookings, About, Help; "Sign in" button right. "Search" is active with a 2px green underline.
2. Journey summary bar, 72px tall, white with a 1px bottom border: "Dhaka → Chattogram" in 20px semibold; "Sat, 29 Nov 2026 · 1 passenger" in 14px muted; right-aligned outline button "Modify search".
3. Content area max 1280px, 32px top margin, two columns: left filter rail 280px, right results 1fr, 32px gap.
4. Filter rail as a white card with 20px padding, sticky at top 88px:
   - Header "Filters" and a "Clear all" text link.
   - "Departure time" with four checkboxes: Early (00:00–06:00), Morning (06:00–12:00), Afternoon (12:00–18:00), Evening (18:00–24:00).
   - "Arrival time" with the same four options.
   - "Travel class" with AC Chair, AC Berth, Shovan.
   - "Price range" with a dual-handle slider from ৳500 to ৳2,500 and two value labels.
   - "Train type" with Intercity, Express, Mail.
   - "Available seats only" switch.
   - A bottom "Apply filters" primary button, hidden on desktop but visible on mobile.
5. Results toolbar 56px: left "12 trains" in 16px semibold; right a sort select "Departure time" with options Departure, Arrival, Price, Duration.
6. Six service cards, each 168px tall, white, 12px radius, 1px border, 24px padding:
   - Top row: "Subarna Express 701" 18px semibold; a small neutral badge "Intercity"; right side "4h 40m" in muted text.
   - Timeline row: "07:30 Dhaka" left, a 1px line with a small train icon in the middle, "12:10 Chattogram" right. Times 18px semibold, stations 14px.
   - Class row: two or three class chips, each "AC Chair ৳1,250 · 42 seats". Use a light gray chip background, 8px radius, 12px text. Sold-out class uses a neutral chip with "Sold out".
   - Bottom row: a small note "Seats confirmed at reservation" in 12px muted; right-aligned "View seats" primary link with an arrow.
7. One card shows a sold-out class, one card shows all classes sold out with a disabled "Sold out" button and the reason "No seats for this segment".
8. Pagination below the list: "Page 1 of 2", Previous and Next outline buttons, 44px high.

COPY:
- H1: "Trains from Dhaka to Chattogram"
- Result count: "12 trains"
- Availability: "Seats are confirmed when you reserve."
- Sold out: "Sold out for this class"
- Empty state (show as a small inset example below the cards): "No trains found for this date." with three date buttons.

CONSTRAINTS:
- Availability is per journey segment; do not imply whole-train availability.
- Do not show seat numbers on this page.
- Do not use green for sold out; use a neutral badge with text.
- Money uses ৳, comma grouping, and tabular numerals.
- Keep the filter rail and results aligned to the same top edge.

DELIVER: one high-fidelity desktop results screen.
```

---

### S-04 — Search results (mobile)

```text
SCREEN: P-02 Search results — default — mobile
PLATFORM: Mobile web, 390×844

Adapt the desktop results screen.

LAYOUT:
1. 56px header: back arrow left; "Dhaka → Chattogram" centred in 16px semibold; filter icon right with a small green badge "2".
2. Summary row 48px: "Sat, 29 Nov 2026 · 1 passenger" in 13px muted; "Modify" text link right.
3. Horizontally scrollable filter chips row, 44px high: Departure, Class, Price, Train type. Each chip is an outline pill with a chevron.
4. Sort row: "12 trains" left; "Sort: Departure" right as a text button.
5. Service cards stacked with 12px gaps, full width, 20px padding:
   - Train name and number 17px semibold; badge "Intercity" right.
   - Timeline stacked: "07:30 Dhaka" above a short vertical line, then "12:10 Chattogram". Duration "4h 40m" in muted text.
   - Class rows as full-width rows: "AC Chair" left, "৳1,250" right, "42 seats" below in 12px muted.
   - Full-width 44px "View seats" button at the bottom.
6. A sold-out card shows a disabled button and "No seats for this segment".
7. Sticky bottom bar above the safe area: "12 trains" left; "Sort" right.
8. No bottom navigation on this screen; the back arrow is the escape.

CONSTRAINTS:
- No horizontal page scroll.
- Do not squeeze the desktop timeline into one line; stack it.
- Keep the same colours and card anatomy as desktop.

DELIVER: one high-fidelity mobile results screen.
```

---

### S-05 — Journey detail (desktop)

```text
SCREEN: P-03 Journey detail — default — desktop
PLATFORM: Desktop web, 1440×1024
GOAL: Understand one train and choose a travel class.

LAYOUT:
1. Public header.
2. Back link "Back to results" with a left arrow, 14px muted.
3. Page header: "Subarna Express 701" 32px bold; below it "Sat, 29 Nov 2026 · Dhaka → Chattogram" 14px muted; right side a neutral badge "Intercity".
4. Two columns: left 1fr, right 360px sticky summary, 32px gap.
5. Left column:
   - Journey timeline card, white, 24px padding. Vertical line with six stops: Dhaka 07:30, Biman Bandar 07:52, Cumilla 10:35, Feni 11:20, Chattogram 12:10, plus a final stop. Each stop: time 16px semibold, station 16px, platform in 12px muted where available. Show duration between stops in 12px muted. A "Show all stops" text link at the bottom.
   - "Travel classes" heading, 24px semibold, with helper "Fares are per passenger for this journey."
   - Three class cards stacked, each 96px tall: radio indicator, class name 18px semibold, fare 20px bold right, availability 12px muted below, and a short feature line ("Air-conditioned chair", "Air-conditioned berth", "Fan and bench"). Selected card: green 1px border, #E6F4EC background, radio filled. Sold-out card: neutral background, "Sold out" badge, disabled.
   - Fare breakdown card: Base fare ৳1,100, Charges ৳150, divider, Total ৳1,250. Right-aligned amounts, tabular numerals.
   - A small note with a lock icon: "The server confirms the final fare when you continue."
6. Right summary card, sticky:
   - "Your selection" 16px semibold.
   - Class "AC Chair", fare ৳1,250, "42 seats available" in success text.
   - Divider.
   - Primary "Continue with AC Chair" full width.
   - Secondary text link "Cancellation policy".
   - A note "Seats are held only after you continue."

COPY:
- H1: "Subarna Express 701"
- Primary: "Continue with AC Chair"
- Availability: "42 seats available for Dhaka → Chattogram."
- Policy link: "Cancellation policy"

CONSTRAINTS:
- Availability is for the selected segment only.
- Do not show a ৳0 fare for a missing class; omit it with "Fare unavailable".
- Do not include payment fields.
- Keep the summary visible without scrolling at 1024px height.

DELIVER: one high-fidelity desktop journey detail screen.
```

---

### S-06 — Seat selection (desktop)

```text
SCREEN: P-04 Seat selection — default — desktop
PLATFORM: Desktop web, 1440×1024
GOAL: Choose seats or accept automatic allocation.

LAYOUT:
1. Checkout header 64px: brand left; centre step indicator "Step 2 of 4 · Seats" with four numbered circles, first two active; right "Need help?" text link. No footer, no bottom nav.
2. Content max 1280px, two columns: map 1fr, summary 360px, 32px gap.
3. Above the map: a soft info strip "Showing seats for Dhaka → Chattogram only." with an info icon, #EFF8FF background, 12px text.
4. Coach tabs: "Coach C", "Coach D", "Coach E" as 44px underline tabs; C active with a green underline.
5. Legend row: five items with icons/patterns — Available (white outline), Selected (green fill + check), On hold (amber hatch + clock), Booked (gray fill + X), Unavailable (gray slash). Use text labels, not colour alone.
6. Seat map card, white, 24px padding, max 720px:
   - A 2+2 layout with a 24px centre aisle.
   - Seats 40×40px, 8px gaps, 8px radius.
   - Row labels A–D on the left, seat numbers 1–4.
   - Window markers as small line icons at the edges.
   - C1 and C2 selected: green fill, white check.
   - B3 on hold: amber hatch, clock icon.
   - A4 booked: gray fill, X icon.
   - D2 unavailable: light gray, slash.
   - A small "Front of coach" label at the top.
7. Below the map: a secondary button "Let us choose seats for you" with a sparkle-free simple icon.
8. Right summary card, sticky:
   - "Your selection" 16px semibold.
   - Two rows: "Seat C1 · Window ৳1,250" and "Seat C2 · Aisle ৳1,250".
   - Divider.
   - "2 of 2 seats selected" in 13px muted.
   - Total ৳2,500 in 20px bold.
   - Primary "Continue" full width.
   - Text link "Choose from list".
   - A small note "Seats are confirmed only after payment."

COPY:
- H1: "Choose your seats"
- Primary: "Continue"
- Notice: "Seats are shown for your journey segment only."
- Auto: "Let us choose seats for you"

CONSTRAINTS:
- Never imply a seat is free for the whole train route.
- Do not use colour as the only difference between seat states.
- The summary must be visible without scrolling at 1024px height.
- Do not show a seat price that differs from the class fare without explanation.

DELIVER: one high-fidelity desktop seat selection screen.
```

---

### S-07 — Seat selection (mobile)

```text
SCREEN: P-04 Seat selection — default — mobile
PLATFORM: Mobile web, 390×844

Adapt seat selection for a phone. The list view is the default; the map is optional.

LAYOUT:
1. 56px checkout header: back arrow left; "Step 2 of 4" centre; help icon right.
2. Segment notice in a soft info panel, 12px text.
3. Segmented control "List | Map", 44px high, List selected.
4. List grouped by coach:
   - "Coach C" heading with "42 seats" in muted text.
   - Rows 56px high: "C1 · Window" left, "৳1,250" right, checkbox at the right. Selected rows use a green left border, light green background, and a check.
   - Show six rows: C1 selected, C2 selected, C3 available, C4 available, C5 on hold (disabled, amber clock), C6 booked (disabled, gray X).
5. A text link "Let us choose seats for you" centred.
6. Sticky bottom summary above the safe area: "2 seats · ৳2,500" left; full-width "Continue" button right or below.
7. A small note "Seats are confirmed only after payment."

CONSTRAINTS:
- Do not squeeze the desktop map into the phone.
- Keep 44px touch targets.
- Do not hide the seat state legend; show a compact legend above the list.
- No horizontal page scroll.

DELIVER: one high-fidelity mobile seat selection screen.
```

---

### S-08 — Passenger details (desktop)

```text
SCREEN: P-05 Passenger details — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Checkout header 64px, "Step 3 of 4 · Passengers".
2. Content max 1280px, two columns: form 1fr, summary 360px.
3. Passenger 1 card, white, 24px padding, 12px radius:
   - Header row: "Passenger 1" 18px semibold; right badge "Seat C1".
   - Fields in a 2-column grid: Full name (full width), Age, Gender, Identity document type (optional), Identity document number (masked), and a checkbox "This passenger is the purchaser".
   - Labels above fields, 14px medium. Inputs 44px high, 8px radius.
   - One field shows an inline error: Identity document number with a red border and "This does not match the selected document type."
4. Passenger 2 card, same structure, seat badge "C2".
5. Contact details card:
   - "Contact details" 18px semibold; helper "Where we send your ticket and updates."
   - Contact name, Email, Phone, Preferred language, and two notification checkboxes.
6. Privacy note in 12px muted: "We use these details only for this booking and your ticket."
7. Right summary card, sticky:
   - Journey line "Subarna Express 701 · Sat, 29 Nov 2026".
   - "2 passengers · AC Chair".
   - Seats C1, C2.
   - Total ৳2,500.
   - Primary "Continue to review" full width.
   - Text link "Back to seats".

COPY:
- H1: "Passenger details"
- Helper: "Enter names exactly as they appear on the ID used at boarding."
- Primary: "Continue to review"
- Privacy: "We use these details only for this booking and your ticket."

CONSTRAINTS:
- Do not collect payment data.
- Mask the identity number after entry.
- Keep all entered values visible; do not clear fields on error.
- Do not ask for data no requirement needs.

DELIVER: one high-fidelity desktop passenger details screen.
```

---

### S-09 — Review and hold (desktop)

```text
SCREEN: P-06 Review and hold — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Checkout header 64px, "Step 4 of 4 · Review"; right side a neutral hold pill with a clock icon "Held until 14:32".
2. Content max 1280px, two columns: review 1fr, fare summary 360px.
3. Review column:
   - Journey section: label "Journey" 12px uppercase muted; "Subarna Express 701" 18px semibold; "Sat, 29 Nov 2026 · 07:30 → 12:10" 14px; "Dhaka → Chattogram · AC Chair" 14px; right "Change" text link.
   - Divider.
   - Passengers section: two rows with avatar initials, "Rahim Uddin" and "Karim Uddin", seat and fare on the right, "Change" link.
   - Divider.
   - Fare section: "Base fare" ৳2,200; "Charges" ৳300; divider; "Total" ৳2,500 in 20px bold.
   - "Before you pay" box with a light gray background: three bullet lines — "Your seats are held until 14:32.", "Cancellation rules apply to this fare.", "Payment is handled by SSLCommerz. We never see your card details."
   - Consent checkbox, not pre-checked: "I have read the fare rules and cancellation policy."
4. Right summary card, sticky:
   - "Total" label, ৳2,500 in 30px bold.
   - "2 passengers · AC Chair".
   - Primary "Confirm and pay" full width.
   - Secure note with a lock icon "Secure payment via SSLCommerz".
5. A small support line "Need help with this booking?" at the bottom.

COPY:
- H1: "Review your booking"
- Primary: "Confirm and pay"
- Hold: "Your seats are held until 14:32."
- Consent: "I have read the fare rules and cancellation policy."

CONSTRAINTS:
- Do not invent the hold duration; show a sample expiry time.
- No card fields on this page.
- The consent checkbox is not pre-checked.
- The cancellation link may point to a policy page pending approval.

DELIVER: one high-fidelity desktop review screen.
```

---

### S-10 — Payment handoff (desktop)

```text
SCREEN: P-07 Payment — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Minimal checkout header 64px: brand left; "Secure payment" with a lock icon in the centre; "Help" text link right.
2. Page background #F8FAFC, no footer.
3. Centred white card, 560px wide, 32px padding, 16px radius, soft shadow:
   - Title "Secure payment" 24px semibold.
   - Booking reference "RM-7K4Q2P" in monospace 14px with a copy icon.
   - "2 passengers · AC Chair" 14px muted.
   - "Dhaka → Chattogram · Sat, 29 Nov 2026" 14px.
   - Divider.
   - "Amount due" 14px muted; ৳2,500 in 36px bold, tabular.
   - Full-width 48px primary "Pay now with SSLCommerz".
   - Below: lock icon and "You will be redirected to SSLCommerz. We never store your card details." 12px muted.
   - Secondary text link "Return to booking".
   - Small print: "Your booking is not confirmed until we verify the payment."
4. A thin trust row under the card: "PCI-DSS compliant gateway · 256-bit encryption" with simple icons. Do not use fake certification logos.

COPY:
- H1: "Secure payment"
- Primary: "Pay now with SSLCommerz"
- Pending note: "Your booking is not confirmed until we verify the payment."

CONSTRAINTS:
- Do not show card number, CVV, or any card form.
- Do not show a success state.
- Do not add navigation beyond Help and Return.
- Do not show a fake security badge or certification seal.

DELIVER: one high-fidelity desktop payment handoff screen.
```

---

### S-11 — Payment pending (desktop)

```text
SCREEN: P-08 Booking status — awaiting confirmation — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "My bookings"; right booking reference "RM-7K4Q2P" in monospace.
3. Content max 1120px, two columns: status 1fr, journey summary 360px.
4. Status card, white, 24px padding:
   - Large info icon in a soft blue circle.
   - Headline "We are confirming your payment" 28px semibold.
   - Supporting text "This usually takes a few seconds. You can close this page." 16px.
   - Three fact rows: Booking RM-7K4Q2P; Amount ৳2,500; Last checked 14:32:10.
   - Primary "Check again" and secondary "View booking".
   - A subtle auto-check note "We check again automatically every few seconds." Do not show a spinner as the only signal.
5. Timeline card:
   - "14:31 Booking created" check icon.
   - "14:31 Payment initiated" check icon.
   - "14:32 Awaiting confirmation" active info icon.
   - Future steps greyed: "Payment verified", "Ticket issued".
6. Support strip: "Reference for support: pay_01J8X4C2" in monospace, with a copy icon.
7. Right summary card:
   - Journey "Dhaka → Chattogram", date, time, class, seats.
   - Total ৳2,500.
   - Disabled "View ticket" button with note "Available after confirmation".
   - "Need help?" link.

COPY:
- H1: "Awaiting confirmation"
- Body: "We are confirming your payment with SSLCommerz."
- Reassurance: "You can close this page. We will email you when it is confirmed."

CONSTRAINTS:
- Never say "confirmed" or "successful".
- Do not show a second payment form.
- Do not use a spinner without a status and last-checked time.
- Keep the support reference visible.

DELIVER: one high-fidelity desktop pending-payment screen.
```

---

### S-12 — Booking confirmation (desktop)

```text
SCREEN: P-08 Booking status — confirmed — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Success band in soft green #ECFDF3, 160px tall, with a green check-circle icon, "Booking confirmed" 32px bold, and "Your seats are booked and your ticket is ready." 16px.
3. Content max 1120px, two columns: details 1fr, actions 360px.
4. Details:
   - Booking reference RM-7K4Q2P in 24px monospace with a copy icon; a green "Paid" badge.
   - Journey card: Subarna Express 701; Sat, 29 Nov 2026; 07:30 → 12:10; Dhaka → Chattogram; AC Chair; Coach C; Seats C1 and C2.
   - Passenger rows: Rahim Uddin and Karim Uddin, each with seat and a "View ticket" link.
   - Payment summary: Total paid ৳2,500; method "SSLCommerz"; payment reference pay_01J8X4C2; paid at 14:32.
5. Right actions card:
   - Primary "View ticket".
   - Secondary "Download ticket".
   - Ghost "Email ticket".
   - Text link "Go to My bookings".
   - A note "Your ticket has also been sent to rahim.uddin@example.com."
   - "Need help?" link.

COPY:
- H1: "Booking confirmed"
- Primary: "View ticket"
- Note: "Keep your booking reference for support."

CONSTRAINTS:
- Show this state only after server-side verification.
- No confetti explosion or excessive animation.
- Success is text + icon, not colour alone.
- Do not show a QR code as a working verification system.

DELIVER: one high-fidelity desktop confirmation screen.
```

---

### S-13 — Digital ticket (desktop)

```text
SCREEN: P-09 Digital ticket — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "My bookings"; right pager "Ticket 1 of 2" with previous/next arrow buttons.
3. A large white ticket card, 720px wide, 24px radius, 1px border, soft shadow:
   - Top strip 56px: brand "RAILWAY" left; green "CONFIRMED" badge right.
   - Body 32px padding:
     - "Rahim Uddin" 24px semibold.
     - "Subarna Express 701 · AC Chair" 14px muted.
     - "Sat, 29 Nov 2026 · 07:30 → 12:10" 16px.
     - "Dhaka → Chattogram" 18px semibold.
     - "Coach C · Seat C1 · Window" 14px.
     - A dashed perforation divider.
     - Left: a 120×120 QR placeholder square with a small "SAMPLE" label. Right: code "RM7K-4Q2P-9X3F" in 20px monospace, and "Present this code with a photo ID at boarding." 13px.
   - Footer strip: "Booking RM-7K4Q2P · Paid ৳2,500 · Issued 29 Nov 2026" 12px muted.
4. Action row: "Download PDF" primary outline, "Print" secondary, "Email again" ghost, "Cancel booking" outline danger.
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

---

### S-14 — My bookings (desktop)

```text
SCREEN: P-18 My bookings — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Account shell: left sidebar 240px with Overview, My bookings, My tickets, Notifications, Profile, Security, Sign out. "My bookings" active.
3. Page header: "My bookings" 32px bold; right a search field "Search by booking reference" with a search icon.
4. Tabs: All, Upcoming, Completed, Cancelled. "Upcoming" active with a green underline.
5. Table, white card, 1px border, 12px radius:
   - Header: Booking, Route, Journey date, Passengers, Status, Payment, Total, Action.
   - Row 1: RM-7K4Q2P, Dhaka → Chattogram, Sat 29 Nov 2026, 2, Confirmed (green badge), Paid, ৳2,500, "View".
   - Row 2: RM-7K4Q2Q, Dhaka → Sylhet, Fri 4 Dec 2026, 1, Awaiting confirmation (blue badge), Pending, ৳1,250, "View".
   - Row 3: RM-7K4Q2R, Dhaka → Rajshahi, Sun 6 Dec 2026, 1, Cancelled (neutral badge), Refund processing (amber badge), ৳900, "View".
   - Row height 56px; money right-aligned; status badges include dot + text.
6. Pagination "Page 1 of 1".
7. A small empty-state inset below: "No bookings in this tab." with a "Search trains" link.

COPY:
- H1: "My bookings"
- Search: "Search by booking reference"
- Empty: "No bookings in this tab."

CONSTRAINTS:
- Use passenger status labels, not internal state names.
- Refunded bookings show the refund state, not only "Cancelled".
- No horizontal scroll at 1024px.
- Do not show full payment instrument details.

DELIVER: one high-fidelity desktop bookings list.
```

---

### S-15 — Booking details (desktop)

```text
SCREEN: P-08 Booking details — confirmed — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "My bookings"; page title "Booking RM-7K4Q2P" 30px bold; green "Confirmed" badge.
3. Two columns: details 1fr, summary 360px.
4. Details sections as white cards:
   - Journey: train, date, times, route, class, seats, "View ticket" link.
   - Passengers: two rows with name, age, gender, seat; mask identity numbers.
   - Payment: amount paid, method, payment reference, paid at, status.
   - Booking timeline: created, payment initiated, payment verified, ticket issued, email sent. Each with timestamp and check icon.
   - Cancellation eligibility: "Eligible for cancellation" with a link; show "Rule: the applicable fare policy" as a placeholder, not a percentage.
5. Right summary:
   - Total ৳2,500.
   - Status badge.
   - Primary "View ticket".
   - Outline danger "Cancel booking".
   - "Need help?" link.
6. A refund section placeholder: "Refund status will appear here if you cancel."

COPY:
- H1: "Booking RM-7K4Q2P"
- Primary: "View ticket"
- Cancel: "Cancel booking"

CONSTRAINTS:
- Do not compute or display a refund percentage.
- Do not show internal state names.
- Do not allow editing a confirmed booking.
- Mask identity numbers.

DELIVER: one high-fidelity desktop booking details screen.
```

---

### S-16 — Cancellation and refund (desktop)

```text
SCREEN: P-10 Cancellation — review step — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Back link "Booking RM-7K4Q2P"; page title "Cancel booking" 30px bold.
3. Three-step indicator: Eligibility, Review, Result. "Review" active.
4. Warning panel in soft red #FEF3F2: alert icon; "Cancelling releases both seats and cannot be undone."
5. Fare calculation card:
   - Original fare ৳2,500.
   - Cancellation charge ৳500 with label "Per the applicable policy" and a small note "Sample amount for layout only."
   - Divider.
   - Refund amount ৳2,000 in 20px bold.
   - Refund method "Original payment method".
   - Expected timing "Set by the applicable policy" in muted text, not a made-up duration.
6. Acknowledgement checkbox, not pre-checked: "I understand the cancellation charge and the refund amount."
7. Destructive primary button "Cancel booking and refund ৳2,000"; secondary "Keep booking".
8. Policy note: "Eligibility and charges are set by the applicable fare policy. The final amount is confirmed by the server."
9. A small support link "Need help with this cancellation?"

COPY:
- H1: "Cancel this booking?"
- Body: "Review the charge and refund before you confirm."
- Primary: "Cancel booking and refund ৳2,000"

CONSTRAINTS:
- Do not invent a refund percentage or cancellation window.
- Do not pre-check the acknowledgement.
- Do not show "Refunded" before execution completes; use Requested, Approved, Processing, Completed, Failed.
- Partial cancellation is not shown unless the policy allows it.

DELIVER: one high-fidelity desktop cancellation review screen.
```

---

### S-35 — Refund history (desktop)

```text
SCREEN: P-18 Refund history — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header and account sidebar with "Refunds" active.
2. Page title "Refunds" 32px bold; subtitle "Track refunds for your bookings."
3. Filter row: State select (All, Requested, Approved, Processing, Completed, Failed), date range.
4. Table: Refund reference, Booking, Route, Amount, State, Requested, Updated, Action.
5. Four rows:
   - RFD-8K2M-01, RM-7K4Q2R, Dhaka → Rajshahi, ৳2,000, Processing (blue), 28 Nov 2026, 29 Nov 2026, "View booking".
   - RFD-8K2M-02, RM-7K4Q2S, Dhaka → Sylhet, ৳1,250, Requested (amber), 30 Nov 2026, 30 Nov 2026, "View booking".
   - RFD-8K2M-03, RM-7K4Q2T, Dhaka → Khulna, ৳900, Completed (green), 20 Nov 2026, 24 Nov 2026, "View booking".
   - RFD-8K2M-04, RM-7K4Q2U, Dhaka → Rangpur, ৳1,100, Failed (red), 18 Nov 2026, 19 Nov 2026, "Get help".
6. Empty-state inset: "No refunds yet."
7. Note: "A refund is complete only after the gateway confirms it."

CONSTRAINTS:
- Use the five refund states.
- Do not show a refund as Completed before gateway confirmation.
- Do not show full payment instrument details.

DELIVER: one high-fidelity desktop refund history screen.
```

---

### S-36 — Passenger notifications (desktop)

```text
SCREEN: P-17 Notifications — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header and account sidebar with "Notifications" active.
2. Page title "Notifications" 32px bold; right "Mark all as read" secondary button.
3. A white list card with 1px dividers:
   - Row 1: green check icon; "Booking confirmed" 16px semibold; "Your seats are booked for Dhaka → Chattogram." 14px muted; "2 hours ago" 12px; unread green dot; right "View booking".
   - Row 2: ticket icon; "Ticket issued"; "Your ticket is ready to download."; "2 hours ago"; unread dot.
   - Row 3: alert icon; "Payment failed"; "Retry payment to keep your seats."; "1 day ago"; read, muted.
   - Row 4: refund icon; "Refund processing"; "৳2,000 is being returned to your original payment method."; "2 days ago"; read.
4. Empty-state inset: "No notifications yet."
5. Footer link: "Manage notification preferences".

CONSTRAINTS:
- Do not expose full payment details or identity numbers.
- Do not mark a refund complete unless the gateway confirmed it.
- Notifications are summaries; the booking detail page is authoritative.

DELIVER: one high-fidelity desktop notifications screen.
```

---

### S-17 — Profile and security (desktop)

```text
SCREEN: P-19/P-20 Profile and security — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header and account sidebar.
2. Page title "Profile and security" 32px bold.
3. Two columns: profile 1fr, security 360px.
4. Profile card:
   - "Personal details" 18px semibold.
   - Full name "Rahim Uddin"; Email "rahim.uddin@example.com" with a "Change" link; Phone "+880 1712 345678"; Language "English".
   - Notification checkboxes: booking updates, ticket delivery. Both checked and described as always on for transactional messages.
   - Primary "Save changes".
5. Security card:
   - "Password" with "Change password" outline button.
   - "Active sessions" with two rows: "Chrome on Windows · Dhaka · Active now" and "Safari on iPhone · Chattogram · 2 days ago"; each with a "Revoke" text button.
   - "Sign out everywhere" outline danger button.
6. Note: "Changing your email requires confirmation at the new address."

CONSTRAINTS:
- Do not show passwords.
- Do not show full session tokens or IP addresses.
- Destructive session actions require confirmation.

DELIVER: one high-fidelity desktop profile and security screen.
```

---

### S-18 — Sign in and create account (desktop)

```text
SCREEN: P-12 Sign in — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Minimal centred layout on #F8FAFC with a very subtle rail-line pattern at 3% opacity.
2. Brand "RAILWAY" at the top centre, 24px symbol + wordmark.
3. White card 440px wide, 32px padding, 16px radius:
   - Title "Sign in" 28px bold.
   - Supporting "Welcome back. Sign in to manage your bookings." 14px muted.
   - Email field with label.
   - Password field with label and reveal icon.
   - Row: "Remember me" checkbox left; "Forgot password?" link right.
   - Full-width primary "Sign in".
   - Divider with "New here?" text.
   - Outline "Create an account" full width.
4. Small note: "By continuing, you agree to the Terms and Privacy Policy."
5. No footer clutter.

Then generate a matching "Create account" screen:
- Same card size and brand placement.
- Title "Create your account".
- Fields: Full name, Email, Phone (optional), Password with a rule hint, Confirm password, language select, terms consent checkbox.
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
- Keep both screens visually identical in structure.

DELIVER: two high-fidelity desktop auth screens.
```

---

### S-19 — Password reset and verification (desktop)

```text
SCREEN: P-15/P-16/P-14 Password recovery — desktop
PLATFORM: Desktop web, 1440×1024

Generate three matching centred cards, 440px wide, same brand placement as S-18:

1. "Forgot password"
   - Email field.
   - Primary "Send reset link".
   - Helper "If an account exists for this email, we will send a link."
   - Link "Back to sign in".

2. "Set a new password"
   - New password field with a rule hint.
   - Confirm password field.
   - Primary "Set new password".
   - Helper "Use at least the number of characters shown in the policy."
   - Link "Back to sign in".

3. "Verify your email"
   - Green check icon in a soft green circle.
   - Title "Check your email".
   - Body "We sent a verification link to rahim.uddin@example.com."
   - Secondary "Resend link".
   - Link "Back to sign in".

CONSTRAINTS:
- Do not reveal whether an email is registered.
- Do not show a password strength meter as the only guidance; state the rule.
- Expired and already-used token states use the same card with a clear explanation and a resend action.

DELIVER: three high-fidelity desktop auth screens.
```

---

### S-20 — Help, FAQ, and About (desktop)

```text
SCREEN: P-21 Help — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Page hero: "How can we help?" 36px bold; supporting line; a search field 560px wide with a search icon.
3. Five topic cards in a row: Booking, Payment, Ticket, Cancellation and refund, Account. Each with a simple line icon, title, and one-line description.
4. FAQ accordion, max 760px wide, eight questions; first open:
   - "How long are seats held?"
   - "When is my booking confirmed?"
   - "Where is my ticket?"
   - "Can I cancel my booking?"
   - "How long does a refund take?"
   - "Can I book for someone else?"
   - "What ID do I need at boarding?"
   - "How do I change my email?"
5. Answers use policy placeholders: "The hold time for your booking is shown before you pay." Do not invent durations or refund percentages.
6. Support CTA card: "Still need help?" with a contact route placeholder and an outline button.
7. Footer.

Then generate a matching About page:
- Hero "About this service" with a short statement.
- Three sections: how booking works, security and payment, coverage.
- A clear note: "Route and schedule examples are illustrative."
- CTA "Search trains".

COPY:
- H1: "How can we help?"
- Support: "Still need help? Contact support."

CONSTRAINTS:
- Do not state unapproved cancellation or refund policy.
- Do not invent a phone number or a physical address.
- Keep the reading column under 760px.

DELIVER: two high-fidelity desktop pages.
```

---

### S-21 — Guest booking lookup (desktop)

```text
SCREEN: P-11 Guest lookup — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Public header.
2. Centred card 480px wide on #F8FAFC:
   - Title "Find your booking" 28px bold.
   - Supporting "Enter the booking reference and the email or phone used at purchase."
   - Booking reference field, uppercase, monospace.
   - Email or phone field.
   - Full-width primary "Find my booking".
   - Privacy note: "For your security, we do not say which detail was incorrect."
   - Secondary link "Sign in instead".
3. Error example below the fields: "We could not find a booking with those details." with an alert icon.
4. A small support link at the bottom.

CONSTRAINTS:
- The error message must be identical for an unknown reference and a mismatched contact detail.
- Do not show a list of bookings.
- Do not put the reference in the URL after submit.

DELIVER: one high-fidelity desktop guest lookup screen.
```

---

### S-22 — Admin dashboard (desktop)

```text
SCREEN: P-24 Admin dashboard — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Back-office shell:
   - White sidebar 264px: brand at top; groups Overview (Dashboard), Management (Trains, Stations, Routes, Schedules, Fares), Operations (Bookings, Payments, Tickets, Refunds, Notifications, Reconciliation), System (Reports, Audit Logs, Settings). Active item "Dashboard" with a light green background and 3px green left bar.
   - Sidebar footer: avatar, "Nusrat Jahan", "Admin" badge, sign out icon.
   - Header 64px: breadcrumbs "Overview" left; search field, amber "Staging" badge, notification bell with a red dot, avatar right.
2. Page title "Dashboard" 30px bold; subtitle "What needs attention today."; right date-range select "Last 7 days".
3. Seven stat cards in a 4+3 grid, each 24px padding:
   - Total users 12,480, +3.2%.
   - Total trains 42, no delta.
   - Total bookings 3,214, +8.1%.
   - Confirmed bookings 2,906, +6.4%.
   - Total revenue ৳482,500, +9.3%.
   - Pending payments 38, warning tone.
   - Pending refunds 12, warning tone.
   Each: label 13px muted, value 30px bold, delta with arrow and text, small line icon.
4. Charts row: two white cards side by side, 50/50:
   - "Booking trend" line chart, 7 days, green line, labelled axes, tooltip hint.
   - "Revenue trend" line chart, navy line, ৳ values on the y-axis.
5. Second charts row: "Booking status" horizontal bar chart and "Payment status" donut with a legend and counts.
6. Recent activity: two tables side by side:
   - Recent bookings: 5 rows with reference, passenger, route, state, amount.
   - Recent payments: 5 rows with payment ref, booking, amount, state, date.
   Each with a "View all" link.
7. Exception strip at the bottom: three compact cards — "3 deliveries failed", "2 settlements unmatched", "1 refund failed" — each with a link.
8. A small "Sample data for design review" label near the page title.

CONSTRAINTS:
- Use realistic numbers, not random noise.
- Every chart has labelled axes or values, a legend, and a "View as table" link.
- Do not show API keys, secrets, or real personal data.
- Do not use a generic AI dashboard look: no purple gradients, no glass cards, no oversized icons.

DELIVER: one high-fidelity desktop admin dashboard.
```

---

### S-23 — Admin booking search and detail (desktop)

```text
SCREEN: P-25/P-26 Admin bookings — desktop
PLATFORM: Desktop web, 1440×1024

Generate two connected screens.

1. Booking search:
- Back-office shell with "Bookings" active.
- Page title "Bookings"; subtitle "Search by reference, email, or phone."
- Search row: one 480px search field with a search icon and a primary "Search" button; filters State, Payment state, Travel date range, Train.
- Table columns: Reference, Purchaser, Route, Travel date, Booking date, State, Payment, Total, Updated, Action.
- Eight rows with mixed states: Confirmed, Awaiting confirmation, Failed, Cancelled, Refund processing.
- Pagination "Page 1 of 3"; secondary "Export CSV".
- Empty-state inset: "No bookings match these filters." with "Clear filters".

2. Booking detail:
- Breadcrumbs "Bookings / RM-7K4Q2Q".
- Header: reference 24px monospace; state badge "Awaiting confirmation"; purchaser "karim.uddin@example.com"; total ৳2,500.
- Tabs: Overview, Passengers, Payments, Tickets, Deliveries, History.
- Overview: journey, seats, fare snapshot, booking timeline.
- Payments tab visible: attempt pay_01J8X4C2, state Pending, gateway "VALID · amount ৳2,500 · 14:31:58", last checked 14:32:10.
- Actions: "Re-send ticket" disabled until confirmed; "Controlled repair" outline menu; "View audit trail" text link.
- A caution note in a soft amber panel: "A payment cannot be confirmed manually. Only gateway verification confirms a booking."

CONSTRAINTS:
- Show the internal state and the passenger label together.
- Do not show a "confirm payment" button.
- Do not expose full ticket codes or secrets.
- Every repair requires a reason and is audited.

DELIVER: two high-fidelity desktop screens with identical shell and table styling.
```

---

### S-24 — Admin catalogue: trains, stations, routes (desktop)

```text
SCREEN: P-46/P-33/P-34 Admin catalogue — desktop
PLATFORM: Desktop web, 1440×1024

Generate three list screens using the same shell, page header, table, and filter bar.

1. Trains:
- Columns: Train, Number, Type, Classes, Default coaches, Status, Action.
- Rows: Subarna Express 701, Parjotak Express 815, Turna Nishitha 741, Mohanagar Provati 703.
- Top-right primary "Add train".

2. Stations:
- Columns: Code, Station, Local name, Location, Routes served, Status, Action.
- Rows: DHK Dhaka ঢাকা, Dhaka; CTG Chattogram চট্টগ্রাম, Chattogram; SYL Sylhet সিলেট, Sylhet; RAJ Rajshahi রাজশাহী, Rajshahi.
- Top-right primary "Add station".

3. Routes:
- Columns: Route, Origin, Destination, Stops, Distance, Status, Action.
- Rows: Dhaka–Chattogram Express, Dhaka–Sylhet Intercity, Dhaka–Rajshahi Silk Route.
- Top-right primary "Add route".

Each screen: search field, status filter, "Export" secondary action, 56px table rows, pagination, and a right-side detail drawer for the selected row showing key fields and an "Edit" action.

CONSTRAINTS:
- Use Bangla station names only where they add value; keep the layout stable.
- Do not show fares or quotas on these screens.
- Do not invent operational data beyond the sample rows.
- Deactivation is offered; deletion is not.

DELIVER: three high-fidelity desktop catalogue screens.
```

---

### S-25 — Admin schedules and fares (desktop)

```text
SCREEN: P-35/P-37 Admin schedules and fares — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Schedules:
- Page title "Schedules"; subtitle "Recurring timetable rules and dated services."
- Table columns: Service, Train, Route, Departure, Arrival, Running days, Status, Action.
- Rows: Subarna Express 701, Sat–Thu, 07:30–12:10; Parjotak Express 815, Daily, 06:40–13:20; Turna Nishitha 741, Fri–Wed, 23:00–06:10.
- Primary "Create schedule".
- Side panel explaining the difference between a recurring schedule and a dated service, with two labelled examples.

2. Fares:
- Page title "Fares"; subtitle "Versioned prices per service, class, and segment."
- Table columns: Service/route, Class, Base fare, Charges, Effective from, Effective to, Status, Action.
- Rows: Subarna Express 701 / AC Chair / ৳1,100 / ৳150 / 01 Nov 2026 / Open; AC Berth / ৳1,600 / ৳200; Shovan / ৳550 / ৳100.
- Primary "Publish fare version".
- Note: "Publishing creates a new version. A fare used by a booking is never edited."

CONSTRAINTS:
- Money uses BDT, comma grouping, and tabular numerals.
- Do not hardcode a fare rule or discount.
- Do not allow editing a historical version.

DELIVER: two high-fidelity desktop screens.
```

---

### S-26 — Admin payments and refunds (desktop)

```text
SCREEN: P-47/P-27 Admin payments and refunds — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Payments:
- Page title "Payments"; subtitle "Read-only view of payment attempts and gateway verification."
- Summary cards: Captured ৳482,500; Pending 38; Failed 21; Refunded ৳32,400.
- Table columns: Payment reference, Booking, Passenger, Amount, Method, Transaction ID, State, Date.
- Rows with Verified, Awaiting confirmation, Failed, Refunded states.
- Filters: State, Date range, Gateway.
- Note: "Payment state is changed only by gateway verification or the refund workflow."

2. Refunds:
- Page title "Refunds"; subtitle "Requests awaiting a decision and refunds in flight."
- Tabs: Needs decision, In progress, Completed, Failed.
- Table columns: Refund reference, Booking, Original payment, Refund amount, State, Requested, Age, Action.
- Rows: Requested, Approved, Processing, Completed, Failed.
- Side panel for one refund: captured ৳2,500, computed refund ৳2,000, policy reference, approve and reject as two distinct buttons, reason field.

CONSTRAINTS:
- The refund amount is read-only and computed from policy.
- Do not show a four-state refund model; use Requested, Approved, Processing, Completed, Failed.
- Do not allow a payment state to be edited manually.

DELIVER: two high-fidelity desktop screens.
```

---

### S-27 — Admin tickets and notifications (desktop)

```text
SCREEN: P-48/P-30 Admin tickets and notifications — desktop
PLATFORM: Desktop web, 1440×1024

Generate two screens.

1. Tickets:
- Page title "Tickets"; subtitle "Issued tickets and delivery status."
- Table columns: Ticket reference, Booking, Passenger, Train, Journey date, Class/seat, Status, Issued, Action.
- Rows: TKT-4Q2P-01 Rahim Uddin; TKT-4Q2P-02 Karim Uddin; one cancelled ticket; one ticket with a failed email.
- Filters: Status, Journey date, Train.
- Row action "Open booking"; no direct issuance.
- Note: "Tickets are issued only after verified payment."

2. Notifications:
- Page title "Notifications"; subtitle "Email delivery status and retries."
- Table columns: Recipient, Type, Related booking, Attempts, Provider status, Sent, Action.
- Rows: rahim.uddin@example.com / Ticket / RM-7K4Q2P / 1 / Delivered; karim.uddin@example.com / Ticket / RM-7K4Q2Q / 3 / Failed; one Bounced.
- Row action "Re-send"; detail drawer shows attempts and a safe payload summary.
- Filters: Type, Status, Date range.

CONSTRAINTS:
- Do not show full email bodies containing personal data.
- Do not show secrets, API keys, or provider credentials.
- Re-send is rate-limited; show a disabled state after use.

DELIVER: two high-fidelity desktop screens.
```

---

### S-28 — Admin reports, audit, settings (desktop)

```text
SCREEN: P-31/P-32/P-40 Admin system — desktop
PLATFORM: Desktop web, 1440×1024

Generate three screens.

1. Reports:
- Page title "Reports"; date range "01–30 Nov 2026"; report selector "Bookings".
- Four summary cards: Bookings 3,214; Revenue ৳482,500; Refunds ৳32,400; Occupancy 68%.
- Line chart "Bookings by day" and bar chart "Bookings by class".
- A table alternative below the charts; "Export CSV" and "Export PDF".
- Note: "Figures are sample data for design review."

2. Audit log:
- Page title "Audit trail".
- Filters: Actor, Entity type, Entity ID, Action, Date range.
- Table columns: Timestamp, Actor, Action, Entity, Reason, Correlation ID.
- Rows: "Nusrat Jahan · Role changed · user_8321 · Promoted to Operator · 14:02"; "Tanvir Ahmed · Ticket re-sent · RM-7K4Q2P · Passenger request · 14:10"; "System · Payment verified · pay_01J8X4C2 · Gateway validation · 14:31".
- Read-only; no edit or delete controls.

3. Settings:
- Page title "Settings".
- Left settings nav: General, Booking, Payment, Notifications, Account.
- General panel: product name, support email, timezone "Asia/Dhaka (GMT+6)", languages "English, Bangla".
- Booking panel: hold duration, payment timeout, maximum passengers — each as a parameter row with current value, last changed by, effective time, and an Edit action.
- Note: "Values are configurable. Saving requires a reason and is audited."
- Secrets are masked and not editable.

CONSTRAINTS:
- Do not show a hardcoded refund percentage or hold duration as a fixed rule.
- Do not expose API keys or passwords.
- Every settings change shows old value, new value, and reason.

DELIVER: three high-fidelity desktop screens.
```

---

### S-29 — Operator dashboard (desktop)

```text
SCREEN: P-24 Operator dashboard — default — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Same back-office shell as Admin, but the sidebar is reduced: Dashboard, Bookings, Tickets, Notifications, Reconciliation, Reports, Audit. No Users, Fares, Quotas, Settings, or Catalogue. The role badge reads "Operator".
2. Page title "Operations dashboard"; subtitle "Bookings that need attention today."
3. Four operational stat cards: Pending payments 38; Failed deliveries 3; Unmatched settlements 2; Today's bookings 146. No revenue card.
4. "Needs attention" queue list with rows: booking reference, issue, age, action. Issues: "Payment pending 12 min", "Ticket delivery failed", "Settlement unmatched".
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

---

### S-30 — Operator booking lookup (desktop)

```text
SCREEN: P-25 Operator booking lookup — desktop
PLATFORM: Desktop web, 1440×1024

LAYOUT:
1. Operator shell.
2. Page title "Find a booking"; subtitle "Search by booking reference, email, or phone."
3. Large search field with a search icon and a primary "Search" button.
4. Recent searches as chips: RM-7K4Q2P, karim.uddin@example.com, +880 1712 345678.
5. Result panel for one booking: reference, passenger, route, date, state, payment state, seats, total, and actions "Open booking", "Re-send ticket", "View delivery status".
6. Warning note: "Only permitted repairs are available. Every repair requires a reason and is audited."
7. Empty-state inset: "No booking found. Check the reference or ask the passenger for the email used at purchase."

CONSTRAINTS:
- Do not show a list of all bookings; it is a lookup.
- Do not show a refund approval or payment confirmation action.
- Do not show full ticket codes.

DELIVER: one high-fidelity desktop operator lookup screen.
```

---

### S-31 — Inspection (blocked; exploratory only)

```text
SCREEN: P-41/P-42 Ticket inspection — exploratory
PLATFORM: Mobile web, 390×844
STATUS: Blocked. Do not implement.

Create an exploratory concept only, with a visible banner: "Concept only — inspection flow not approved."

LAYOUT:
1. Minimal header with brand and "Inspection".
2. One large code input, autofocus, with a "Scan QR" secondary button and "Enter manually" fallback.
3. A result card showing one verdict per frame: Valid (green check), Invalid (red X), Wrong service (amber), Already used (neutral clock). Each uses icon + large text + a one-line explanation.
4. Valid result details: passenger name, journey, class, seat, first-use time.
5. No sidebar, no nested menus, one task per screen.

CONSTRAINTS:
- Do not present this as an implemented feature.
- Do not show offline validation as available.
- Do not add a fourth role anywhere in the navigation.

DELIVER: one exploratory mobile concept with a clear blocked-status banner.
```

---

### S-32 — Results state variants (desktop)

```text
SCREEN: State variants — desktop
PLATFORM: Desktop web, 1440×1024

Create a reference sheet showing the same results card in five states, stacked with labels:

1. Loading — skeleton card with a subtle shimmer disabled under reduced motion; layout preserved.
2. Empty — icon, "No trains found for this date", nearest three dates as buttons, "Change search".
3. Recoverable error — "We could not load trains right now", "Your search is safe", Retry button.
4. Pending — "Checking availability…", last checked time, no spinner-only state.
5. Success — a normal service card with fare and seat count.

Use the same card width, spacing, and typography as the results screen. Add a short annotation beside each state describing when it appears.

DELIVER: one high-fidelity state reference sheet.
```

---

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

---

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

---

## 3. Consistency review checklist

Run this before freezing each screen.

- [ ] Primary green `#087443`; hover `#075B36`.
- [ ] Amber is never text on white.
- [ ] Background `#F8FAFC`; surfaces white.
- [ ] Body text `#172033`; muted `#64748B`.
- [ ] One clear `h1` and one primary action.
- [ ] Buttons and inputs 44px high.
- [ ] Cards 12–16px radius, 24px padding, 1px borders.
- [ ] Spacing follows the 8-point scale.
- [ ] Money uses `৳`, comma grouping, tabular numerals.
- [ ] Times use 24-hour format and are aligned.
- [ ] Status uses icon + text + colour.
- [ ] Seat states use pattern or icon, not colour alone.
- [ ] Refund states use Requested, Approved, Processing, Completed, Failed.
- [ ] No invented refund percentage, hold duration, or cancellation window.
- [ ] No "confirmed" before server verification.
- [ ] No QR claim beyond a visual placeholder.
- [ ] Exactly three roles: Passenger, Admin, Operator.
- [ ] Inspection is marked blocked or omitted.
- [ ] No card data collected in the product UI.
- [ ] No secrets, API keys, or credentials visible.
- [ ] Sample data is labelled illustrative where needed.

---

## 4. Repair prompts

### 4.1 Token and contrast repair

```text
Keep the layout and content exactly as they are. Correct only the visual tokens:
- Set primary green to #087443 and hover to #075B36.
- Set body text to #172033 and muted text to #64748B.
- Replace any amber text on white with #8A5A00.
- Ensure every status badge uses the approved status background, border, and text colour.
- Add a visible 2px focus ring to the primary button and the selected input.
Do not move, add, or remove any content.
```

### 4.2 Spacing and alignment repair

```text
Keep all content and colours. Fix alignment and spacing only:
- Use an 8-point spacing scale.
- Align the left edges of the page title, cards, and table.
- Make all buttons and inputs 44px high.
- Use 24px card padding and 16px gaps between cards.
- Right-align money and use tabular numerals.
Do not change the copy or the component order.
```

### 4.3 Mobile adaptation repair

```text
Keep the desktop visual language. Rework this screen for a 390px-wide phone:
- Stack the columns in reading order.
- Convert the table to key-value cards with the reference as the title.
- Keep the primary action in a sticky bottom bar above the safe area.
- Use 44px touch targets.
- Remove any horizontal overflow.
Do not hide required information.
```

### 4.4 State repair

```text
Keep the same screen layout. Replace only the main content region with the [loading / empty / error / pending / success] state:
- [state-specific copy]
- [state-specific action]
- Preserve the header, navigation, and surrounding layout.
Do not show a different page.
```

### 4.5 Copy repair

```text
Keep the layout and visuals. Replace the copy only:
- Use plain, calm English.
- Name the object and the consequence.
- Never say "confirmed" before server verification.
- Never invent a refund percentage, hold duration, or cancellation window.
- Use ৳ for currency and 24-hour times.
Do not change the structure.
```

### 4.6 Role-reduction repair (Operator)

```text
Keep the Admin shell and visual language. Reduce the navigation for the Operator role:
- Remove Users, Trains, Stations, Routes, Schedules, Fares, Quotas, Settings, and refund approval.
- Keep Dashboard, Bookings, Tickets, Notifications, Reconciliation, Reports, Audit.
- Remove revenue cards and revenue configuration.
- Keep the role badge "Operator".
Admin-only items must be absent, not disabled.
```

---

## 5. Recommended generation order

| Batch | Screens |
|---|---|
| 1 | S-03 Results, S-05 Journey detail |
| 2 | S-06 Seats, S-08 Passengers, S-09 Review |
| 3 | S-10 Payment, S-11 Pending, S-12 Confirmation |
| 4 | S-13 Ticket, S-14 Bookings, S-15 Details |
| 5 | S-16 Cancel, S-35 Refund history, S-36 Notifications |
| 6 | S-17 Profile, S-18/S-19 Auth, S-20 Help/About, S-21 Lookup |
| 7 | S-22 Admin dashboard, S-23 Bookings |
| 8 | S-24…S-28 Admin modules |
| 9 | S-29/S-30 Operator, S-31 Inspection |
| 10 | S-02/S-04/S-07/S-33 Mobile |
| 11 | S-32/S-34 State sheets |

Freeze each batch before starting the next.

---

## 6. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-12-02 | Detailed Stitch prompts for all screens after the completed home page | Senior Product Designer / UI/UX Architect |
