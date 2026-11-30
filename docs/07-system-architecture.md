# 07 — System Architecture

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.1
**Date:** 2026-11-29
**Prepared by:** Senior Full-Stack Software Architect
**Inputs:** `01-project-discovery.md` rev 1.2, `02-requirements.md` v0.3, `03-user-stories.md` v0.1

---

## 0. Document control

### 0.1 Approved stack

| Layer | Technology |
|---|---|
| Web application | Next.js + TypeScript |
| API | Node.js + Express.js + TypeScript |
| Database | MongoDB Atlas (replica set) |
| Data access | Official MongoDB Node.js driver — no ODM |
| Authentication | Email and password |
| Transactional email | Email provider (vendor not yet selected — DQ-21) |
| Payments | SSLCommerz |
| Validation | Zod |

This decision closes D3. The monolith-versus-services part of D4 was closed by **AD-01** and is
now **superseded by AD-13** (2026-11-30): the backend runs as separate services per bounded context
instead of a modular monolith. Hosting and cloud provider remain open.

**Data access.** The official MongoDB Node.js driver is used directly, wrapped by repository
adapters — one adapter per aggregate. There is no ODM: no Mongoose, no schema classes, no
lifecycle hooks, no hidden queries. Document shape is enforced in two places only: Zod at the
API boundary, and MongoDB collection validators at the database. Transactions are written
explicitly, so the exact read and write set of a booking confirmation is visible in one place.

### 0.2 Scope of this document

It defines structure, boundaries, responsibilities, and integration shape. It does **not**
define business policy. Hold duration, refund rules, quotas, and fares remain open decisions
(DQ-06, DQ-08, DQ-10) and are referenced, never assumed. Domain mechanics are specified in
`04-business-rules.md`.

### 0.3 Non-goals

Explicitly rejected as overengineering for this product and team size:

| Not doing | Why |
|---|---|
| Microservices | **Superseded by AD-13** (2026-11-30): one deployable per bounded context is now the accepted backend shape; what remains rejected is uncontrolled sprawl, distributed-monolith coupling, and broker-based choreography while the outbox suffices. |
| Message broker (Kafka, RabbitMQ) | The only asynchronous boundaries are payment and email; a database-backed outbox covers both. |
| Event sourcing / CQRS | Audit is a requirement; full event sourcing is not. An append-only audit collection satisfies it. |
| Redis | Sessions, rate limits, and job leases fit in MongoDB at this scale. Add only on measured need. |
| ODM (Mongoose) | Hides queries, hooks, and transaction boundaries. The driver plus repository adapters is explicit and testable. |
| GraphQL | REST with typed contracts is sufficient and simpler to cache and secure. |
| Kubernetes | Two Node processes and a managed database do not justify an orchestrator. |
| Multi-region active-active | No stated requirement; adds consistency risk to inventory. |

### 0.4 Architectural drivers

| Driver | Consequence |
|---|---|
| A seat must never be sold twice (NFR-06) | Inventory writes are transactional and guarded by unique constraints. |
| A ticket exists only after verified payment (FR-30, FR-40) | Payment confirmation is a state machine driven by server-to-server validation, never by a browser return. |
| Gateway and email are external and asynchronous | Outbox pattern, idempotency keys, reconciliation job. |
| Small operating team | One frontend deployable and one deployable per bounded context; scheduled work runs as lease-taking jobs inside the owning service. |
| Bursty demand | Stateless web tier, horizontal scaling, no in-memory state that matters. |
| Financial traceability | Append-only audit and refund ledger, immutable payment records. |
| Passenger PII | Minimisation, redaction in logs, strict authorisation at the service layer. |

---

## 1. Principles

1. **Service boundaries are real.** The backend is split into separate services, one per bounded
   context, each with its own Express deployable, HTTP surface, and data ownership. Modules are
   used inside a service only as layered organisation, never to simulate network boundaries.
2. **Server is authoritative.** Prices, availability, eligibility, and payment state are
   computed server-side. The browser is a renderer, never a source of truth.
3. **Every external trigger is replay-safe.** Gateway notifications, email webhooks, and
   user retries can arrive more than once.
4. **Fail closed on money.** If payment cannot be verified, no ticket is issued and the
   booking is not confirmed (NFR-20).
5. **Audit by default.** Every state transition that affects money, inventory, or access is
   recorded with actor, time, and before/after values.
6. **Boundaries before patterns.** Add a pattern only when a named requirement demands it.
7. **Contracts between services are explicit.** The shared contracts package is also the
   inter-service contract; it is versioned and additive like public APIs (§6.2).

---

## 2. System context

