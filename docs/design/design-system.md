# Design System — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-12-07
**Author:** Senior Product Designer / Design Systems Architect
**Inputs:** `docs/agile/06-ux-design.md` v0.2, `docs/requirements/02-requirements.md`, `docs/architecture/07-system-architecture.md`, `docs/agile/product-backlog.md`
**Companion documents:** `docs/design/screen-specification.md`, `docs/design/google-stitch-prompt-pack.md`

---

## 0. Document control

### 0.1 Purpose

This document defines the visual language of the Railway Ticket Booking System: colour, type,
spacing, elevation, iconography, motion, component anatomy, data display, and accessibility
contract. It is the single reference for every passenger, Admin, and Operator surface.

### 0.2 Relationship to the UX contract

`docs/agile/06-ux-design.md` remains the structural and behavioural contract: routes, page
responsibilities, forms, states, and business constraints. This document adds the visual layer that
`06` deliberately deferred.

| Conflict | Authority |
|---|---|
| Route, page responsibility, form field, state behaviour | `06-ux-design.md` |
| Colour, type, spacing, component anatomy, visual states | This document |
| Business policy value (hold time, refund %, limits) | `CP-*` / `DQ-*` — never a design token |
| Approved stack and component library | `07-system-architecture.md` and `06` §10.4 |

If this document and `06` disagree on behaviour, `06` wins and this document is corrected.

### 0.3 Scope and non-goals

In scope: light-theme visual system, component specifications, data display, responsive rules,
accessibility, content style, and design-token hand-off.

Not in scope: application code, runtime implementation, copy for legal policies, dark theme,
marketing campaign assets, and any value that belongs to `CP-01…CP-18`.

### 0.4 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved decision or the approved visual direction |
| **C** | Conditional — the visual exists, but content or availability depends on a parameter or open decision |
| **B** | Blocked — cannot be finalised until an open decision is answered |

### 0.5 Design principles

| # | Principle | Visual consequence |
|---|---|---|
| 1 | **Calm confidence** | Generous whitespace, restrained colour, one accent per view. No decorative gradients or glass effects. |
| 2 | **One primary action** | Exactly one filled primary button per viewport. Secondary actions are outline or ghost. |
| 3 | **The fare is legible** | Prices use tabular figures, a currency symbol, and a clear hierarchy: total first, breakdown second. |
| 4 | **Availability is honest** | Seat states always pair colour with icon, pattern, and text. No green/red-only encoding. |
| 5 | **Time is visible** | Hold timers and pending states get a fixed, reserved area so the layout never shifts. |
| 6 | **Failure is recoverable** | Error panels use the same card anatomy everywhere and always name the next action. |
| 7 | **The same facts everywhere** | A reference, total, or status looks identical on passenger, Admin, Operator, and ticket surfaces. |
| 8 | **Accessible by default** | Contrast, focus, target size, and keyboard operation are part of the component, not a later patch. |

---

## 1. Brand and visual direction

### 1.1 Personality

| Attribute | Expression |
|---|---|
| Dependable | Deep railway green, solid surfaces, predictable layouts. |
| Modern | Inter typography, 8-point spacing, restrained radii, precise alignment. |
| Human | Real photography, plain language, warm amber used only for attention. |
| Precise | Tabular numbers, aligned times, consistent reference formatting. |

### 1.2 Brand marks

| Element | Rule |
|---|---|
| Wordmark | "RAILWAY" set in Inter SemiBold, letter-spacing `0.08em`, colour `--color-primary` on light surfaces, white on dark. |
| Symbol | A simple rail-track or ticket glyph may accompany the wordmark; never used alone below 24 px. |
| Clear space | At least the height of the wordmark's cap height on every side. |
| Minimum size | Wordmark 96 px wide; symbol 24 px. |
| Misuse | No stretching, rotation, drop shadows, outlines, or recolouring outside the approved palette. |

The working title "Railway" is a placeholder. Renaming the product is a content change, not a
layout change.

### 1.3 Photography and illustration

| Context | Direction |
|---|---|
| Home hero | One high-quality photograph of a Bangladesh railway journey: train, platform, or landscape. Dark scrim behind text. |
| Section imagery | Small, purposeful images only where they help comprehension. No decorative stock collages. |
| Empty states | Simple line illustration or icon, one accent colour, no characters or mascots. |
| Tickets | No photography. The ticket is a document, not a poster. |
| Prohibited | Generic AI-generated travel imagery, fake live-train dashboards, watermarked images, and images that imply real-time availability. |

All imagery is illustrative. Promotional sections must not claim live schedules or live seat
availability.

### 1.4 Layout character

- Content is left-aligned, not centred, except for focused authentication and verdict screens.
- Cards use a 1 px border and a soft shadow; heavy elevation is reserved for overlays.
- The search form is the visual anchor of the home page.
- Checkout removes the footer and marketing chrome.
- Back-office screens prioritise density and alignment over decoration.

