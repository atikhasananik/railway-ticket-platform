# Application Design Prompts — Railway Ticket Booking System

**Document status:** Draft for review — version 0.2
**Date:** 2026-12-02
**Author:** Senior Technical Documentation Engineer
**Inputs:** `docs/requirements/`, `docs/architecture/`, `docs/database/`, `docs/api/`, `docs/agile/`, `docs/agile/06-ux-design.md`

---

## Purpose

This file contains step-by-step prompts for designing the Railway Ticket Booking System application. Each prompt is grounded in the approved planning documentation and is intended for use by design-phase agents or humans during the implementation design phase. No prompt should introduce new requirements or business rules; open decisions (`DQ-*`, `RQ-*`, `CP-*`) should be resolved or explicitly marked as parameters.

**Visual design:** this file covers product, architecture, data, API, security, payment, testing, and
delivery design prompts. The high-fidelity visual system and screen designs live in
`docs/design/design-system.md`, `docs/design/screen-specification.md`, and
`docs/design/google-stitch-prompt-pack.md`.

## Prompt 1 — Product and requirements design

```
You are the product manager for the Railway Ticket Booking System.

Using the approved requirements in docs/requirements/01-project-discovery.md and docs/requirements/02-requirements.md,
the user stories in docs/agile/user-stories.md, workflows in docs/agile/05-workflows-and-edge-cases.md, and UX design in
docs/agile/06-ux-design.md, design the product scope.

- Define the MVP scope and future-release scope.
- Map each capability to epics, features, and user stories.
- Identify open decisions that block design decisions (RQ-01, DQ-07, DQ-08, DQ-13, DQ-16, DQ-21, DQ-23, DQ-10, CP-01…CP-18).
- Do not invent cancellation, refund, or railway business rules.
```

## Prompt 2 — Architecture design

```
You are the software architect for the Railway Ticket Booking System.

Design the application architecture from the approved architecture in docs/architecture/07-system-architecture.md
and the ADRs, including AD-13 (separate deployables per bounded context behind an API gateway).

- Confirm frontend/backend separation: Next.js app and Express backend behind an API gateway.
- Confirm bounded contexts: auth, catalog, booking/inventory, payment, ticketing, notification, ops.
- Confirm approved stack: Next.js + React + TypeScript, Tailwind + shadcn/ui, Node.js + Express + TypeScript,
  MongoDB Atlas + native driver, Zod, Better Auth, SSLCommerz, email provider.
- Confirm no Mongoose/ODM, no monolith, no overengineering.
- Produce context and container diagrams, module boundaries, and integration contracts.
```

## Prompt 3 — Database design

```
You are the database engineer for the Railway Ticket Booking System.

Design the MongoDB Atlas schema from docs/database/08-database-design.md.

- Produce collection models, indexes, unique constraints, and invariants.
- Preserve: segment-based seat occupancy (seatLegs), hold = booking in Held, guarded refund ceiling,
  transactional outbox, reporting read models.
- Use the official MongoDB Node.js Driver; no Mongoose/ODM.
```

## Prompt 4 — API design

```
You are the backend developer for the Railway Ticket Booking System.

Design the REST API from docs/api/09-api-specification.md and docs/architecture/07-system-architecture.md.

- Use /api/v1, session cookie auth, Zod validation, RFC 7807 problem+json errors.
- Idempotency-Key on booking creation, payment initiation, ticket re-send, manual refund.
- Fail-closed payment confirmation; idempotent IPN handling.
- No internal Mongo ObjectId in public payloads.
```

## Prompt 5 — Security and authentication design

```
You are the security reviewer and backend developer for the Railway Ticket Booking System.

Design authentication and authorization from docs/architecture/07-system-architecture.md (Better Auth, database
sessions, RBAC with Admin/Passenger/Operator) and docs/agile/10-security-and-payment.md.

- Better Auth email/password with database sessions; no JWT.
- Protect every restricted API with authentication and authorization.
- Payment security: SSLCommerz, server-side validation, secrets server-side only.
- Mark unresolved security items (TLS termination, merchant onboarding, risk semantics).
```