```mermaid
flowchart LR
    P["Passenger / Admin / Operator<br/>(browser)"] --> WEB["Next.js Web App"]
    WEB -->|"HTTPS /api/v1"| GW["API Gateway / Reverse Proxy"]
    GW -->|"/api/v1/auth"| AUTH["Auth Service"]
    GW -->|"/api/v1/catalog"| CAT["Catalog Service"]
    GW -->|"/api/v1/bookings"| BKG["Booking and Inventory Service"]
    GW -->|"/api/v1/payments"| PAY["Payment Service"]
    GW -->|"/api/v1/ticketing"| TCK["Ticketing Service"]
    GW -->|"/api/v1/notification"| NOTIF["Notification Service"]
    GW -->|"/api/v1/ops"| OPS["Ops Service"]
    AUTH --> DB[("MongoDB Atlas<br/>replica set")]
    CAT --> DB
    BKG --> DB
    PAY --> DB
    TCK --> DB
    NOTIF --> DB
    OPS --> DB
    BKG -->|"create checkout, validate, refund"| SSL["SSLCommerz"]
    SSL -.->|"IPN / webhook"| BKG
    BKG -->|"send transactional email"| NOTIF
    NOTIF --> MAIL["Email provider"]
    MAIL -.->|"bounce / complaint webhook"| NOTIF
    OPS -->|"lease-based scheduled jobs"| DB
```

### 2.1 Containers

| Container | Responsibility | State |
|---|---|---|
| Next.js web app | Rendering, routing, forms, session-cookie carriage, client-side validation mirror | No durable state |
| API gateway / reverse proxy | TLS termination and routing of `/api/v1/<context>` to the owning service | Stateless |
| Auth service | Identity, credentials, sessions, verification and reset tokens | Stateless (sessions in Mongo) |
| Catalog service | Stations, routes, services, stop times, coaches, seats, fare versions | Stateless |
| Booking and Inventory service | Bookings, seat-leg occupancy, holds, ticket-issuance trigger | Stateless |
| Payment service | Payment attempts, gateway mapping, refunds | Stateless |
| Ticketing service | Tickets, verification codes | Stateless |
| Notification service | Outbox, templates, delivery events, suppression | Leased jobs in Mongo |
| Ops service | Admin console, reporting, reconciliation views, append-only audit | Read models plus append-only audit |
| MongoDB Atlas | Source of truth for each service's bounded context | Durable, managed |
| SSLCommerz | Payment capture, instrument handling, settlement | External |
| Email provider | Delivery and delivery events | External |

---

## 3. Frontend and backend responsibilities

### 3.1 Division of responsibility

| Concern | Next.js | Express |
|---|---|---|
| Page rendering, routing, layout | Yes | No |
| Form state and UX validation | Yes (Zod, mirroring the contract) | Authoritative validation |
| Business rules (fare, eligibility, availability) | No | Yes |
| Authentication decisions | Displays state; never decides | Yes |
| Session cookie | Receives and forwards; does not mint | Mints, rotates, revokes |
| Payment gateway secrets | Never | Yes |
| Database access | Never | Yes |
| Email dispatch | Never | Yes |
| Authorisation enforcement | Hides UI affordances | Enforces every request |
| Audit | No | Yes |

### 3.2 Next.js responsibilities

- Server-side rendering for public, cacheable content: journey search results, service
  details, static pages.
- Client-side rendering for the booking funnel, where state is per-session and must not be
  cached.
- Route groups: public, authenticated passenger, admin/operator console.
- **No direct database or gateway access.** The web tier holds no credentials beyond its own
  session cookie and the internal API base URL.
- Server Components fetch from the API over the internal network; the browser calls the same
  API through the same-origin proxy (§6.1).
- Client-side Zod schemas are imported from the shared contract package so the browser and
  server cannot disagree on shape. Client validation is a convenience; the API re-validates.

### 3.3 Express responsibilities

- Owns every domain rule and every write.
- Owns authentication, session issuance, and role checks.
- Owns all integrations and their retries.
- Exposes a versioned JSON API per context and nothing else. No server-rendered HTML, no
  templates. Inter-service calls use the same versioned surface.

### 3.4 Why two deployables rather than Next.js API routes only

| Factor | Separate Express | Next.js API routes only |
|---|---|---|
| Clear domain boundary | Strong | Blurred with rendering concerns |
| Background worker | Natural home | Awkward inside a request-oriented runtime |
| Testing the domain without a UI | Straightforward | Coupled to Next runtime |
| Independent scaling | Yes | No |
| Operational cost | Two processes | One process |

**Trade-off accepted:** a separate Express deployable and a proxy hop, in exchange for a testable
domain core and a worker that is not tied to the web runtime. Under **AD-13** the comparison is made
per bounded context, not once for the whole platform.

---

## 4. Application layers and module boundaries

### 4.1 Layers

```mermaid
flowchart TB
    subgraph WEB["Next.js"]
        UI["Pages / Components"]
        BFF["Server-side fetch<br/>(no business logic)"]
        UI --> BFF
    end

    subgraph API["Express service"]
        R["Interface layer<br/>routes, controllers, Zod schemas"]
        A["Application layer<br/>use cases, transactions, authorisation"]
        D["Domain layer<br/>entities, rules, state machines"]
        I["Infrastructure layer<br/>repositories, gateway, mailer, clock"]
        R --> A
        A --> D
        A --> I
        I --> D
    end

    BFF -->|"HTTPS"| R
    I --> DB[("MongoDB")]
    I --> GW["SSLCommerz"]
    I --> MAIL["Email provider"]
```