---

## 2. Colour system

### 2.1 Brand palette

| Token | Hex | Use | Contrast on white |
|---|---|---|---|
| `--color-primary` | `#087443` | Primary buttons, active nav, brand marks, key links | 5.8:1 — passes AA |
| `--color-primary-hover` | `#075B36` | Hover and pressed primary | 8.2:1 |
| `--color-primary-active` | `#064B2C` | Pressed state, dark headers | 9.6:1 |
| `--color-primary-soft` | `#E6F4EC` | Selected rows, subtle brand surfaces | Decorative |
| `--color-primary-border` | `#B7DCC8` | Selected card borders | Decorative |
| `--color-navy` | `#172B4D` | Secondary headings, dark panels | 14.1:1 |
| `--color-accent` | `#F4B544` | Attention fills, hold-timer emphasis, highlights | 1.8:1 — **never text on white** |
| `--color-accent-strong` | `#E09B1F` | Accent hover, icon fill on dark | Decorative |
| `--color-accent-ink` | `#8A5A00` | Accent-coloured text on light surfaces | 5.9:1 |
| `--color-accent-soft` | `#FEF6E7` | Warning-adjacent callouts | Decorative |

**Rule:** amber is an attention accent, not a text colour. Amber text on white is prohibited
because it fails contrast. Use `--color-accent-ink` when amber-family text is required.

### 2.2 Neutral palette

| Token | Hex | Use |
|---|---|---|
| `--color-bg` | `#F8FAFC` | Page background |
| `--color-surface` | `#FFFFFF` | Cards, sheets, inputs |
| `--color-surface-alt` | `#F1F5F9` | Table headers, secondary panels |
| `--color-text` | `#172033` | Primary text |
| `--color-text-muted` | `#64748B` | Secondary text, labels, helper copy (4.8:1) |
| `--color-text-subtle` | `#94A3B8` | Disabled text, placeholders (not for essential content) |
| `--color-border` | `#E2E8F0` | Default borders and dividers |
| `--color-border-strong` | `#CBD5E1` | Input borders, emphasis dividers |
| `--color-overlay` | `rgba(23, 32, 51, 0.56)` | Modal and drawer scrim |

### 2.3 Status palette

Each status has a text colour, a soft background, and a border. Text and icon always accompany
colour.

| Status | Text | Background | Border | Use |
|---|---|---|---|---|
| Success | `#05603A` | `#ECFDF3` | `#ABEFC6` | Confirmed, paid, delivered, completed |
| Warning | `#93370D` | `#FFFAEB` | `#FEDF89` | Held, pending, needs attention |
| Danger | `#B42318` | `#FEF3F2` | `#FECDCA` | Failed, cancelled, error |
| Info | `#175CD3` | `#EFF8FF` | `#B2DDFF` | In progress, informational |
| Neutral | `#475569` | `#F1F5F9` | `#E2E8F0` | Draft, expired, not started |

### 2.4 Data-visualisation palette

| Order | Hex | Use |
|---|---|---|
| 1 | `#087443` | Primary series |
| 2 | `#172B4D` | Secondary series |
| 3 | `#F4B544` | Highlight series |
| 4 | `#175CD3` | Comparison series |
| 5 | `#0E9384` | Additional series |
| 6 | `#7A5AF8` | Additional series |
| 7 | `#B42318` | Negative series |
| 8 | `#64748B` | Baseline / other |

Every chart needs labelled axes, a legend, and a table alternative. Colour is never the only
differentiator; use direct labels or patterns.

### 2.5 Colour usage ratio

Approximate visual balance on a passenger page:

- 60% neutral background and surface
- 30% text, borders, and imagery
- 10% brand and status colour

A page with more than one saturated brand block per viewport is over-coloured.

### 2.6 Dark theme

Deferred for v1. The token set is light-first. A future dark theme must define new tokens rather
than inverting hex values.

---

## 3. Typography

### 3.1 Families

| Role | Family | Fallback |
|---|---|---|
| UI and body | **Inter** | `system-ui, -apple-system, "Segoe UI", sans-serif` |
| Bangla | **Noto Sans Bengali** | `"Hind Siliguri", "SolaimanLipi", sans-serif` |
| Codes and references | **JetBrains Mono** (optional) | `ui-monospace, "SFMono-Regular", monospace` |

Inter is loaded with `font-display: swap` and only the weights in use: 400, 500, 600, 700.
Bangla text uses Noto Sans Bengali with a line height 10% larger than the Latin equivalent.

### 3.2 Type scale