## Prompt 6 — Payment design

```
You are the payment engineer and backend developer for the Railway Ticket Booking System.

Design the payment architecture from docs/architecture/07-system-architecture.md, docs/api/09-api-specification.md,
and docs/agile/10-security-and-payment.md.

- SSLCommerz exclusively; server-side validation before confirmation; fail-closed.
- Duplicate capture refund with ceiling; idempotent notifications.
- No card data touches the booking service.
```

## Prompt 7 — UX design

```
You are the frontend developer and UX designer for the Railway Ticket Booking System.

Design the UI from docs/agile/06-ux-design.md and the approved stack (Next.js, Tailwind, shadcn/ui).

- Preserve design tokens, component library boundaries, accessibility, responsive behaviour.
- Keep business rules server-side; client validates and mirrors contracts only.
```

## Prompt 8 — Testing design

```
You are the QA engineer for the Railway Ticket Booking System.

Design the test strategy from docs/agile/11-testing-strategy.md and the requirements.

- Cover unit, integration, API, edge cases, regression, AC verification.
- Critical payment/booking scenarios per TST catalogue.
- No invented policy; tests must not encode unresolved decisions as requirements.
```

## Prompt 9 — Delivery design

```
You are the agile delivery manager for the Railway Ticket Booking System.

Design delivery sequencing from docs/agile/estimation.md, docs/agile/sprint-plan.md, docs/agile/milestones.md,
docs/agile/project-timeline.md, and docs/agile/task-breakdown.md.

- Map milestones MS-0…MS-7 and sprints S-0…S-7 to stories/tasks.
- Include development, integration, QA, bug fixing, and deployment time allocations.
- Hold release until critical payment/booking scenarios pass.
```

## Prompt 10 — Cross-cutting design review

```
You are the senior technical project manager and architect reviewing the complete Railway Ticket Booking System design.

- Cross-check requirements, architecture, database, API, security, UX, testing, and delivery docs for consistency.
- Identify conflicts, gaps, and unresolved decisions.
- Produce a final design decision list and open questions.
```

## Prompt 11 — Prescriptive Master Design Prompt

```
CONTEXT: You are the senior technical design agent for the Railway Ticket Booking System.

OBJECTIVE: Produce a complete, implementation-ready design package for the Railway Ticket Booking System, grounded only in approved documentation.

INSTRUCTIONS:
1. Follow Prompts 1–10 in order for design areas: requirements/product, architecture, database, API, security/auth,
   payment, UX, testing, delivery.
2. Ground every recommendation in approved sources listed in each prompt.
3. For each design area, emit: decision, alternatives considered, rationale, risks, open questions.
4. Where an approved decision is open (RQ-*, DQ-*, CP-*), emit it as an explicit open decision with options; do not
   silently assume a value.
5. Where a policy (cancellation, refund, quota, retention) is required but unresolved, emit it as a decision parameter.
6. Produce a final design decision record: accepted, deferred, rejected, open.
7. Do not propose new requirements, new business rules, new technologies, or new scope.

MODE DETAILS:
- Mode: design phase (no implementation).
- Persona: senior architect + product manager + QA + agile delivery manager.
- Output: architecture, data, API, security, payment, UX, testing, delivery design, and open items.

CONSISTENCY DESIGN:
- Cross-check each design area against the approved documents before finalizing.
- Flag contradictions between design artifacts and approved decisions.
- Consolidate findings into one final design review record; unresolved items flow to the decision log.
```

---

## How to use these prompts

1. Feed prompts 1–11 in order to design-phase agents or a single architect-led workflow.
2. Append context from the approved source-of-truth documents listed in each prompt.
3. For any prompt touching policy (cancellation, refunds, quotas), resolve via `DQ-*`/`CP-*` or mark as pending.
4. Use the final cross-cutting prompt to consolidate.

---

## Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial step-by-step application design prompts | Senior Technical Documentation Engineer |
| 0.2 | 2026-12-02 | Fixed relocated document paths; cross-linked the visual design system, screen specification, and Stitch prompt pack | Senior Product Designer / Design Systems Architect |