| Layer | May depend on | Must not contain |
|---|---|---|
| Interface | Application, shared contracts | Business rules, direct collection access |
| Application | Domain, infrastructure interfaces | HTTP concepts, driver queries |
| Domain | Nothing (pure TypeScript) | I/O, framework types, database types |
| Infrastructure | Domain, MongoDB driver, external SDKs | Business decisions |

**Rule:** a controller never touches a MongoDB collection. A repository never decides policy.
The domain never imports Express, the MongoDB driver, or an SDK.

### 4.2 Modules

| Module | Owns | Exposes to other modules |
|---|---|---|
| `auth` | Users, credentials, sessions, verification and reset tokens | `authenticate`, `requireRole`, user lookup |
| `catalog` | Stations, routes, services, stop times, coaches, seats, fare versions | Service and fare queries |
| `inventory` | Seat-leg occupancy, availability, holds | `claim`, `release`, `availability` |
| `booking` | Bookings, passengers, state machine | `create`, `cancel`, `confirm` |
| `payment` | Payment attempts, gateway mapping, refunds | `initiate`, `verify`, `refund` |
| `ticketing` | Tickets, verification codes | `issue`, `verify`, `reissue` |
| `notification` | Outbox, templates, delivery events, suppression | `enqueue` |
| `admin` | Catalogue and fare administration, parameters | Admin use cases |
| `reporting` | Sales, occupancy, reconciliation reports | Read-only projections |
| `audit` | Append-only audit entries | `record` |

**Service mapping (AD-13).** Each module maps to one deployable service behind the gateway:
`auth` → Auth Service, `catalog` → Catalog Service, `inventory` + `booking` → Booking and
Inventory Service, `payment` → Payment Service, `ticketing` → Ticketing Service, `notification` →
Notification Service, `admin` + `reporting` + `audit` → Ops Service. Cross-module calls become
synchronous service-to-service calls over the internal network, still through the called module's
application service (§4.3).

### 4.3 Boundary rules

1. Cross-module calls go through the other module's **application service**, never its
   repository or models.
2. Shared types live in a contracts package; each module exports only what its public service
   needs.
3. A module may read another module's data through a query service, never by joining
   collections directly.
4. `booking` orchestrates `inventory`, `payment`, and `ticketing`; those modules never call
   back into `booking`. This keeps the state machine in one place.
5. `audit` is a sink. Nothing depends on it; everything may write to it.

### 4.4 Shared contracts

A single package holds Zod schemas and inferred types for every request and response. It is
consumed by both the web app and the API. One definition, two consumers, no drift.

---

## 5. Authentication architecture

### 5.1 Model

Email and password only, implemented by **Better Auth** (email/password strategy, database
sessions). Three roles: Passenger, Operator, Admin (FR-79).

Better Auth supplies the credential hashing, single-use verification tokens, sign-in flow, and
session creation. The product retains its own session semantics — opaque server-side session
cookies with database-backed sessions, immediate revocation, and true sign-out — which is the
**database-session strategy** of Better Auth. The session document shape is the `sessions`
collection described in `08-database-design.md` §3.2.

### 5.2 Flows

The product-level behaviour below is implemented by Better Auth strategies; the session
mechanics are ours (see §5.3).

| Flow | Behaviour |
|---|---|
| Registration | Validate email format and password policy; store a slow hash; create the user in an unverified state; send a verification message; do not sign in until verified if policy requires it. |
| Email verification | Single-use, hashed token with an expiry; verifying marks the address confirmed. |
| Sign-in | Verify hash; on success create a server-side session and set an opaque cookie. On failure return a generic message and apply throttling. |
| Session | Opaque random identifier in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie. The session document holds user id, role, created time, last seen, absolute expiry. |
| Sign-out | Delete the session server-side; clear the cookie. |
| Password reset | Single-use hashed token by email; resetting revokes all other sessions. |
| Role change / revocation | Update the user's role; invalidate sessions so the new role takes effect immediately (FR-78). |

### 5.3 Why server-side sessions, not JWT

| Factor | Session cookie | JWT |
|---|---|---|
| Immediate revocation | Native | Requires a denylist anyway |
| Role change takes effect now | Yes | No, until expiry |
| Client cannot read or tamper | Yes (`HttpOnly`) | Payload readable |
| Horizontal scaling | Shared session store (Mongo) | Stateless |
| Extra infrastructure | One collection | None |
| Logout semantics | True logout | Client-side discard only |

**Decision:** opaque session cookies stored in MongoDB, provided by **Better Auth's database
session strategy**. At this scale the extra collection is cheap, and immediate revocation
matters because Admin can change roles and remove access (FR-76, FR-78).

### 5.4 Authorisation

- Authentication middleware resolves the Better Auth session and attaches an actor.
- Authorisation is enforced **per use case**, not per route only, so a new route cannot bypass
  it.
- Role checks are explicit: `Passenger`, `Operator`, `Admin`. A fourth role is rejected at the
  data layer (FR-79).
- Object-level checks: a Passenger may only read bookings where they are the purchaser or the
  booking is a guest booking retrieved with the correct contact detail (FR-75).
- UI hiding is cosmetic. The API is the enforcement point (NFR-09).

### 5.5 Browser-facing protections