| Token | Desktop | Mobile | Line height | Weight | Use |
|---|---|---|---|---|---|
| `display` | 48 px | 38 px | 1.1 | 700 | Home hero headline only |
| `h1` | 36 px | 30 px | 1.15 | 700 | Page title |
| `h2` | 30 px | 26 px | 1.2 | 600 | Section heading |
| `h3` | 24 px | 22 px | 1.25 | 600 | Card group heading |
| `h4` | 20 px | 18 px | 1.3 | 600 | Card title, panel title |
| `body-lg` | 18 px | 17 px | 1.6 | 400 | Intro copy, lead paragraph |
| `body` | 16 px | 16 px | 1.6 | 400 | Default body |
| `body-sm` | 14 px | 14 px | 1.5 | 400 | Helper text, table cells |
| `label` | 14 px | 14 px | 1.4 | 500 | Form labels, buttons |
| `caption` | 12 px | 12 px | 1.4 | 500 | Badges, metadata, footnotes |
| `overline` | 12 px | 12 px | 1.3 | 600 | Section eyebrows, uppercase with `0.06em` tracking |

### 3.3 Rules

| Rule | Detail |
|---|---|
| Maximum line length | 72 characters for body copy; 48 for forms and summaries. |
| Heading hierarchy | One `h1` per page; no skipped levels. |
| Numerals | `font-variant-numeric: tabular-nums` for money, times, seat numbers, and references. |
| Currency | `৳` immediately before the amount, no space: `৳2,500`. |
| Dates | `Sat, 29 Nov 2026` in passenger UI; `29 Nov 2026` in dense tables. |
| Times | 24-hour `07:30` for timetables and tickets, with the timezone stated where ambiguity exists (`07:30 GMT+6`). Relative reminders may use 12-hour (`7:30 AM`). |
| References | Uppercase, monospace, grouped for readability: `RM-7K4Q2P`. |
| Emphasis | Use weight 600 or colour, never underline, for non-link emphasis. |
| All caps | Only for `overline` and short badges; never for sentences. |
| Bangla | Do not fake bold with synthetic weights; load the real Bangla weight. Avoid all-caps for Bangla. |

### 3.4 Numeric alignment

| Data | Alignment |
|---|---|
| Money in tables | Right-aligned |
| Times in timelines | Left-aligned within a fixed-width column |
| Seat numbers | Centred in the seat control, tabular |
| Percentages | Right-aligned, one decimal maximum |
| Counts | Right-aligned in tables, left-aligned in cards |

---

## 4. Spacing, grid, and layout

### 4.1 Spacing scale

Based on 4 px. Only these steps are used; arbitrary values are not allowed.

| Token | Pixels |
|---|---|
| `space-0` | 0 |
| `space-1` | 4 |
| `space-2` | 8 |
| `space-3` | 12 |
| `space-4` | 16 |
| `space-5` | 20 |
| `space-6` | 24 |
| `space-8` | 32 |
| `space-10` | 40 |
| `space-12` | 48 |
| `space-16` | 64 |
| `space-20` | 80 |
| `space-24` | 96 |

### 4.2 Breakpoints

| Name | Width | Grid | Gutter | Page margin |
|---|---|---|---|---|
| Mobile | 360–639 px | 4 columns | 16 px | 16 px |
| Tablet | 640–1023 px | 8 columns | 24 px | 24 px |
| Desktop | 1024–1439 px | 12 columns | 24 px | 32 px |
| Wide | 1440 px+ | 12 columns | 32 px | Auto, max content 1280 px |

The back office may use the full width up to 1600 px; passenger content never exceeds 1280 px.

### 4.3 Layout patterns

| Pattern | Specification |
|---|---|
| Public page | Max 1280 px, 12-column grid, 32 px side margin on desktop. |
| Reading column | Max 720 px for help and legal content. |
| Checkout | Two columns: form `minmax(0, 1fr)` + summary `360 px`; summary sticky at `top: 88 px`. |
| Checkout mobile | Single column; primary action pinned above the bottom bar. |
| Back office | Sidebar 264 px, collapsed 72 px, header 64 px, content padding 24–32 px. |
| Auth | Centred card, max 440 px, page background `--color-bg`, no footer clutter. |
| Dashboard | 12-column grid; stat cards 3-up desktop, 2-up tablet, 1-up mobile. |

### 4.4 Vertical rhythm

| Context | Spacing |
|---|---|
| Section to section (passenger) | 80 px desktop, 56 px mobile |
| Card padding | 24 px desktop, 20 px mobile |
| Card gap | 16 px |
| Form field gap | 20 px |
| Label to input | 8 px |
| Input to helper/error | 6 px |
| Button group gap | 12 px |
| Table row height | 56 px standard, 44 px compact |

---

## 5. Radius, borders, and elevation

### 5.1 Radius

| Token | Value | Use |
|---|---|---|
| `radius-sm` | 4 px | Badges, checkboxes, small chips |
| `radius-md` | 8 px | Inputs, buttons, selects |
| `radius-lg` | 12 px | Cards, panels, modals |
| `radius-xl` | 16 px | Hero search card, feature cards |
| `radius-2xl` | 24 px | Ticket card, large sheets |
| `radius-full` | 9999 px | Pills, avatars, stepper controls |

