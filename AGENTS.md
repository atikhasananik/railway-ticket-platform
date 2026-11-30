# AGENTS.md

## Repository shape

- Documentation-only planning repo for a Railway Ticket Booking System. There is no application
  code, `package.json`, lockfile, CI, lint config, or test suite yet. Do not run or invent
  `npm`/`pnpm`/`test` commands, and never claim tests pass.
- All work lives in `docs/`. `docs/product-backlog.json` is the only non-Markdown artifact.
- Documents are drafts under change control, not a frozen spec. Do not add requirements or change
  scope without explicit approval (`docs/roadmap.md` §2).

## Source of truth

- `docs/01`–`12` are the numbered design baseline, in order: discovery, requirements, user
  stories, business rules, workflows, UX, architecture, database, API, security/payments,
  testing, implementation roadmap.
- `docs/03-user-stories.md` is the original combined stories + use-cases document.
  `docs/user-stories.md` and `docs/use-cases.md` are detailed parallel expansions. They reuse the
  same `US-*` / `UC-*` IDs; keep them consistent rather than renumbering.
- `docs/product-backlog.md` is derived from the baseline. `docs/product-backlog.json` is its
  machine-readable mirror. Change both together and keep the registry counts exact: 1 project,
  3 epics, 13 features, 54 stories, 16 tasks, 9 subtasks.
- Delivery documents are derived, not new sources: `12-implementation-roadmap.md` is the
  architecture review + M1–M7 roadmap; `roadmap.md` is the execution sequence (MS-0…MS-7);
  `milestones.md`, `sprint-plan.md`, `project-timeline.md`, and
  `estimation-and-dependencies.md` derive from those.
- Edit the owning design document first, then propagate to derived documents. `roadmap.md` §1
  lists the intended source-of-truth order.

## Architecture decisions that are easy to get wrong

- Approved stack (`07-system-architecture.md` §0.1): Next.js + TypeScript; Node.js + Express +
  TypeScript; MongoDB Atlas with the official Node.js driver (no Mongoose/ODM); Zod; Better Auth
  email/password with database sessions (no JWT); SSLCommerz; database-backed outbox for email.
- **AD-13 (2026-11-30) supersedes AD-01**: the backend is one deployable per bounded context
  behind an API gateway (`auth`, `catalog`, booking/inventory, payment, ticketing, notification,
  ops), not a modular monolith. `07` §0.1/§1/§2.1/§4.2/§12 and the AD table are authoritative.
- Parts of the set have not caught up. `08` and `09` were written against `07` v0.2 and still use
  single-API wording; `07` retains residual "two deployables"/"two Node processes" text. Do not
  copy those phrases or reintroduce the monolith when editing.
- Also rejected by design: broker-based choreography (Kafka/RabbitMQ), event sourcing/CQRS,
  Redis, GraphQL, Kubernetes, multi-region active-active, and Mongoose. The AD-13 split is
  bounded-context services only, not uncontrolled microservice sprawl.
- Sessions are opaque database sessions, not JWTs. Data access is the official driver through
  repository adapters; do not introduce an ODM.

## Domain invariants to preserve

- Never invent policy values. Open decisions are `DQ-01…DQ-30` and `RQ-01…RQ-10`; configurable
  values are `CP-01…CP-18`. Reference them and keep work Blocked/Conditional — do not fill in
  hold TTL, refund percentages, guest booking, retention, or similar.
- Exactly three role holders: Admin, Passenger, Operator (`D11`, `FR-79`). Ticket Inspector is
  not a fourth role; all inspector behaviour is blocked on `RQ-01`.
- Money is integer minor units plus a currency code (BDT), never a float. The server computes
  fares and totals; client-supplied money is not trusted.
- Availability is server-authoritative. The unique index is the concurrency guarantee;
  read-then-write checks are only an optimisation. Seats are occupied per journey segment
  (`seatLegs`), not per whole seat. A hold is a booking in `Held`; there is no separate holds
  collection.
- A ticket exists only after server-validated payment. Fail closed: never confirm from a browser
  redirect, and make duplicate/replayed IPN handling idempotent.
- API conventions (`09` §0.4–0.6): `/api/v1`, session cookie (no bearer tokens), Zod at the
  boundary, RFC 7807 `application/problem+json`, `Idempotency-Key` on booking creation, payment
  initiation, ticket re-send, and manual refund, cursor pagination, and no internal Mongo
  `ObjectId` in public payloads.

## Editing conventions

- IDs are stable and sequential. Continue existing ranges rather than inventing new schemes.
  `AC-nn` are SRS criteria in `02`; `AC-P/A/T-nn.n` are per-story criteria in `03`/`user-stories`.
  `TS-nn` are concurrency scenarios in `04`; `TST-nn` are test cases in `11`.
- Status vocabulary is meaningful: requirements use B/P/X (baselined/parameterised/blocked);
  stories and backlog items use Ready/Conditional/Blocked. Do not mark blocked or unverified work
  Ready/Done.
- `docs/02`–`12` end with a Change control table. Add a row with version, date, change, and
  author when editing one. `01-project-discovery.md` has only a revision header and decision log.
  Header metadata is unreliable (`07` says "version 0.1" while its log ends at 0.3); trust the
  change-control table where it exists.
- Maintain traceability across `FR → AC → US → UC → TST`. A behaviour change usually requires
  updates in multiple documents plus the backlog mirror.
- Known inconsistencies exist; verify before extending them. `09` §17 example payloads expose
  `_id` despite §0.4 banning `ObjectId`; `NFR-34` (in `roadmap.md`/`milestones.md`) and `TS-16`
  (in `12`) have no definition in `02`/`04`.

## Where to look

- Stack, service boundaries, AD decisions: `docs/07-system-architecture.md` §0.1, §4.2, §14.
- API rules and error taxonomy: `docs/09-api-specification.md` §0.4–0.6.
- Database collections, indexes, invariants: `docs/08-database-design.md` §0.4–0.5 and §4–5.
- Test scenario catalogue: `docs/11-testing-strategy.md` (`TST-01…TST-35`).
- UI routes, pages, forms: `docs/06-ux-design.md` §2 and §5.
- Backlog rules and item fields: `docs/product-backlog.md` §0.4 and `product-backlog.json`.