| Threat | Control |
|---|---|
| CSRF | `SameSite=Lax` cookie plus an `Origin` check on state-changing requests; a CSRF token for defence in depth. |
| Session fixation | New session identifier on sign-in. |
| Brute force | Per-IP and per-account throttling with backoff; generic error text. |
| Credential stuffing | Throttling, breached-password check at registration if available, alerting on spikes. |
| XSS | Framework escaping, strict Content-Security-Policy, no `dangerouslySetInnerHTML` for user data. |
| Clickjacking | `frame-ancestors 'none'`. |
| Enumeration | Identical responses for known and unknown addresses on sign-in and reset. |

---

## 6. API communication

### 6.1 Topology and origin

Single public origin. A reverse proxy routes `/` to Next.js and `/api/v1/<context>` to the owning service.

```mermaid
flowchart LR
    B["Browser"] -->|"https://app.example"| RP["Reverse proxy / TLS"]
    RP -->|"/"| N["Next.js"]
    RP -->|"/api/v1/auth"| S1["Auth Service"]
    RP -->|"/api/v1/catalog"| S2["Catalog Service"]
    RP -->|"/api/v1/bookings"| S3["Booking and Inventory Service"]
    RP -->|"/api/v1/payments"| S4["Payment Service"]
    RP -->|"/api/v1/ticketing"| S5["Ticketing Service"]
    RP -->|"/api/v1/notification"| S6["Notification Service"]
    RP -->|"/api/v1/ops"| S7["Ops Service"]
    N -->|"internal http"| S3
```

**Why same origin:** no CORS preflight, no third-party-cookie problems, one CSP, and the
session cookie is first-party. Cost: the proxy is a single routing point, mitigated by running
it alongside the app and keeping it stateless.

### 6.2 Conventions

| Aspect | Convention |
|---|---|
| Style | REST over JSON, resource-oriented |
| Base path | `/api/v1` |
| Versioning | Path version; additive changes within a version; breaking changes require a new version |
| Validation | Zod at the boundary; unknown fields rejected |
| IDs | Opaque, non-sequential public identifiers; internal Mongo ids never exposed |
| Time | ISO 8601 UTC in transport; travel date carried separately (NFR-21) |
| Money | Integer minor units plus currency code; never floats |
| Pagination | Cursor-based for lists; explicit total only where needed |
| Idempotency | `Idempotency-Key` required on booking creation, payment initiation, refund, and re-send |
| Errors | RFC 7807 `application/problem+json` (§11) |
| Rate limits | Per actor and per IP; `429` with `Retry-After` |

### 6.3 Principal endpoints

| Method | Path | Actor | Purpose |
|---|---|---|---|
| GET | `/services` | Public | Search by origin, destination, date |
| GET | `/services/{id}` | Public | Journey detail, stops, fares |
| GET | `/services/{id}/availability` | Public | Per-class availability |
| POST | `/bookings` | Passenger | Create booking and claim hold |
| GET | `/bookings/{ref}` | Passenger/Operator/Admin | Booking detail |
| POST | `/bookings/{ref}/payments` | Passenger | Initiate payment |
| GET | `/bookings/{ref}/payments/{id}` | Passenger | Payment status |
| POST | `/bookings/{ref}/cancel` | Passenger | Cancel and refund |
| GET | `/tickets/{code}` | Passenger/Operator | Retrieve ticket |
| POST | `/tickets/{code}/resend` | Passenger/Operator | Re-send |
| POST | `/webhooks/sslcommerz/ipn` | Gateway | Payment notification |
| POST | `/webhooks/email/events` | Provider | Bounce and complaint events |
| GET | `/admin/bookings` | Operator/Admin | Search all bookings |
| POST | `/admin/refunds` | Admin | Manual refund |
| PUT | `/admin/parameters/{key}` | Admin | Change a policy parameter |
| GET | `/admin/reconciliation` | Operator/Admin | Settlement matching |
| GET | `/health/live`, `/health/ready` | Infrastructure | Liveness and readiness |

### 6.4 Booking request sequence

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant W as Next.js
    participant A as Booking and Inventory Service
    participant DB as MongoDB

    P->>W: Select service, class, passengers
    W->>A: POST /bookings (Idempotency-Key)
    A->>A: Validate (Zod), authorise, compute fare server-side
    A->>DB: Transaction: claim seat-legs, create booking
    alt Inventory available
        DB-->>A: Committed, hold created
        A-->>W: 201 booking + hold expiry
        W-->>P: Payment page
    else Conflict
        DB-->>A: Duplicate key / no availability
        A-->>W: 409 unavailable
        W-->>P: Choose another seat or service
    end