### 5.2 Borders

| Token | Value | Use |
|---|---|---|
| `border-default` | `1px solid #E2E8F0` | Cards, dividers, table rules |
| `border-strong` | `1px solid #CBD5E1` | Inputs at rest, emphasis |
| `border-brand` | `1px solid #087443` | Selected seat or card |
| `border-error` | `1px solid #B42318` | Invalid input |

### 5.3 Elevation

| Token | Value | Use |
|---|---|---|
| `shadow-xs` | `0 1px 2px rgba(16,24,40,.05)` | Inputs, subtle cards |
| `shadow-sm` | `0 1px 3px rgba(16,24,40,.10), 0 1px 2px rgba(16,24,40,.06)` | Cards |
| `shadow-md` | `0 4px 8px -2px rgba(16,24,40,.10), 0 2px 4px -2px rgba(16,24,40,.06)` | Dropdowns, popovers |
| `shadow-lg` | `0 12px 16px -4px rgba(16,24,40,.08), 0 4px 6px -2px rgba(16,24,40,.03)` | Modals, sticky summary |
| `focus-ring` | `0 0 0 4px rgba(8,116,67,.18)` | Focus-visible on any control |

---

## 6. Iconography

| Property | Rule |
|---|---|
| Set | One consistent outline set (Lucide-compatible geometry). |
| Stroke | 1.75 px at 20 px; 2 px at 24 px. |
| Sizes | 16, 20, 24 px. Dashboard nav 20 px; inline status 16 px. |
| Alignment | Icons align optically with the first line of text, not the box centre. |
| Meaning | Icons never replace a text label for a critical action. |
| Seat states | Each state has a distinct icon or pattern, not just a fill colour. |
| Flags and logos | Not used as icons. |
| Custom icons | Only when no standard icon exists; same stroke and corner radius. |

Common mappings:

| Concept | Icon |
|---|---|
| Search | Magnifier |
| Swap stations | Two opposing arrows |
| Calendar | Calendar |
| Passengers | Users |
| Seat | Armchair |
| Time / duration | Clock |
| Confirmed | Check circle |
| Pending | Clock or spinner (with text) |
| Failed | Alert circle |
| Refund | Rotate-counter-clockwise |
| Download | Download |
| Print | Printer |
| Email | Mail |
| Secure | Lock |
| Support | Life buoy |

---

## 7. Motion

The motion language is **Departure**: arrivals decelerate, exits accelerate, nothing overshoots.
Canonical values live in `frontend/web/lib/motion/tokens.ts` and shared variants in
`frontend/web/lib/motion/variants.ts`; components consume those tokens instead of inventing
per-component values.

| Token | Code token | Duration | Easing | Use |
|---|---|---|---|---|
| `motion-fast` | `duration.instant` | 120 ms | `cubic-bezier(0.3, 0, 0.2, 1)` | Hover, focus, press, small state changes |
| `motion-base` | `duration.base` | 200 ms | `cubic-bezier(0.3, 0, 0.2, 1)` | Accordion, sheet, tab change, alert entrance |
| `motion-page` | `duration.page` | 300 ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Route entrance |
| `motion-slow` | `duration.reveal` | 480 ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Scroll reveal and stagger item |
| `motion-cinematic` | `duration.cinematic` | 1100 ms | `cubic-bezier(0.16, 1, 0.3, 1)` | Hero image and ambient decoration settle |

Springs: `soft` (stiffness 320, damping 30, mass 0.9) for pointer lift; `snappy`
(420 / 34 / 0.7) for small interactive feedback. Stagger: 60 ms per line, 70 ms per item, 90 ms per
card; long result lists may tighten to 50 ms so content becomes readable quickly.

Rules:

- Motion is feedback, not decoration. Entrance, hover, and state transitions are allowed; looping or
  attention-seeking motion outside the hero is not.
- No decorative motion on the booking path. Booking screens may use only functional feedback: seat
  hover, press, and selected state, alert entrance, and selected-seat chips. Motion never delays or
  gates a form, seat selection, hold, payment, or confirmation action.
- Never animate price, fare, or hold-timer digits; they change in place.
- Route changes use an entrance-only transition through App Router `template.tsx`, so the header,
  footer, and dashboard sidebar persist and content is never blocked.
- Respect `prefers-reduced-motion`; remove transforms and keep opacity changes under 150 ms. Use the
  shared `usePrefersReducedMotion` and `useReducedTransition` helpers rather than ad-hoc checks.
- Animate `transform` and `opacity` only; do not animate layout properties.
- Skeleton shimmer is subtle and disabled under reduced motion.
- Success animation is optional and never the only success signal.
- No parallax, autoplay video, or scroll-jacking.

---

## 8. Component library

