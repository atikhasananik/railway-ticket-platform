# Design — Railway Ticket Booking System

This folder holds the visual and interaction design package for the Railway Ticket Booking System.
It is documentation only; no application code lives here.

## Documents

| Document | Purpose | Status |
|---|---|---|
| `design-system.md` | Visual foundations: brand, colour, typography, spacing, elevation, components, data display, accessibility, tokens | Draft v0.1 |
| `screen-specification.md` | High-fidelity screen-by-screen layouts for passenger, Admin, Operator, and conditional inspection surfaces, including states and responsive behaviour | Draft v0.1 |
| `google-stitch-prompt-pack.md` | Prescriptive Google Stitch prompts, mode details, consistency locks, repair prompts, and review checklist | Draft v0.1 |
| `stitch-prompts-detailed.md` | Expanded, copy-paste Stitch prompts for every screen after the completed home page | Draft v0.1 |
| `application-design-prompts.md` | Product, architecture, database, API, security, payment, testing, and delivery design prompts | Draft v0.2 |

## Design order

1. Read `design-system.md` for tokens and component anatomy.
2. Read `screen-specification.md` for the screen you are designing.
3. Use `google-stitch-prompt-pack.md` to generate the screen.
4. Review against the consistency checklist before freezing the screen.
5. Resolve or flag open decisions; never invent policy values.

## Authority

- Behaviour and routes: `docs/agile/06-ux-design.md`.
- Visual system: `design-system.md`.
- Business policy: `CP-01…CP-18` and `DQ-*` in the approved planning documents.
- Approved stack: `docs/architecture/07-system-architecture.md`.

## Boundaries

- Exactly three roles: Passenger, Admin, Operator.
- Inspection screens remain blocked on `RQ-01`.
- No invented refund percentages, cancellation windows, hold durations, or passenger limits.
- No live schedule or availability claims in promotional content.
- No card data in the product UI; SSLCommerz handles payment.