```

---

## 7. Database communication

### 7.1 Rules of engagement

| Rule | Rationale |
|---|---|
| Official MongoDB driver only in the infrastructure layer | Keeps the domain testable and framework-free |
| No business logic in collection validators | Validators enforce shape, not policy |
| Multi-document transactions for inventory and money | Atomic claim, atomic confirm, atomic refund |
| Unique indexes as the final guarantee | Application checks can race; the database cannot |
| No unbounded arrays in hot documents | Seat-leg occupancy is one document per seat per segment |
| Every query has a supporting index | Availability and booking lookup are latency-sensitive |
| Reads for reports use projections, never full documents | Keeps reporting off the hot path |

### 7.2 Transactions

MongoDB multi-document transactions require a replica set. Atlas supplies it in every cluster
tier; a standalone `mongod` is acceptable only for throwaway unit tests, never for staging or
production. Each transaction is opened with an explicit read concern and write concern, and
its retry on transient errors is bounded.

Transactions are used for exactly four operations:

1. Claiming seat legs and creating the booking hold.
2. Confirming a booking: payment verified, seats sold, tickets issued, outbox written.
3. Releasing a hold: seats freed, booking expired.
4. Recording a refund and updating the refund ledger.

Everything else is a single-document update with an atomic operator.

### 7.3 Indexing strategy

| Collection | Index | Purpose |
|---|---|---|
| `seatLegs` | `{ serviceId, seatId, segmentIndex }` unique | Prevents double sale; the core invariant |
| `seatLegs` | `{ serviceId, segmentIndex, status }` | Availability queries |
| `seatLegs` | `{ expiresAt }` TTL + sweeper | Hold cleanup |
| `bookings` | `{ reference }` unique | Lookup |
| `bookings` | `{ purchaserId, createdAt }` | Passenger history |
| `bookings` | `{ state, holdExpiresAt }` | Expiry sweep |
| `payments` | `{ gatewayTxnId }` unique | Idempotent notifications |
| `payments` | `{ bookingId }` | Payment history |
| `payments` | `{ state, createdAt }` | Reconciliation |
| `sessions` | `{ expiresAt }` TTL | Session cleanup |
| `outbox` | `{ status, nextAttemptAt }` | Worker polling |
| `auditLogs` | `{ entityType, entityId, createdAt }` | Investigation |
| `fares` | `{ serviceId, classCode, version }` unique | Fare resolution |

### 7.4 Consistency model

- **Inventory:** strongly consistent at the seat-leg level. The unique index is the source of
  truth; availability reads are advisory and may be stale by seconds.
- **Booking and payment:** eventually consistent across the external boundary. The booking
  state machine is the reconciliation point.
- **Reports:** derived and may lag; never used to make a sale decision.

### 7.5 Migrations and seeding

Schema changes ship with a forward migration script and a documented rollback. Collection
validators are versioned alongside the migration, so a document cannot be written in a shape
the current code does not expect. Reference data (stations, routes, classes) is seeded
idempotently. No migration may rewrite historical bookings or audit entries.

### 7.6 Atlas operating model

Atlas is the managed home of the database; the team does not operate replica-set members.

| Concern | Decision |
|---|---|
| Topology | One Atlas cluster per environment, each a replica set. Free/shared tiers are for development only; staging and production use a dedicated tier sized to CP-10. |
| Network | IP access list per environment. Production uses a private endpoint where the hosting platform supports it; public access is restricted to the application egress addresses. TLS is mandatory. |
| Database users | One least-privilege user per service and environment, scoped to the application database. Reporting uses a separate read-only user. No shared admin credential in application configuration. |
| Connection | SRV connection string held in platform secrets. Pool size is bounded per instance and set from measured concurrency, not left at a default. `retryWrites` stays enabled. The application name is set so Atlas profiling attributes traffic correctly. |
| Backups | Continuous cloud backup with point-in-time recovery, retained to satisfy CP-13 and CP-14. |
| Monitoring | Atlas alerts on connections, CPU, disk, and slow queries feed the same alert channel as application metrics (§11.5). The profiler is off by default and enabled only during investigation. |
| Index changes | Built outside peak traffic and verified with an execution plan. No index build runs in a request path. |
| Maintenance | Atlas maintenance windows are aligned with the availability target in CP-11. |
| Failover | A replica-set election is transparent to the driver. The application retries transient errors once and surfaces a clear failure rather than a silent success. |

---

## 8. Payment integration architecture

### 8.1 Components

| Component | Responsibility |
|---|---|
| `PaymentService` | Creates attempts, owns the state machine, applies policy |
| `GatewayClient` | Thin adapter over SSLCommerz; no business logic; typed responses |
| `WebhookController` | Receives IPN, authenticates the source, delegates |
| `Reconciler` | Finds stale pending payments and resolves them by querying the gateway |
| `RefundService` | Executes or records refunds per DQ-13 |

### 8.2 Flow

```mermaid
sequenceDiagram
    autonumber
    participant P as Passenger
    participant W as Next.js
    participant A as Payment Service
    participant G as SSLCommerz
    participant DB as MongoDB

    P->>W: Pay
    W->>A: POST /bookings/{ref}/payments
    A->>DB: Create attempt (pending, unique txn ref)
    A->>G: Create checkout session
    G-->>A: Checkout URL
    A-->>W: Redirect
    W-->>P: Gateway page
    P->>G: Authenticate, select instrument, pay
    G-->>P: Redirect to return URL
    P->>W: Return
    W->>A: Poll payment status
    A->>G: Server-to-server validation
    G-->>A: VALID / FAILED / PENDING
    alt VALID and amount matches
        A->>DB: Transaction: confirm booking, sell seats, issue tickets, enqueue email
        A-->>W: Confirmed
    else Not valid
        A-->>W: Pending or failed
    end
    G->>A: IPN (may be first, duplicate, or late)
    A->>G: Validate again
    A->>DB: Idempotent transition