The implementation uses **shadcn/ui** primitives with Tailwind tokens (`06` §10.4). This section
defines the visual anatomy those primitives must express. Product-specific components are composed
from the same tokens.

### 8.1 Buttons

| Variant | Background | Text | Border | Use |
|---|---|---|---|---|
| Primary | `--color-primary` | White | None | The single main action |
| Secondary | `--color-primary-soft` | `--color-primary-hover` | `--color-primary-border` | Supportive action |
| Outline | White | `--color-text` | `--color-border-strong` | Alternative action |
| Ghost | Transparent | `--color-text` | None | Tertiary action, toolbar |
| Danger | `#B42318` | White | None | Destructive confirmation only |
| Link | Transparent | `--color-primary` | None | Inline navigation |

| Size | Height | Padding X | Font | Icon |
|---|---|---|---|---|
| `sm` | 36 px | 12 px | 14 px / 500 | 16 px |
| `md` | 44 px | 16 px | 14 px / 600 | 18 px |
| `lg` | 52 px | 20 px | 16 px / 600 | 20 px |

States: default, hover, active, focus-visible, disabled (`opacity .5`, no pointer), loading
(spinner replaces the leading icon, label stays, width locked), full-width on mobile checkout.

Rules:

- One primary button per viewport.
- A loading button keeps its label and width; it never becomes an icon-only spinner.
- Destructive actions are never the default focused control.
- Icon-only buttons need an accessible name and a 44×44 px target.

### 8.2 Inputs and form controls

| Component | Height | Radius | Notes |
|---|---|---|---|
| Text input | 44 px | 8 px | 16 px horizontal padding; 1 px border |
| Select | 44 px | 8 px | Chevron 16 px, right 12 px |
| Combobox | 44 px | 8 px | Searchable; selected value replaces placeholder |
| Date picker | 44 px | 8 px | Calendar trigger at the right |
| Textarea | Min 96 px | 8 px | Resize vertical only |
| Checkbox / radio | 20 px | 4 px / full | 44 px touch target including label |
| Switch | 24×44 px | Full | Label always visible |

Anatomy: label (14 px / 500) → control (44 px) → helper or error (13 px). Required fields show a
visible `*` and the word "required" in the accessible name. Placeholders are examples, not labels.

States:

| State | Visual |
|---|---|
| Rest | `--color-border-strong`, white surface |
| Hover | Border `#94A3B8` |
| Focus | Primary border + `focus-ring` |
| Filled | Normal border, text `--color-text` |
| Error | Error border + error icon + message, `aria-invalid` |
| Disabled | `--color-surface-alt`, text subtle, no shadow |
| Read-only | No border, `--color-surface-alt`, copyable |

### 8.3 Navigation components

| Component | Specification |
|---|---|
| Public header | 72 px desktop, 56 px mobile; white surface; 1 px bottom border; max 1280 px content. |
| Brand lockup | Wordmark left, 24 px symbol, 12 px gap. |
| Desktop links | 14 px / 500, 8 px vertical padding, active item has a 2 px primary underline offset 10 px. |
| Account menu | Avatar 32 px + name on desktop; menu 240 px, 8 px radius, `shadow-md`. |
| Mobile header | Back or menu, page title, one action. 56 px. |
| Bottom bar | 64 px + safe area, 4 items, icon 22 px + 11 px label, active primary. |
| Admin sidebar | 264 px, white, group labels 12 px uppercase, items 40 px high, active `primary-soft` with a 3 px left bar. |
| Admin header | 64 px, breadcrumbs left, search and notifications right. |
| Breadcrumbs | 13 px, `ChevronRight` separators, last item `aria-current="page"`. |
| Tabs | Underline style, 44 px high, active 2 px primary underline; never pill tabs for primary navigation. |
| Step indicator | 4 steps, numbered circles 28 px, label hidden on mobile except current step. |

### 8.4 Cards

| Card | Anatomy | Rules |
|---|---|---|
| Service card | Header row (train name + number) → timeline → class/fare row → footer action | Border, 12 px radius, 24 px padding; hover lifts with `shadow-md` only on desktop. |
| Class card | Radio at top-left, class name, fare, availability | Selected: primary border + `primary-soft`; unavailable: muted with reason. |
| Summary card | Title, rows, divider, total, action | Sticky on desktop checkout; total 20 px / 700. |
| Stat card | Label, value, delta, icon | Value 30 px / 700, tabular; delta uses status colour with arrow + text. |
| Ticket card | Header strip, journey block, passenger block, code block, footer | 24 px radius; perforation divider; print variant removes shadow. |
| Empty state card | Icon, title, explanation, one or two actions | Centred; max 480 px; no illustration larger than 96 px. |
| Error card | Icon, title, what happened, what was preserved, action, reference id | Left-aligned in forms; centred on full-page errors. |

### 8.5 Badges and status pills

