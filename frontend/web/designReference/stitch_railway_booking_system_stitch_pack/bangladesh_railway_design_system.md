---
name: "Bangladesh Railway — Design System"
description: "Timeless, editorial-grade light-mode design system for the Bangladesh Railway ticket booking platform."
---

## Overview

The Bangladesh Railway ticket booking design system pairs classic editorial restraint with fintech-grade precision. Built exclusively for light mode on warm alabaster surfaces, it prioritizes calm scannability, WCAG 2.1 AA accessibility, generous whitespace, and honest system states across passenger booking, checkout, account management, and back-office operations.

- **Personality:** Timeless, trustworthy, calm, and established.
- **Target Audience:** Railway passengers across Bangladesh (desktop, tablet, and mobile web), railway operators, and platform administrators.
- **Design Style:** Subtle luxury and utilitarian clarity with crisp 1px warm-stone borders, generous editorial whitespace, an 8-point spatial grid, and restrained elevation. Dark mode, glassmorphism, decorative gradients, 3D effects, and neon accents are strictly excluded.

## Colors

Deep heritage railway green (`#065F46`) anchors primary actions, active navigation, and selected states, paired with midnight railway navy (`#0F1F33`) for editorial headers, footers, and structural contrast, and burnished brass (`#C6922C`) strictly as a non-text accent. Surfaces remain pure white (`#FFFFFF`) over a warm alabaster canvas (`#FAF9F6`) with crisp stone borders (`#E5E2DC`).

- **Primary Actions & Active States:** Use `primary` (`#065F46`) with `on-primary` (`#FFFFFF`), darkening to `primary-dark` (`#044735`) on hover. Reserve filled primary buttons for at most one primary action per viewport.
- **Brass Accent Rule:** Burnished brass (`#C6922C`) is an accent only (e.g., hold indicators or highlights) and must never be used as text on white.
- **Status Pairing:** Always pair status surface and foreground colors (`success-surface` + `on-success-surface`, `warning-surface` + `on-warning-surface`, `danger-surface` + `on-danger-surface`, `info-surface` + `on-info-surface`) with an explicit text label and an icon.

```yaml
colors:
  primary: "#065F46"
  on-primary: "#FFFFFF"
  primary-dark: "#044735"
  on-primary-dark: "#FFFFFF"
  navy: "#0F1F33"
  on-navy: "#FFFFFF"
  amber: "#C6922C"
  on-amber: "#141C24"
  background: "#FAF9F6"
  on-background: "#141C24"
  surface: "#FFFFFF"
  on-surface: "#141C24"
  surface-subtle: "#F2F0EB"
  on-surface-subtle: "#141C24"
  muted: "#525E6B"
  border: "#E5E2DC"
  success: "#05603A"
  on-success: "#FFFFFF"
  success-surface: "#ECFDF3"
  on-success-surface: "#05603A"
  warning-surface: "#FEF9E7"
  on-warning-surface: "#854D0E"
  danger: "#B42318"
  on-danger: "#FFFFFF"
  danger-surface: "#FEF3F2"
  on-danger-surface: "#B42318"
  info: "#175CD3"
  on-info: "#FFFFFF"
  info-surface: "#EFF8FF"
  on-info-surface: "#175CD3"
  scrim: "#0B1624"
  on-scrim: "#FFFFFF"
```

## Typography

**Newsreader** brings timeless editorial authority to display and page headlines, paired with **Plus Jakarta Sans** for crisp, modern UI legibility across titles, body copy, and controls, **Noto Sans Bengali** for Bangla station names and localized labels, and **JetBrains Mono** for booking references (`RM-7K4Q2P`), ticket codes (`RM7K-4Q2P-9X3F`), and payment IDs.

- **Tabular Numerals:** Apply `tabular-nums` to all prices (`৳2,500`), 24-hour times (`07:30 → 12:10`), seat numbers, and table figures.
- **Icons:** Use `Material Symbols Outlined` (`20px`–`24px`, uniform stroke) for all UI icons. Never use emojis as icons.

```yaml
typography:
  display-lg:
    fontFamily: "Newsreader"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 56px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Newsreader"
    fontSize: 34px
    fontWeight: 500
    lineHeight: 42px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Newsreader"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 44px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Newsreader"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Newsreader"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.15px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  bengali-md:
    fontFamily: "Noto Sans Bengali"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a centered **Fixed-Max-Width Grid** (`1280px` max content width) with `24px`–`32px` gutters and generous whitespace. Mobile layouts (`390px`) stack cleanly in reading order with `16px` page margins and zero horizontal overflow. All spacing follows a strict **8-point grid** (`4px` half-step for micro-adjustments).

- **Controls:** Buttons and form inputs are `44px` tall (`min-h-[44px]`) to guarantee comfortable 44px touch targets.
- **Cards:** Standard cards use `24px` padding (`p-6`) on desktop and `16px`–`24px` on mobile.
- **Tables:** Data tables use `56px` row heights, aligned columns, and tabular numerals.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  gutter-2xl: 32px
  section: 56px
  section-lg: 72px
```

## Elevation & Depth

Hierarchy is established through **crisp 1px `#E5E2DC` borders** and clean contrast between `#FAF9F6` alabaster page backgrounds and `#FFFFFF` cards. Elevated overlays (such as the overlapping hero search card or sticky summary panels) use subtle, soft ambient shadows (`shadow-sm` / `shadow-md`) without heavy drop shadows or frosted-glass blurs.

## Shapes

Restrained corner radii reinforce a calm, structured feel: `8px` for buttons and inputs, `12px`–`16px` for cards and panels, and `24px` for the digital ticket card.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, immediate, and understated. Interactive states (button hover, input focus rings, tab switches) respond within `150ms`. Nothing loops, bounces, or animates purely for decoration, and `prefers-reduced-motion` is always respected.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Plain, calm, and honest English. Name the object and the consequence clearly.
- **Capitalisation:** Sentence case for headings, buttons, labels, and navigation items.
- **Currency & Time:** Always format Bangladeshi Taka as `৳2,500` with comma grouping, and times in 24-hour format (`07:30 → 12:10`).
- **Truthfulness Rules:** Never say "confirmed" before server-side payment verification. Never invent refund percentages, cancellation windows, or hold durations—display them as illustrative samples or configurable policy placeholders. Label illustrative route/schedule data clearly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