```

### 8.3 Rules

1. The amount and currency are set by the server and re-checked against the gateway response
   (FR-36).
2. The browser return is a hint, never proof (FR-29).
3. Every notification is keyed by the gateway transaction reference and processed
   idempotently (FR-31).
4. A verified success outranks a later failure notice (FR-32).
5. A second capture for the same booking never yields a second ticket (FR-35).
6. A late success after hold expiry follows the DQ-15 rule, recorded explicitly (FR-34).
7. Reconciliation runs on a schedule and on demand; it is the safety net for lost callbacks
   (FR-38).

### 8.4 Security

- No card data enters this system; the hosted checkout keeps the merchant out of cardholder
  scope (NFR-10).
- IPN requests are authenticated per SSLCommerz guidance (source validation and, where
  available, signature) before any state change.
- Gateway credentials live in environment secrets, never in the repository or the web tier.
- All gateway calls have timeouts and bounded retries; a retry never duplicates a capture
  because the transaction reference is fixed per attempt.

### 8.5 Failure matrix

| Failure | Booking | Seats | Money | Recovery |
|---|---|---|---|---|
| User abandons | Failed after CP-02 | Released | None taken | Retry |
| Declined | Failed | Released | None | Retry |
| Callback lost | Pending | Held until CP-01 | Possibly taken | Reconciler verifies and confirms |
| Validation timeout | Pending | Held | Unknown | Retry validation, then reconcile |
| Duplicate capture | Confirmed once | Sold once | Surplus | Refund under DQ-13 |
| Success after expiry | Expired | Resold | Taken | Apply DQ-15 |
| Gateway outage | Not created | Not held | None | Fail closed, retry |

---

## 9. Email integration architecture

### 9.1 Pattern: transactional outbox

Booking confirmation must not depend on the email provider (FR-56). The API writes an outbox
record in the same transaction that confirms the booking; a worker delivers it.

```mermaid
flowchart LR
    A["Confirm booking<br/>(transaction)"] --> O[("outbox<br/>pending")]
    O --> W["Worker<br/>poll + lease"]
    W --> P["Email provider"]
    P -->|"accepted"| O2[("outbox<br/>sent")]
    P -->|"bounce / complaint"| S[("suppression list")]
    W -->|"retry with backoff"| O
    W -->|"exhausted"| D[("dead letter<br/>visible to Operator")]
```

### 9.2 Rules

| Rule | Requirement |
|---|---|
| Delivery is at-least-once; duplicates are possible and acceptable | FR-57 |
| Each notification has a dedupe key (`bookingId` + event type + recipient) | Prevents duplicate sends on retry |
| Retries use exponential backoff and a bounded count (CP-15) | FR-57 |
| Hard bounces and complaints suppress the address | FR-58 |
| Templates are versioned and localised (CP-16) | FR-59 |
| No identity document number or instrument detail in any message | FR-60 |
| Provider is behind an adapter; selection is DQ-21 | Vendor independence |

### 9.3 Provider abstraction

A single `Mailer` port with one method to send a rendered message and one to parse delivery
events. The concrete adapter is chosen at configuration time. Swapping providers must not
touch domain code.

---

## 10. Error handling strategy

### 10.1 Taxonomy

| Class | HTTP | Example | User sees |
|---|---|---|---|
| Validation | 400 | Zod failure, malformed body | Field-level messages |
| Authentication | 401 | Missing or expired session | Sign-in prompt |
| Authorisation | 403 | Passenger reading another booking | Generic denial |
| Not found | 404 | Unknown booking reference | Neutral message |
| Conflict | 409 | Seat already taken, duplicate idempotency key with different payload | Actionable alternative |
| Domain rule | 422 | Cancellation not permitted by policy | Rule and reason |
| Rate limited | 429 | Too many attempts | Retry-after |
| Dependency | 502/503 | Gateway or email unavailable | "Try again" and fail-closed |
| Internal | 500 | Unhandled defect | Correlation id only |

### 10.2 Problem response

Every error returns `application/problem+json` with: `type`, `title`, `status`, `detail`,
`instance`, `code` (stable machine code), `correlationId`, and optionally `errors[]` for field
violations. No stack traces, no database messages, no PII.

### 10.3 Rules

1. One global error middleware maps typed errors; controllers do not format errors.
2. Unknown errors are logged with full context and returned as a generic 500 with a
   correlation id.
3. Domain rule violations are explicit types, not string matching.
4. Payment and inventory paths never swallow an error into a success. If the outcome is
   unknown, the state remains Pending and reconciliation owns it.
5. Zod failures are mapped to field errors, never echoed raw.
6. Errors in the worker mark the job for retry and, after exhaustion, surface to the Operator
   role.

---

## 11. Logging and monitoring

### 11.1 Three separate streams

| Stream | Purpose | Retention | Mutability |
|---|---|---|---|
| Application logs | Diagnosis | Short (days) | Rotating |
| Audit log | Accountability, disputes | Long (CP-13/14) | Append-only, application cannot edit |
| Metrics and traces | Health and performance | Short | Aggregated |

### 11.2 Application logging

- Structured JSON, one event per line.
- Every request carries a correlation id, propagated to gateway calls and worker jobs.
- Redaction list: passwords, tokens, full email addresses, phone numbers, identity document
  numbers, gateway payload secrets. Log record identifiers, not people (NFR-23).
- Log levels: error for failed money or inventory operations; warn for retries and policy
  rejections; info for state transitions; debug off in production.

### 11.3 Audit

Every transition of booking, payment, refund, fare, role, and configuration writes an audit
entry: actor, action, entity, before, after, timestamp, correlation id, source. Written in the
same transaction as the change where possible, so an audited change cannot exist without its
record.

### 11.4 Metrics

| Area | Metrics |
|---|---|
| Traffic | Request rate, error rate, latency by route |
| Booking funnel | Search → hold → payment → confirmed conversion |
| Inventory | Hold success, conflict rate, expired holds, seats reclaimed |
| Payments | Initiation, verification success/failure, pending age, duplicate captures |
| Email | Queued, sent, bounced, complained, dead-lettered |
| Reconciliation | Matched, unmatched, settlement delta |
| Database | Operation latency, transaction retries, connection pool saturation |

### 11.5 Alerts

| Condition | Severity |
|---|---|
| Payment verification failure rate above baseline | Critical |
| Reconciliation mismatch or settlement delta | Critical |
| Confirmed booking without ticket | Critical |
| Hold expiry without release | High |
| Email dead-letter growth | High |
| Gateway or provider error spike | High |
| Availability below CP-11 | High |
| Auth failure spike (possible attack) | Medium |

### 11.6 Health checks

- `/health/live`: process is running.
- `/health/ready`: database reachable, required configuration present, worker lease held or
  not required.

---

## 12. Deployment architecture

```mermaid
flowchart TB
    U["Users"] --> CDN["CDN / TLS termination"]
    CDN --> RP["Reverse proxy"]
    RP -->|"/"| N1["Next.js instance"]
    RP -->|"/api"| A1["Express instance 1"]
    RP -->|"/api"| A2["Express instance 2"]
    A1 --> RS[("MongoDB Atlas<br/>replica set")]
    A2 --> RS
    A1 -.->|"worker lease"| RS
    A1 --> GW["SSLCommerz"]
    A2 --> GW
    A1 --> MAIL["Email provider"]
    A2 --> MAIL