| Property | Rule |
|---|---|
| Height | 24 px; 20 px in dense tables. |
| Padding | 8 px horizontal. |
| Radius | Full. |
| Font | 12 px / 600, sentence case, no all-caps except short codes. |
| Dot | 6 px leading dot for status; icon optional. |
| Colour | Status palette only; brand colour is not a status. |

Status mapping:

| Domain | Values | Visual |
|---|---|---|
| Booking | Not started, Reserved — awaiting payment, Awaiting confirmation, Confirmed, Payment failed, Reservation expired, Cancelled, Partially cancelled, Refunded, Not completed | Neutral, warning, info, success, danger, neutral, neutral, neutral, success, neutral |
| Payment | Initiated, Redirected, Awaiting confirmation, Verified, Declined, Timed out, Refund in progress, Refunded | Info, info, warning, success, danger, neutral, info, success |
| Refund | Requested, Approved, Processing, Completed, Failed | Warning, info, info, success, danger |
| Delivery | Queued, Sent, Delivered, Bounced, Failed | Neutral, info, success, warning, danger |
| User | Active, Invited, Suspended | Success, info, danger |

The refund model has **five** states (`FR-51`). A four-state "Pending / Processing / Completed /
Failed" display is not permitted because it collapses Requested and Approved, which have different
operator actions.

### 8.6 Seat map

| Property | Desktop | Mobile |
|---|---|---|
| Seat control | 40×40 px | 44×44 px |
| Gap | 8 px | 8 px |
| Aisle | 24 px | 24 px |
| Coach tabs | Horizontal, 44 px high | Horizontally scrollable |
| Legend | Above map, sticky | Above map, collapsible |
| Map container | Max 720 px wide, own scroll | Own scroll, no page overflow |
| Summary | Right column, sticky | Sticky bottom bar |

Seat states:

| State | Fill | Border | Icon / pattern | Label |
|---|---|---|---|---|
| Available | White | `#CBD5E1` | None | "Available" |
| Selected | `--color-primary` | `--color-primary-hover` | Check | "Selected" |
| Held | `#FEF6E7` | `#E09B1F` | Diagonal hatch + clock | "On hold" |
| Booked | `#E2E8F0` | `#CBD5E1` | X | "Booked" |
| Unavailable | `#F1F5F9` | `#E2E8F0` | Slash | "Unavailable" |

Never encode these states by colour alone. The list view is a first-class alternative with the same
data and validation.

### 8.7 Hold timer

| State | Visual | Behaviour |
|---|---|---|
| Running | Neutral pill, clock icon, `Held until 14:32` | Updates each minute, not each second |
| Warning | Amber background, `--color-accent-ink`, `12 minutes left` | Appears at the threshold defined by the UX contract |
| Expired | Danger background, `Reservation expired at 14:32` | Replaces the timer; primary action becomes "Start again" |

The timer has a fixed height and width range so the layout does not shift. It is announced at
start, warning, and expiry only.

### 8.8 Tables

| Property | Standard | Compact |
|---|---|---|
| Row height | 56 px | 44 px |
| Header | 44 px, `surface-alt`, 12 px / 600 uppercase-ish label | Same |
| Cell padding | 16 px | 12 px |
| Font | 14 px body | 13 px body |
| Divider | 1 px `--color-border` | Same |
| Sticky header | Yes | Yes |
| Row hover | `#F8FAFC` | Same |
| Selection | Checkbox column, 44 px | Same |
| Pagination | Server-side, page size 25/50/100 | Same |

Mobile: tables become stacked key-value cards. The header remains as a section title. No horizontal
page scroll.

### 8.9 Feedback components

| Component | Use | Rules |
|---|---|---|
| Inline alert | Form-level or section-level message | Icon + title + body + optional action; never dismiss-only. |
| Toast | Non-critical confirmation only | Bottom-right desktop, bottom-centre mobile, 4 s; never the only signal for money or booking state. |
| Modal / dialog | Focused decision | Max 560 px, title, body, two actions, close button; focus trapped. |
| Alert dialog | Destructive confirmation | Names the object, consequence, and amount; danger action not auto-focused. |
| Sheet | Mobile filters, menus | Full-width, max 90vh, drag handle, close on scrim tap. |
| Skeleton | Loading | Layout-shaped, no shimmer under reduced motion. |
| Progress | Multi-step or upload | Determinate where possible; label the step. |
| Empty state | No data | Explains why and offers one next action. |
| Error state | Failure | What happened, what is preserved, next action, reference id. |
| Success screen | Terminal success | Icon, headline, reference, next actions; survives refresh. |

### 8.10 Charts

| Chart | Use | Rules |
|---|---|---|
| Line | Booking and revenue trends | Max 4 series; direct labels; y-axis starts at zero unless a zoom is explicit. |
| Bar | Status distribution, class occupancy | Sorted by value; value labels on hover and in the table. |
| Donut | Payment or refund split | Max 5 slices; legend with counts; no 3D. |
| Sparkline | Stat-card trend | No axes; paired with the numeric delta. |

All charts include a "View as table" control and a text summary for screen readers.

---

## 9. Data display rules

### 9.1 Money

| Rule | Detail |
|---|---|
| Currency | BDT only in v1; display `৳`. |
| Format | `৳2,500` for whole taka; `৳2,500.50` when paisa are present. |
| Grouping | Comma every three digits. |
| Alignment | Right in tables and summaries. |
| Negatives | `−৳250` with the minus before the symbol; never parentheses. |
| Server authority | The UI never computes or edits a final total; it renders the server value. |
| Breakdown | Base fare, charges, discounts, total; the total is visually dominant. |

### 9.2 Dates and times

| Context | Format |
|---|---|
| Passenger journey | `Sat, 29 Nov 2026` |
| Dense table | `29 Nov 2026` |
| Time | `07:30` (24-hour) |
| Time with zone | `07:30 GMT+6` |
| Relative | `in 12 minutes`, `2 hours ago` (always paired with an absolute time in a tooltip or subtitle) |
| Countdown | `12:34 left` in the timer, plus the absolute expiry |

### 9.3 References

| Reference | Format | Display |
|---|---|---|
| Booking | `RM-7K4Q2P` | Monospace, uppercase, copy button |
| Payment attempt | `pay_01J8X4C2` | Monospace, smaller, copy button |
| Ticket | `TKT-...` (format per DQ-07) | Monospace |
| Refund | `RFD-...` | Monospace |

References are never placed in URLs. They are lookup keys, not authorisation.

### 9.4 Status language

Passenger labels come from `06` §10.3. The back office shows the internal state **and** the
passenger label. Internal names such as `PaymentPending` never appear on a passenger screen.

### 9.5 Seat and journey notation

- `Coach C · Seat 12` with the coach letter and seat number separated.
- Route: `Dhaka → Chattogram`, with the arrow as text, not an icon-only glyph.
- Segment: `Dhaka → Cumilla` when the seat is only available for part of the route.
- Duration: `4h 40m`, no leading zero.
- Platform: `Platform 3` only when the data exists; never invent it.

---

## 10. Accessibility contract

Target: **WCAG 2.1 AA** on every passenger surface; the back office targets the same standard with
documented exceptions for dense tables and an accessible alternative.

| Requirement | Implementation |
|---|---|
| Contrast | 4.5:1 body text, 3:1 large text and UI boundaries. Amber is never text on white. |
| Focus | 2 px visible ring with 3:1 contrast; `:focus-visible` only; never removed without replacement. |
| Keyboard | Every action reachable; seat map supports arrows, space, and Enter; modals trap focus and restore it. |
| Targets | 44×44 px minimum for touch; 24×24 px minimum for pointer-only desktop controls. |
| Labels | Programmatic label for every input; placeholder never the label. |
| Errors | `aria-invalid`, `aria-describedby`, inline message, and a focusable summary. |
| Status | Polite live region for success and availability updates; assertive for blocking errors. |
| Time limits | Warn before expiry; announce at start, warning, and expiry; no silent loss. |
| Motion | Honour `prefers-reduced-motion`; no essential information in animation. |
| Zoom | Usable at 200%; no loss of content or function. |
| Reflow | No horizontal page scroll at 320 px on passenger pages. |
| Language | `lang` set per page and per inline language switch; Bangla line height adjusted. |
| Charts | Table alternative and text summary for every chart. |
| Seat map | List view is a first-class alternative, not a fallback. |

Verification: automated axe checks on key pages, keyboard pass per journey, screen-reader pass on
search, seat selection, payment status, ticket, and cancellation, plus contrast audit of every
token pair.

---

## 11. Content and localisation

### 11.1 Voice

| Trait | Example |
|---|---|
| Plain | "Your seat is held until 14:32." |
| Specific | "Seat C1 was just taken. Choose another seat." |
| Calm | "We could not confirm your payment. We are checking again." |
| Honest | "Availability is checked when you reserve." |
| Non-blaming | "That reference does not look right." |

Avoid: "Oops", "Something went wrong" alone, internal jargon, exclamation marks, and promises the
system cannot keep ("guaranteed seat").

### 11.2 Localisation

| Item | Rule |
|---|---|
| Primary language | English. |
| Secondary | Bangla, enabled by `CP-16`. |
| Currency | BDT, `৳`. |
| Phone | `+880` country code; national format `01XXXXXXXXX`. |
| Names | Accept Bangla and Latin script; do not transliterate silently. |
| Numerals | Latin digits for prices, times, and references; Bangla numerals only if the locale explicitly enables them. Never localise reference codes. |
| Dates | Locale-aware, but the year is always four digits. |
| Layout | Bangla text is 10–15% longer; buttons and tabs must wrap or grow, never truncate meaning. |
| Fonts | Noto Sans Bengali for Bangla; do not rely on synthetic bold. |