```

### 12.1 Environments

| Environment | Purpose | Payment | Email |
|---|---|---|---|
| Local | Development | Sandbox or stubbed | Captured locally |
| Staging | Pre-release verification | SSLCommerz sandbox (DQ-12) | Test domain |
| Production | Live | Live merchant account | Verified domain |

Staging must never point at production credentials. Production must never use the sandbox.

### 12.2 Process model

- One Next.js process or a managed Next host.
- One Express deployable per bounded context (Auth, Catalog, Booking and Inventory, Payment,
  Ticketing, Notification, Ops), each scaled independently behind the proxy.
- Scheduled work (hold expiry, reconciliation, outbox sweep) runs as **lease-taking jobs** inside
  the owning service; only one instance executes at a time, and on lease loss another instance
  takes over.
- No sticky sessions required: sessions live in MongoDB.

Per **AD-13**, the backend is not a monolithic Express application: the modular monolith (AD-01)
was superseded on 2026-11-30 by separate services per bounded context, each with its own deployable
and HTTP surface.

### 12.3 Configuration and secrets

- All configuration from environment variables, validated at startup with Zod; the process
  refuses to start if a required value is missing.
- Secrets (database URI, gateway credentials, email API key, session signing material) are
  injected by the platform, never committed.
- Policy parameters (CP-01…CP-18) live in the database, not in environment variables, so they
  can be effective-dated and audited (FR-70).

### 12.4 Build and release

1. Type-check and lint both packages.
2. Run unit tests for the domain.
3. Run integration tests against a disposable replica set — a local container, or a dedicated
   Atlas test cluster when Atlas-specific behaviour is under test.
4. Build both applications.
5. Deploy to staging; run the end-to-end booking path against the sandbox.
6. Promote the same artefacts to production.
7. Apply forward migrations before starting new instances.

### 12.5 Zero-downtime and rollback

- Rolling replacement of Express instances; readiness gates traffic.
- Schema changes are backward compatible for one release (expand, migrate, contract).
- Rollback is redeploy of the previous artefacts; migrations have a documented reverse or a
  forward fix.

### 12.6 Backup and recovery

- Atlas continuous cloud backup with point-in-time recovery, retained to CP-13 and CP-14.
- A restore exercise before launch and at least monthly thereafter (NFR-25).
- Recovery objectives are CP-12 and are not assumed here.

### 12.7 Scaling

| Dimension | Approach |
|---|---|
| Web traffic | Add Express instances; sessions are shared |
| Search load | Cache public service and fare data at the edge; never cache availability as authoritative |
| Write contention | Seat-leg documents spread writes across seats; hot services are the limit |
| Worker load | Lease ensures single execution; increase polling only after measurement |
| Database | Index review first; Atlas tier upgrade before sharding |

Sharding is explicitly out of scope until measured need; it complicates transactions.

---

## 13. Security architecture summary

| Area | Control |
|---|---|
| Transport | TLS everywhere; HSTS |
| Passwords | Slow salted hash (Argon2id or bcrypt); never logged |
| Sessions | Opaque, `HttpOnly`, `Secure`, `SameSite=Lax`, rotating, revocable |
| Authorisation | Per use case, server-side, object-level checks |
| Input | Zod at every boundary; unknown fields rejected |
| Output | Escaped by the framework; strict CSP |
| Payment | Hosted checkout; no card data; server-side amount; IPN authenticated |
| PII | Minimisation, encryption at rest, redaction in logs, retention limits |
| Database | Atlas IP access list, least-privilege database users, TLS, encryption at rest, no public admin access |
| Secrets | Platform-injected; rotation procedure documented |
| Dependencies | Lockfiles, automated vulnerability scanning |
| Audit | Append-only, tamper-evident by access control |

---

## 14. Architectural decisions and trade-offs

| ID | Decision | Alternative rejected | Why | Cost accepted |
|---|---|---|---|---|
| AD-01 | Modular monolith (superseded by **AD-13**, 2026-11-30) | Microservices | One team, one database, no independent scaling need | Modules must be policed by code review, not the network |
| AD-02 | Separate Express API | Next.js API routes only | Testable domain, natural worker home, independent scaling | Two deployables and a proxy hop |
| AD-03 | Opaque session cookies via **Better Auth** database-session strategy | JWT | Immediate revocation and true logout | Session store and a database read per request |
| AD-04 | MongoDB Atlas with seat-leg documents | Relational row locking | Unique index gives a hard guarantee; managed replica set | Joins, validation, and migrations are manual |
| AD-05 | Transactional outbox | Direct send / message broker | Exactly the durability needed, no new infrastructure | Slight delivery delay |
| AD-06 | Same-origin proxy | Separate API subdomain with CORS | No CORS, first-party cookies, one CSP | Proxy is a routing dependency |
| AD-07 | Server-to-server validation on every confirm | Trust the redirect | Prevents forged or stale success | Extra gateway call per booking |
| AD-08 | In-process worker with Mongo lease | Dedicated worker service | Avoids a third deployable | Job throughput tied to web instances |
| AD-09 | Integer minor units for money | Floating point | Eliminates rounding drift | Conversion at the edges |
| AD-10 | No cache for availability | Cache for speed | A stale "available" causes failed checkouts | Higher read load, mitigated by indexes |
| AD-11 | Official MongoDB driver, no ODM | Mongoose | Explicit queries, visible transaction boundaries, no hidden hooks or middleware | More boilerplate; two validation layers (Zod and collection validators) to keep aligned |
| AD-12 | Atlas as managed database | Self-hosted replica set | Backups, failover, and monitoring are provided; small team | Vendor dependency, tier cost, less control of maintenance windows |
| AD-13 | Separate services: one deployable per bounded context | Modular monolith | Backend split on 2026-11-30; product owner decision — no monolithic backend, service boundaries become real deployable boundaries | Cross-context calls, data ownership, and orchestration complexity cost; the booking service retains orchestration of inventory, payment, and ticketing |

---

## 15. Open items affecting architecture

| Ref | Item | Architectural impact |
|---|---|---|
| DQ-02 | Authoritative inventory source | Whether `inventory` is the source of truth or an adapter to an external system |
| DQ-03 | Segment-based selling | Whether seat legs are the unit or the whole route is |
| DQ-06 | Prepaid only vs reservation | Hold semantics and payment timing |
| DQ-07 | Ticket format and validation | Ticket artefact, QR signing, inspector access |
| DQ-10 | Assigned seats and quotas | Whether `inventory` tracks seats, counters, or both |
| DQ-13 | Refund execution mode | Automated refund path vs manual recording |
| DQ-15 | Late payment rule | Whether confirmation can follow an expired hold |
| DQ-21 | Email provider | Which adapter is implemented |
| RQ-01 | Ticket Inspector role | Whether a fourth role or a permission grant is added |
| CP-01, CP-02 | Hold and payment timeouts | Worker cadence and expiry behaviour |

---

## 16. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial architecture for the approved stack: modular monolith, Next.js + Express, MongoDB, session auth, SSLCommerz, outbox email, deployment model, 10 recorded decisions | Architecture |
| 0.2 | 2026-11-29 | Data access changed to the official MongoDB Node.js driver with repository adapters — no ODM/Mongoose. MongoDB Atlas adopted as the managed database: replica set, network access, least-privilege users, PITR backups, monitoring, maintenance. Added §7.6 and AD-11/AD-12; updated diagrams, security, deployment, and backups | Architecture |
| 0.3 | 2026-11-30 | Backend architecture revised: modular monolith (AD-01) superseded by separate services per bounded context (AD-13). Context diagram, containers, module-to-service mapping, API gateway topology, deployment model, principles, and decisions updated. Better Auth decision (AD-03) unchanged | Architecture |