### 11.3 Sample data

All sample names, trains, prices, and references are illustrative. They must be labelled as sample
data in design files and must not be presented as live railway information.

---

## 12. Design tokens

The following CSS custom properties are the canonical hand-off. Tailwind maps to these names; do not
introduce parallel token names.

```css
:root {
  /* Brand */
  --color-primary: #087443;
  --color-primary-hover: #075B36;
  --color-primary-active: #064B2C;
  --color-primary-soft: #E6F4EC;
  --color-primary-border: #B7DCC8;
  --color-navy: #172B4D;
  --color-accent: #F4B544;
  --color-accent-strong: #E09B1F;
  --color-accent-ink: #8A5A00;
  --color-accent-soft: #FEF6E7;

  /* Neutrals */
  --color-bg: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-surface-alt: #F1F5F9;
  --color-text: #172033;
  --color-text-muted: #64748B;
  --color-text-subtle: #94A3B8;
  --color-border: #E2E8F0;
  --color-border-strong: #CBD5E1;
  --color-overlay: rgba(23, 32, 51, 0.56);

  /* Status */
  --color-success: #05603A;
  --color-success-bg: #ECFDF3;
  --color-success-border: #ABEFC6;
  --color-warning: #93370D;
  --color-warning-bg: #FFFAEB;
  --color-warning-border: #FEDF89;
  --color-danger: #B42318;
  --color-danger-bg: #FEF3F2;
  --color-danger-border: #FECDCA;
  --color-info: #175CD3;
  --color-info-bg: #EFF8FF;
  --color-info-border: #B2DDFF;
  --color-neutral: #475569;
  --color-neutral-bg: #F1F5F9;
  --color-neutral-border: #E2E8F0;

  /* Typography */
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-bangla: "Noto Sans Bengali", "Hind Siliguri", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", monospace;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;

  /* Elevation */
  --shadow-xs: 0 1px 2px rgba(16, 24, 40, 0.05);
  --shadow-sm: 0 1px 3px rgba(16, 24, 40, 0.10), 0 1px 2px rgba(16, 24, 40, 0.06);
  --shadow-md: 0 4px 8px -2px rgba(16, 24, 40, 0.10), 0 2px 4px -2px rgba(16, 24, 40, 0.06);
  --shadow-lg: 0 12px 16px -4px rgba(16, 24, 40, 0.08), 0 4px 6px -2px rgba(16, 24, 40, 0.03);
  --focus-ring: 0 0 0 4px rgba(8, 116, 67, 0.18);

  /* Motion */
  --motion-fast: 120ms;
  --motion-base: 200ms;
  --motion-slow: 320ms;

  /* Layout */
  --container-max: 1280px;
  --checkout-summary-width: 360px;
  --sidebar-width: 264px;
  --sidebar-collapsed: 72px;
  --header-height: 72px;
}
```

---

## 13. Governance and consistency rules

1. **No off-token values.** Every colour, space, radius, shadow, and font size maps to a token.
2. **One primary action per viewport.** Additional actions use secondary, outline, or ghost.
3. **No colour-only meaning.** Status, seat state, and charts always include text or pattern.
4. **No new component without a spec.** A new component is added here and in the prompt pack before
   it is used on a screen.
5. **No invented policy.** Hold duration, refund deduction, passenger limits, and retention appear
   only as `CP-*` placeholders.
6. **No role expansion.** Admin, Passenger, and Operator only. Inspector screens remain blocked on
   `RQ-01`.
7. **No live-data claims.** Promotional and sample content says it is illustrative.
8. **No dark theme until approved.**
9. **No animation of money, fares, or timers.**
10. **Accessibility is a release gate**, not a polish task.

### 13.1 Design review checklist

- [ ] Every colour, spacing, radius, and type value uses a token.
- [ ] Contrast checked for text, borders, focus, and badges.
- [ ] Primary action is unique and obvious.
- [ ] All eight UI states are designed or explicitly marked not applicable.
- [ ] Mobile, tablet, and desktop layouts are specified.
- [ ] Money, date, time, reference, and status formats follow §9.
- [ ] Seat states use more than colour.
- [ ] No policy value is hard-coded.
- [ ] No internal state name appears on a passenger screen.
- [ ] No secret, key, or credential appears in the UI.
- [ ] Sample data is labelled illustrative.

---

## 14. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-12-02 | Initial visual design system: brand, colour, type, spacing, components, data display, accessibility, tokens | Senior Product Designer / Design Systems Architect |
| 0.2 | 2026-12-07 | §7 motion aligned with the shipped "Departure" system: code tokens, page and cinematic durations, springs, stagger intervals, entrance-only route transitions, and the functional-feedback exception on the booking path | Frontend |
