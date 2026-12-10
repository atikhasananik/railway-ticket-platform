# 08 — Database Design

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.6
**Date:** 2026-12-08
**Prepared by:** Senior Database Architect (MongoDB)
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1, `06-ux-design.md` v0.1, `07-system-architecture.md` v0.2

---

## 0. Document control

### 0.1 Purpose

This document defines the physical data model for the railway booking system on MongoDB
Atlas: collections, document shapes, references, validators, indexes, timestamps, and example
documents.

It is the reference for repository adapters, migrations, and database review. It is not an
application design: there are no models, no schemas in code, and no ODM.

### 0.2 Scope and non-goals

In scope: the persistent data model, the concurrency guarantees it provides, and the
trade-offs behind it.

Not in scope: API contracts, domain service code, infrastructure provisioning, Atlas tier
selection, and business policy. Policy values are referenced as parameters (CP-xx) or open
decisions (DQ-xx, RQ-xx) and are never defaulted here.

**Explicitly rejected:** Mongoose, any ODM, embedded schema classes, lifecycle hooks, and
`populate()`. Data access is the official Node.js driver through repository adapters
(AD-11 in `07-system-architecture.md`).

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or an invariant |
| **C** | Conditional — the field or collection exists only if a decision resolves a certain way |
| **B** | Blocked — the shape cannot be finalised until a decision is answered |

### 0.4 Conventions

| Concern | Convention |
|---|---|
| Primary key | `_id: ObjectId` on every collection. No natural key is used as `_id`. |
| Business keys | Separate unique fields: `reference`, `code`, `tranId`. They are what users and integrations see. |
| Field naming | camelCase, matching the domain language already used in `04-business-rules.md`. |
| Money | Integer minor units (poisha for BDT) in a 32-bit `int`; currency stored beside every amount. No floating point (AD-09). |
| Time | BSON `Date`, always UTC. Display timezone is a property of the service. |
| Service date | A `YYYY-MM-DD` string in the operating timezone. It is a calendar fact, not an instant. |
| Enumerations | Stored verbatim as the domain values already defined, for example `PaymentPending`, `Confirmed`, `Captured`. |
| Optional fields | Absent when never set. `null` appears only where the shape is fixed or the field deliberately records "none", such as `expiresAt` on a sold seat leg or `cancellation` on a confirmed booking. A field that backs a sparse unique index is always omitted, never `null`. |
| Schema version | `schemaVersion: int` on mutable documents, starting at 1. Append-only records carry the version they were written with. |
| Validation | Zod at the API boundary, `$jsonSchema` at the collection, domain invariants in code. The database enforces shape and uniqueness, not policy. |

### 0.5 Design principles

| # | Principle | Consequence |
|---|---|---|
| 1 | **Model the contested unit, not the screen** | One document per seat per segment, not one document per train. |
| 2 | **Embed what is bounded and read together** | Route stops, service stops, passengers, and fare breakdowns are embedded. |
| 3 | **Reference what is unbounded or independently queried** | Payments, tickets, seat legs, audit entries, and events are separate collections. |
| 4 | **Snapshot what money and history depend on** | A booking keeps its service, journey, fare, and passenger facts even if the catalogue changes. |
| 5 | **The unique index is the only concurrency guarantee** | Read-then-write checks are an optimisation; they are never the proof. |
| 6 | **TTL is cleanup, never correctness** | Expired holds are treated as free by queries and taken over explicitly; deletion is eventual. |
| 7 | **Money and audit are append-only** | No deletes, no in-place rewrites of history, no cascading updates. |
| 8 | **Index for the query that runs** | Every index is listed with the access pattern it serves. No speculative indexes. |
| 9 | **Transactions only where inventory or money moves** | Everything else is a single-document atomic update. |
| 10 | **Policy is data, not a column default** | Hold duration, quotas, retention, and refund rules come from parameters. |

### 0.6 Open decisions and parameters affecting the schema

| Ref | Decision | Schema impact |
|---|---|---|
| DQ-03 | Segment-based selling | If rejected, `segmentIndex` is fixed at 1 and the model still works |
| DQ-07 | Ticket format and validation | `tickets.validUntil`, `boardedAt`, and artefact fields |
| DQ-08 | Cancellation and refund policy | `refunds` eligibility snapshot, partial cancellation |
| DQ-10 | Assigned seats or class quotas | `seats` and `seatLegs`, or the quota alternative in §4.6 |
| DQ-13 | Refund execution by API or manually | `refunds.gatewayRefundId` versus `manualReference` |
| DQ-15 | Payment success after hold expiry | `payments.lateSuccess` resolution record |
| DQ-16 | Guest booking | `bookings.purchaserId` nullable |
| DQ-17 | Identity documents | `bookings.passengers[].identity` |
| DQ-22 | Guest lookup by reference plus phone or email | Which `bookings.contact` field is required for lookup |
| DQ-23 | Back-office scope | Catalogue collections and admin write paths |
| DQ-26 | Retention | CP-13 and CP-14 drive archival and redaction |
| RQ-01, RQ-03 | Inspection and boarding | `tickets.boardedAt`, `boardedBy`, inspection indexes |
| CP-01 | Hold time-to-live | `bookings.holdExpiresAt`, `seatLegs.expiresAt` |
| CP-02 | Payment attempt timeout | Reconciliation selection |
| CP-03 | Maximum passengers per booking | Bound on the embedded passenger array |
| CP-06 | Refund amount rule | `refunds.amountMinor` computation, not storage |
| CP-13, CP-14 | Retention periods | Archival jobs and TTL exclusions |
| CP-17 | Ticket validity period | `tickets.validUntil` |

### 0.7 Example identifiers used in this document

The examples are one coherent data set, so references resolve across collections.

| Alias | ObjectId | Entity |
|---|---|---|
| U1 | `66f1a1b2c3d4e5f607180001` | Passenger Rahim Uddin |
| U2 | `66f1a1b2c3d4e5f607180002` | Operator account |
| DAC | `66f1a1b2c3d4e5f607180011` | Station Dhaka |
| BIM | `66f1a1b2c3d4e5f607180012` | Station Biman |
| CTG | `66f1a1b2c3d4e5f607180013` | Station Chattogram |
| CXB | `66f1a1b2c3d4e5f607180014` | Station Cox's Bazar |
| TRN | `66f1a1b2c3d4e5f607180021` | Train 701 |
| RTE | `66f1a1b2c3d4e5f607180031` | Route Dhaka–Cox's Bazar |
| SCH | `66f1a1b2c3d4e5f607180041` | Schedule 701 down |
| SVC | `66f1a1b2c3d4e5f607180051` | Service on 2026-11-29 |
| CCH | `66f1a1b2c3d4e5f607180061` | Coach C |
| SEA | `66f1a1b2c3d4e5f607180071` | Seat C1 |
| BKG | `66f1a1b2c3d4e5f607180081` | Confirmed booking |
| BKG2 | `66f1a1b2c3d4e5f607180082` | Held booking on segment 3 |
| PAY | `66f1a1b2c3d4e5f607180091` | Captured payment |
| TKT | `66f1a1b2c3d4e5f6071800a1` | Issued ticket |
| FAR | `66f1a1b2c3d4e5f6071800b1` | Active fare version |
| REF | `66f1a1b2c3d4e5f6071800c1` | Refund |
| EVT | `66f1a1b2c3d4e5f6071800d1` | Payment event |
| IDK | `66f1a1b2c3d4e5f6071800e1` | Idempotency record |
| OUT | `66f1a1b2c3d4e5f6071800f1` | Outbox record |
| AUD | `66f1a1b2c3d4e5f607180101` | Audit entry |
| PAR | `66f1a1b2c3d4e5f607180111` | Parameter version |
| SES | `66f1a1b2c3d4e5f607180121` | Session |

Examples use mongosh notation (`ObjectId`, `ISODate`), not strict JSON. Hash values are
shortened for readability except where the length itself matters. The documents show the same
booking at different moments: a refund example is a later state and does not rewrite the
earlier payment snapshot.

---

## 1. Collection map

### 1.1 Required entities to collections

| Requested entity | Collection | Why this shape |
|---|---|---|
| Users | `users` | One identity, one role, one credential record |
| Stations | `stations` | Reference data, referenced by routes and services |
| Trains | `trains` | Physical identity and default composition |
| Routes | `routes` | Ordered stops embedded; bounded and read as a unit |
| Schedules | `schedules` + `services` | Recurring rule versus dated, sellable instance |
| Coaches | `coaches` | Per service, because composition varies by run |
| Seats | `seats` | Per coach, with a stable id used by occupancy |
| Bookings | `bookings` | Purchase, passengers, journey, fare snapshot, state |
| Seat reservations | `seatLegs` | One document per occupied seat per segment |
| Payments | `payments` + `paymentEvents` + `refunds` | Attempt, gateway evidence, reversal |
| Tickets | `tickets` | One per passenger, with a hashed verification code |

### 1.2 Supporting collections

| Collection | Purpose | Why it is not embedded |
|---|---|---|
| `sessions` | Authenticated sessions | TTL lifecycle, one document per device |
| `fares` | Versioned prices | Many station pairs and classes, queried independently |
| `idempotencyKeys` | Duplicate-submission protection | TTL, replay of stored responses |
| `outbox` | Reliable email and event dispatch | Worker polling and retry state |
| `auditLogs` | Append-only change history | Unbounded, queried across entities |
| `parameters` | Versioned policy values (CP-xx) | FR-70 requires change history without deployment |

### 1.3 What is deliberately not a collection

| Not modelled | Reason |
|---|---|
| `passengers` | Bounded by CP-03 and always read with the booking; embedded. |
| `holds` or `reservations` | A hold is a booking in `Held` plus its seat legs. A second source of truth would drift. |
| `stopTimes` | Bounded per service and always read with it; embedded in `services.stops`. |
| `routeStops` | Bounded per route and always read with it; embedded in `routes.stops`. |
| `bookingStateHistory` | Unbounded over time; `auditLogs` already records every transition with actor and reason. |
| `availability` cache | AD-10: a stale "available" causes failed checkouts. Availability is derived from `seatLegs`. |
| `counters` | References are random, not sequential, so no counter is needed. |
| `tickets` inside bookings | One ticket has its own lifecycle, code hash, and verification lookup. |

### 1.4 Common fields

| Field | Type | Present on | Rule |
|---|---|---|---|
| `_id` | ObjectId | All | Generated by the driver |
| `createdAt` | Date | All | Set once at insert, never changed |
| `updatedAt` | Date | Mutable collections | Set on every write |
| `schemaVersion` | int | Long-lived mutable collections | Starts at 1; bumped only by a migration. Omitted on ephemeral, append-only, or hot-path records. |
| `correlationId` | string | Audit and outbox | Propagated from the request or job |

---

## 2. ER diagram

### 2.1 Core commercial model

```mermaid
erDiagram
    USERS |o--o{ BOOKINGS : purchases
    USERS ||--o{ SESSIONS : opens
    STATIONS }o--o{ ROUTES : appears
    TRAINS ||--o{ SCHEDULES : runs
    ROUTES ||--o{ SCHEDULES : timetabled
    SCHEDULES ||--o{ SERVICES : materialises
    ROUTES ||--o{ SERVICES : instantiates
    TRAINS ||--o{ SERVICES : operates
    SERVICES ||--o{ COACHES : composed
    COACHES ||--o{ SEATS : contains
    ROUTES ||--o{ FARES : prices
    SERVICES ||--o{ FARES : prices
    SERVICES ||--o{ SEAT_LEGS : scopes
    SEATS ||--o{ SEAT_LEGS : occupies
    BOOKINGS ||--o{ SEAT_LEGS : holds
    BOOKINGS ||--o{ PAYMENTS : pays
    BOOKINGS ||--o{ TICKETS : issues
    SERVICES ||--o{ TICKETS : valid
    PAYMENTS ||--o{ REFUNDS : reverses
    PAYMENTS ||--o{ PAYMENT_EVENTS : notifies
```

### 2.2 Supporting model

```mermaid
erDiagram
    USERS ||--o{ IDEMPOTENCY_KEYS : owns
    USERS ||--o{ AUDIT_LOGS : acts
    BOOKINGS ||--o{ OUTBOX : emits
    PAYMENTS ||--o{ OUTBOX : emits
    PARAMETERS ||--o{ AUDIT_LOGS : changes
```

### 2.3 Cardinality notes

| Relationship | Cardinality | Notes |
|---|---|---|
| User to booking | 1 to 0..n | `purchaserId` is null for a guest booking if DQ-16 permits it |
| Booking to passenger | 1 to 1..CP-03 | Embedded; no passenger exists outside a booking |
| Booking to ticket | 1 to n | One ticket per passenger, created only on confirmation |
| Booking to seat leg | 1 to n | `passengers × segments` legs, all held or all released |
| Service to seat leg | 1 to n | Scoped by `serviceId`; the unique index is per service |
| Seat to seat leg | 1 to n | One leg per segment the seat is occupied on |
| Payment to refund | 1 to 0..n | Partial refunds are permitted only if DQ-08 allows them |
| Payment to event | 1 to 0..n | Every IPN, return, and validation attempt is appended |
| Route to station | n to n | Through the embedded `stops` array, not a join collection |
| Schedule to service | 1 to 0..n | A service can also exist without a schedule (ad hoc or charter) |

---

## 3. Collection specifications

### 3.1 `users`

**Purpose:** one identity per person, with exactly one of the three permitted roles. Managed by
**Better Auth** through its database-session adapter; see `07-system-architecture.md` §5.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `email` | string | Y | Display form, trimmed, max 254 characters |
| `emailNormalized` | string | Y | Lowercase and trimmed; the only field used for lookup |
| `passwordHash` | string | Y | Argon2id encoded hash; never selected by any read path |
| `role` | string | Y | `Passenger`, `Operator`, `Admin` only (FR-79) |
| `status` | string | Y | `pendingVerification`, `active`, `locked`, `disabled` |
| `emailVerifiedAt` | Date | N | Absent until verified |
| `profile` | object | N | `fullName`, `phone`, `phoneNormalized`, `language` |
| `security` | object | Y | `failedLoginCount`, `lockedUntil`, `lastPasswordChangeAt` |
| `lastLoginAt` | Date | N | Updated on successful sign-in only |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last profile, role, or security change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships**

- `sessions.userId` → `users._id`.
- `bookings.purchaserId` → `users._id`, nullable for guest bookings.
- `auditLogs.actor.id` → `users._id` when the actor is a person.
- `refunds.requestedBy.actorId` and `approvedBy.actorId` → `users._id`.

**Validation**

- Role is restricted to the three values; any other value is rejected by the validator and by
  the domain (FR-79).
- A disabled or locked account cannot authenticate; this is enforced at sign-in, not by a
  document rule.
- `emailNormalized` must equal the lowercase of `email`; the application computes both, and a
  migration check verifies the invariant.
- The password hash is never returned in a projection, a log, or an error.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_users_email` | `{ emailNormalized: 1 }` | unique | Sign-in and duplicate prevention |
| `ix_users_role_status` | `{ role: 1, status: 1 }` | — | Admin user lists, role audits |
| `ix_users_created` | `{ createdAt: 1 }` | — | Registration reporting |

**Timestamps:** `createdAt` and `updatedAt`; `emailVerifiedAt` and `lastLoginAt` are domain
events, not maintenance fields.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180001"),
  email: "rahim@example.com",
  emailNormalized: "rahim@example.com",
  passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$c29tZS1oYXNo",
  role: "Passenger",
  status: "active",
  emailVerifiedAt: ISODate("2026-11-20T09:14:00Z"),
  profile: {
    fullName: "Rahim Uddin",
    phone: "+8801712345678",
    phoneNormalized: "8801712345678",
    language: "en"
  },
  security: {
    failedLoginCount: 0,
    lockedUntil: null,
    lastPasswordChangeAt: ISODate("2026-11-20T09:10:00Z")
  },
  lastLoginAt: ISODate("2026-11-29T08:02:11Z"),
  createdAt: ISODate("2026-11-20T09:10:00Z"),
  updatedAt: ISODate("2026-11-29T08:02:11Z"),
  schemaVersion: 1
}
```

---

### 3.2 `sessions`

**Purpose:** server-side session records for opaque cookies managed by **Better Auth** with the
database-session strategy. No JWT and no client-trusted role.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `userId` | ObjectId | Y | Reference to `users._id` |
| `tokenHash` | string | Y | SHA-256 of the random cookie value; plaintext never stored |
| `createdAt` | Date | Y | Sign-in time |
| `lastSeenAt` | Date | Y | Updated at most once per minute |
| `expiresAt` | Date | Y | Idle expiry; TTL index |
| `absoluteExpiresAt` | Date | Y | Hard limit regardless of activity (FR-78) |
| `revokedAt` | Date | N | Set on sign-out, password change, or admin action |
| `ipHash` | string | N | Hash, not the address, for abuse investigation |
| `userAgentHash` | string | N | Hash, not the full string |

**Relationships:** `userId` → `users._id`. No other collection references a session.

**Validation**

- `expiresAt` must be later than `createdAt` and earlier than `absoluteExpiresAt`.
- A revoked session is rejected even if the TTL has not fired.
- Admin sessions use a shorter absolute lifetime than passenger sessions (FR-78).

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_sessions_token` | `{ tokenHash: 1 }` | unique | Session lookup on every request |
| `ix_sessions_user` | `{ userId: 1, createdAt: -1 }` | — | Active sessions screen, revoke-all |
| `ttl_sessions_expiry` | `{ expiresAt: 1 }` | TTL 0 seconds | Cleanup; never used for authorisation |

**Timestamps:** `createdAt`, `lastSeenAt`, `expiresAt`, `absoluteExpiresAt`, `revokedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180121"),
  userId: ObjectId("66f1a1b2c3d4e5f607180001"),
  tokenHash: "9f2c1d7e5a4b8c6d0e3f1a2b7c9d4e6f8a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d",
  createdAt: ISODate("2026-11-29T08:02:11Z"),
  lastSeenAt: ISODate("2026-11-29T08:40:02Z"),
  expiresAt: ISODate("2026-11-29T09:40:02Z"),
  absoluteExpiresAt: ISODate("2026-12-06T08:02:11Z"),
  revokedAt: null,
  ipHash: "sha256:4a5e6f...",
  userAgentHash: "sha256:1b2c3d..."
}
```

---

### 3.3 `stations`

**Purpose:** the physical stops a journey can start or end at.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | 3–5 uppercase letters or digits; unique; stable |
| `name` | string | Y | English display name |
| `localName` | string | N | Name in the operating language |
| `timezone` | string | Y | IANA zone, for example `Asia/Dhaka` |
| `location` | object | N | GeoJSON Point, `[longitude, latitude]` |
| `status` | string | Y | `active` or `inactive` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** embedded in `routes.stops[].stationId`, `services.stops[].stationId`, and
`fares.originStationId` / `destinationStationId`. Stations are never deleted; they are set
`inactive` so historical references stay valid.

**Validation**

- `code` matches `^[A-Z0-9]{3,5}$`.
- `location.coordinates` has exactly two numbers: longitude −180..180, latitude −90..90.
- A station with references cannot be deleted; only deactivated.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_stations_code` | `{ code: 1 }` | unique | Lookup and duplicate prevention |
| `ix_stations_status` | `{ status: 1, name: 1 }` | — | Station pickers |
| `geo_stations` | `{ location: "2dsphere" }` | sparse | Nearby-station features, if approved |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180011"),
  code: "DAC",
  name: "Dhaka",
  localName: "ঢাকা",
  timezone: "Asia/Dhaka",
  location: { type: "Point", coordinates: [90.4125, 23.8103] },
  status: "active",
  createdAt: ISODate("2026-01-10T00:00:00Z"),
  updatedAt: ISODate("2026-01-10T00:00:00Z"),
  schemaVersion: 1
}
```

---

### 3.4 `trains`

**Purpose:** the physical train identity and its default composition. It is not a dated run.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `number` | string | Y | Unique, 1–6 characters, uppercase if alphabetic |
| `name` | string | Y | Display name |
| `operatorName` | string | Y | Railway operating organisation |
| `origin` | string | Y | Display origin for search and the seat page |
| `destination` | string | Y | Display destination for search and the seat page |
| `departureTime` | string | Y | ISO 8601 departure timestamp used by the catalogue UI |
| `arrivalTime` | string | Y | ISO 8601 arrival timestamp; may fall on the next day |
| `fare` | int | Y | Lowest advertised fare in whole BDT; derived from `classFares` when present |
| `classFares` | array<object> | N | `classCode`, `fare` (whole BDT); one entry per class the composition offers. Absent on trains created before class pricing |
| `capacity` | int | Y | Server-derived total configured seats |
| `defaultComposition` | array<object> | N | `coachCode`, `classCode`, `seatCount`, `layout` |
| `status` | string | Y | `active` or `retired` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** `schedules.trainId` and `services.trainId` reference `trains._id`.
`defaultComposition` is a template; the actual composition lives in `coaches` per service.

**Validation**

- `number` unique.
- `classFares` has at most one entry per travel class and covers every class used by
  `defaultComposition`; a fare for a class with no coach is rejected.
- `fare` equals the lowest `classFares` entry and is written server-side. Trains without
  `classFares` keep their original single `fare`, which every class shares.
- `defaultComposition` is bounded (expected under 30 coaches); each entry has a positive
  `seatCount`.
- Retiring a train does not change existing schedules or services.

**Provisional class pricing (2026-12-08).** This stores one whole-BDT fare per travel class on
the train. It is a partial step toward the versioned `fares` collection (§3.10), not a
replacement: fare versions, effective windows, and route/service scopes remain blocked on
`DQ-23`.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_trains_number` | `{ number: 1 }` | unique | Identity and lookup |
| `ix_trains_status` | `{ status: 1, name: 1 }` | — | Admin lists |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180021"),
  number: "701",
  name: "Subarna Express",
  operatorName: "Bangladesh Railway",
  origin: "Dhaka",
  destination: "Cox's Bazar",
  departureTime: "2026-01-10T06:30:00.000Z",
  arrivalTime: "2026-01-10T12:10:00.000Z",
  fare: 950,
  classFares: [
    { classCode: "AC_SEAT", fare: 1250 },
    { classCode: "SNIGDHA", fare: 950 }
  ],
  capacity: 80,
  defaultComposition: [
    {
      coachCode: "C",
      classCode: "AC_SEAT",
      seatCount: 48,
      layout: { rows: 12, columns: 4, aisleAfter: 2, orientation: "forward" }
    },
    {
      coachCode: "D",
      classCode: "AC_BERTH",
      seatCount: 32,
      layout: { rows: 8, columns: 4, aisleAfter: 2, orientation: "forward" }
    }
  ],
  status: "active",
  createdAt: ISODate("2026-01-10T00:00:00Z"),
  updatedAt: ISODate("2026-03-02T11:20:00Z"),
  schemaVersion: 1
}
```

---

### 3.5 `routes`

**Purpose:** an ordered path between terminals, with distances and running offsets. The stops
are embedded because they are bounded and always read together.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique route code |
| `name` | string | Y | Display name |
| `direction` | string | Y | `up` or `down`; reverse directions are separate routes |
| `stops` | array<object> | Y | At least 2; shape below |
| `status` | string | Y | `active` or `retired` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**`stops[]` subdocument**

| Field | Type | Req | Rules |
|---|---|---|---|
| `stationId` | ObjectId | Y | Reference to `stations._id` |
| `seq` | int | Y | Starts at 0, contiguous, strictly increasing |
| `distanceKm` | int | Y | Cumulative from origin; strictly increasing |
| `offsetMinutes` | int | Y | Scheduled minutes from origin departure |
| `boardingAllowed` | boolean | Y | Default true |
| `alightingAllowed` | boolean | Y | Default true |

**Relationships:** `stops.stationId` → `stations._id`; `schedules.routeId`, `services.routeId`,
and route-scoped `fares.scopeId` reference `routes._id`.

**Validation**

- At least two stops, first and last distinct.
- `seq` starts at 0 and has no gaps.
- Consecutive stations are distinct (DM-02).
- `distanceKm` and `offsetMinutes` strictly increase.
- A route with services is retired, never deleted.
- `$jsonSchema` enforces `minItems: 2` and field types; ordering and uniqueness are enforced
  by the domain and a migration verification query, because MongoDB validators cannot compare
  array elements to each other.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_routes_code` | `{ code: 1 }` | unique | Lookup |
| `ix_routes_station` | `{ "stops.stationId": 1 }` | multikey | Find routes serving a station |
| `ix_routes_status` | `{ status: 1, name: 1 }` | — | Admin lists |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180031"),
  code: "DAC-CXB-01",
  name: "Dhaka–Cox's Bazar",
  direction: "down",
  stops: [
    { stationId: ObjectId("66f1a1b2c3d4e5f607180011"), seq: 0, distanceKm: 0, offsetMinutes: 0, boardingAllowed: true, alightingAllowed: true },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180012"), seq: 1, distanceKm: 20, offsetMinutes: 25, boardingAllowed: true, alightingAllowed: true },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180013"), seq: 2, distanceKm: 245, offsetMinutes: 280, boardingAllowed: true, alightingAllowed: true },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180014"), seq: 3, distanceKm: 400, offsetMinutes: 390, boardingAllowed: true, alightingAllowed: true }
  ],
  status: "active",
  createdAt: ISODate("2026-01-10T00:00:00Z"),
  updatedAt: ISODate("2026-10-15T09:00:00Z"),
  schemaVersion: 1
}
```

---

### 3.6 `schedules`

**Purpose:** the recurring timetable rule. A schedule is not sellable; it produces services.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique schedule code |
| `routeId` | ObjectId | Y | Reference to `routes._id` |
| `trainId` | ObjectId | Y | Reference to `trains._id` |
| `departureTimeLocal` | string | Y | `HH:mm` in the operating timezone |
| `timezone` | string | Y | IANA zone |
| `runningDays` | array<int> | Y | ISO weekdays 1–7, unique, at least one |
| `effectiveFrom` | string | Y | `YYYY-MM-DD` local date |
| `effectiveTo` | string | N | `YYYY-MM-DD`, later than `effectiveFrom` |
| `defaultComposition` | array<object> | N | Overrides the train composition per schedule |
| `status` | string | Y | `draft`, `active`, `retired` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** `routeId`, `trainId`; `services.scheduleId` references `schedules._id`.
A service may have `scheduleId: null` for an ad hoc run.

**Validation**

- `runningDays` values are 1–7 with no duplicates.
- `departureTimeLocal` matches `^([01][0-9]|2[0-3]):[0-5][0-9]$`.
- `effectiveTo` is absent or later than `effectiveFrom`.
- Composition seat counts must match the generated coaches; checked at materialisation.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_schedules_code` | `{ code: 1 }` | unique | Lookup |
| `ix_schedules_route` | `{ routeId: 1, departureTimeLocal: 1, status: 1 }` | — | Timetable views and duplicate checks |
| `ix_schedules_train` | `{ trainId: 1, status: 1 }` | — | Train utilisation |
| `ix_schedules_effective` | `{ status: 1, effectiveFrom: 1, effectiveTo: 1 }` | — | Service generation window |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180041"),
  code: "SCH-701-DOWN",
  routeId: ObjectId("66f1a1b2c3d4e5f607180031"),
  trainId: ObjectId("66f1a1b2c3d4e5f607180021"),
  departureTimeLocal: "07:30",
  timezone: "Asia/Dhaka",
  runningDays: [1, 2, 3, 4, 5, 6, 7],
  effectiveFrom: "2026-11-01",
  effectiveTo: null,
  defaultComposition: [
    { coachCode: "C", classCode: "AC_CHAIR", seatCount: 48, layout: { rows: 12, columns: 4, aisleAfter: 2 } }
  ],
  status: "active",
  createdAt: ISODate("2026-10-01T06:00:00Z"),
  updatedAt: ISODate("2026-10-20T06:00:00Z"),
  schemaVersion: 1
}
```

---

### 3.7 `services`

**Purpose:** one dated, sellable run. Everything inventory-related hangs off a service.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique, for example `701-2026-11-29` |
| `scheduleId` | ObjectId | N | Null for an ad hoc service |
| `routeId` | ObjectId | Y | Reference to `routes._id` |
| `trainId` | ObjectId | Y | Reference to `trains._id` |
| `serviceDate` | string | Y | `YYYY-MM-DD` local date of the first departure |
| `timezone` | string | Y | IANA zone |
| `departureAt` | Date | Y | UTC instant of the first departure |
| `arrivalAt` | Date | Y | UTC instant at the last stop |
| `stops` | array<object> | Y | At least 2; shape below |
| `status` | string | Y | `scheduled`, `running`, `completed`, `cancelled` |
| `compositionVersion` | int | Y | Increments when coaches are changed before sale |
| `cancellation` | object | N | `reason`, `at`, `by`; required when status is `cancelled` |
| `createdAt` | Date | Y | Materialisation time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**`stops[]` subdocument**

| Field | Type | Req | Rules |
|---|---|---|---|
| `stationId` | ObjectId | Y | Reference to `stations._id` |
| `seq` | int | Y | Matches the route stop sequence |
| `arrivalAt` | Date | N | Absent at the origin |
| `departureAt` | Date | N | Absent at the destination |
| `dayOffset` | int | Y | Days from `serviceDate`; supports overnight runs |
| `platform` | string | N | Display only |
| `status` | string | Y | `scheduled`, `skipped`, `cancelled` |

**Relationships**

- `routeId`, `trainId`, `scheduleId` as above.
- `coaches.serviceId`, `seats.serviceId`, `seatLegs.serviceId`, `fares.scopeId` when the fare
  scope is `service`.
- `bookings.serviceId`, `tickets.serviceId`.

**Validation**

- Unique `(routeId, serviceDate, departureAt)` (service identity, `04-business-rules.md` §2.3).
- Stop sequences match the route's sequence and count.
- Times strictly increase in departure order (DM-04).
- `serviceDate` equals the local date of the first departure in `timezone` (DR-02).
- A cancelled service requires `cancellation.reason` and stops all new sales.
- Status transitions are one-way except `scheduled` to `cancelled`.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_services_identity` | `{ routeId: 1, serviceDate: 1, departureAt: 1 }` | unique | Prevent duplicate materialisation |
| `ux_services_code` | `{ code: 1 }` | unique | Human and support lookup |
| `ix_services_departure` | `{ departureAt: 1, status: 1 }` | — | Upcoming services, operations |
| `ix_services_date_status` | `{ serviceDate: 1, status: 1 }` | — | Daily operations and reports |
| `ix_services_station` | `{ "stops.stationId": 1, serviceDate: 1 }` | multikey | Search candidates by station |
| `ix_services_train` | `{ trainId: 1, serviceDate: 1 }` | — | Train-level views |

**Search note:** a search for Dhaka → Chattogram queries `stops.stationId: { $all: [DAC, CTG] }`
with a `serviceDate` range, then compares the two `seq` values in the application. MongoDB
cannot compare two elements of the same array inside a single indexed predicate without
`$expr`, which would scan. The station index narrows candidates cheaply; the final ordering
check is a few documents, not thousands.

**Timestamps:** `createdAt`, `updatedAt`; `cancellation.at` is a domain timestamp.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180051"),
  code: "701-2026-11-29",
  scheduleId: ObjectId("66f1a1b2c3d4e5f607180041"),
  routeId: ObjectId("66f1a1b2c3d4e5f607180031"),
  trainId: ObjectId("66f1a1b2c3d4e5f607180021"),
  serviceDate: "2026-11-29",
  timezone: "Asia/Dhaka",
  departureAt: ISODate("2026-11-29T01:30:00Z"),
  arrivalAt: ISODate("2026-11-29T08:00:00Z"),
  stops: [
    { stationId: ObjectId("66f1a1b2c3d4e5f607180011"), seq: 0, arrivalAt: null, departureAt: ISODate("2026-11-29T01:30:00Z"), dayOffset: 0, platform: "3", status: "scheduled" },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180012"), seq: 1, arrivalAt: ISODate("2026-11-29T01:55:00Z"), departureAt: ISODate("2026-11-29T01:57:00Z"), dayOffset: 0, platform: "1", status: "scheduled" },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180013"), seq: 2, arrivalAt: ISODate("2026-11-29T06:10:00Z"), departureAt: ISODate("2026-11-29T06:15:00Z"), dayOffset: 0, platform: "1", status: "scheduled" },
    { stationId: ObjectId("66f1a1b2c3d4e5f607180014"), seq: 3, arrivalAt: ISODate("2026-11-29T08:00:00Z"), departureAt: null, dayOffset: 0, platform: "1", status: "scheduled" }
  ],
  status: "scheduled",
  compositionVersion: 1,
  cancellation: null,
  createdAt: ISODate("2026-10-01T06:05:00Z"),
  updatedAt: ISODate("2026-10-01T06:05:00Z"),
  schemaVersion: 1
}
```

---

### 3.8 `coaches`

**Purpose:** a carriage on one dated service. Composition is per service because the same
train can run with different carriages.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `serviceId` | ObjectId | Y | Reference to `services._id` |
| `code` | string | Y | Short code, for example `C`; unique within the service |
| `classCode` | string | Y | Travel class, from the catalogue |
| `sequence` | int | Y | Position in the train, starting at 1 |
| `seatCount` | int | Y | Positive; must equal the number of seat documents |
| `layout` | object | N | Presentation only: `rows`, `columns`, `aisleAfter`, `orientation` |
| `status` | string | Y | `active`, `removed` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** `serviceId` → `services._id`; `seats.coachId` → `coaches._id`;
`seatLegs.coachId` denormalised for seat-map queries.

**Validation**

- Unique `(serviceId, code)`.
- `seatCount` matches the count of `seats` with this `coachId`; checked on composition
  changes and by a reconciliation job.
- A coach with sold legs cannot be removed; it can be marked `removed` for future sales only
  if no leg references it.
- `layout` never affects allocation logic (CS-04).

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_coaches_service_code` | `{ serviceId: 1, code: 1 }` | unique | Composition integrity |
| `ix_coaches_service_class` | `{ serviceId: 1, classCode: 1, status: 1 }` | — | Class availability and seat map |
| `ix_coaches_service_seq` | `{ serviceId: 1, sequence: 1 }` | — | Ordered composition |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180061"),
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  code: "C",
  classCode: "AC_CHAIR",
  sequence: 3,
  seatCount: 48,
  layout: { rows: 12, columns: 4, aisleAfter: 2, orientation: "forward" },
  status: "active",
  createdAt: ISODate("2026-10-01T06:06:00Z"),
  updatedAt: ISODate("2026-10-01T06:06:00Z"),
  schemaVersion: 1
}
```

> **Implemented shape (2026-12-07).** Until `services` exist, coach documents use
> `trainId` → `trains._id` instead of `serviceId`, `code` is a two-part coach code such as
> `A1`, `B1`, or `D2`, and the unique index is `ux_coaches_train_code` on
> `{ trainId: 1, code: 1 }`. The class codes in use are `AC_BERTH`, `AC_SEAT`, `SNIGDHA`,
> and `SHOVON_CHAIR`. Seat documents are generated from the Add Train form's coach
> configuration. The server writes the train, coaches, and seats in one transaction (with
> compensating cleanup where transactions are unavailable), derives `capacity` from the coach
> seat total, and derives `layout` and `sequence`; it never accepts client-supplied values for
> those server-owned fields.

---

### 3.9 `seats`

**Purpose:** a sellable place on one service. The seat id is the stable key used by occupancy.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key; referenced by `seatLegs.seatId` |
| `serviceId` | ObjectId | Y | Reference to `services._id` |
| `coachId` | ObjectId | Y | Reference to `coaches._id` |
| `seatNumber` | string | Y | Unique within the coach, zero-padded |
| `displayLabel` | string | Y | For example `C1` |
| `position` | string | Y | `window`, `aisle`, `middle` |
| `berthType` | string | N | `lower`, `upper`, `side`, `seat` |
| `status` | string | Y | `available`, `blocked`, `removed` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last change |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** `coachId` → `coaches._id`; `seatLegs.seatId` → `seats._id`;
`bookings.passengers[].seat.seatId` denormalised for history.

**Validation**

- Unique `(coachId, seatNumber)`.
- `serviceId` must equal the coach's `serviceId`; checked at creation and by reconciliation.
- A `blocked` or `removed` seat is never offered and cannot be claimed.
- `seatNumber` matches `^[0-9]{1,3}$`; `displayLabel` is generated, not user input.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_seats_coach_number` | `{ coachId: 1, seatNumber: 1 }` | unique | Seat identity |
| `ix_seats_service_coach` | `{ serviceId: 1, coachId: 1, status: 1 }` | — | Seat map for one coach |
| `ix_seats_service_status` | `{ serviceId: 1, status: 1 }` | — | Sellable seat count |

**Timestamps:** `createdAt`, `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180071"),
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  coachId: ObjectId("66f1a1b2c3d4e5f607180061"),
  seatNumber: "01",
  displayLabel: "C1",
  position: "window",
  berthType: "seat",
  status: "available",
  createdAt: ISODate("2026-10-01T06:06:00Z"),
  updatedAt: ISODate("2026-10-01T06:06:00Z"),
  schemaVersion: 1
}
```

> **Implemented seat numbers (2026-12-07).** Admin-configured coaches generate
> `1..seatCount` unless the form supplies a custom list or range. Numbers are stored as
> canonical whole-number strings from 1–999 with no leading zeroes, so `01` and `1` are the
> same seat within a coach. `displayLabel` is still generated as `coachCode-seatNumber`.

---

### 3.10 `fares`

**Purpose:** versioned prices per class and station pair, at route or service scope.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `scope` | string | Y | `route` or `service` |
| `scopeId` | ObjectId | Y | `routes._id` or `services._id` according to `scope` |
| `classCode` | string | Y | Travel class |
| `originStationId` | ObjectId | Y | Reference to `stations._id` |
| `destinationStationId` | ObjectId | Y | Different from origin |
| `originSeq` | int | Y | Stop sequence on the route |
| `destinationSeq` | int | Y | Greater than `originSeq` |
| `currency` | string | Y | ISO 4217, for example `BDT` |
| `amountMinor` | int | Y | Integer minor units, at least 0 |
| `components` | array<object> | N | `code`, `amountMinor`; must sum to `amountMinor` when present |
| `version` | int | Y | Starts at 1; a published version is immutable |
| `status` | string | Y | `draft`, `active`, `retired` |
| `validFrom` | Date | Y | Effective instant |
| `validTo` | Date | N | Later than `validFrom` |
| `createdAt` | Date | Y | Insert time |
| `createdBy` | ObjectId | Y | Admin who published it |
| `schemaVersion` | int | Y | Current shape version |

**Relationships:** `scopeId` → `routes._id` or `services._id`; origin and destination →
`stations._id`; `bookings.fareSnapshot.fareId` and `.version` record what was charged.

**Validation**

- Unique `(scope, scopeId, classCode, originSeq, destinationSeq, version)`. The stop
  sequences, not the station ids, identify the journey: a route may call at the same station
  twice. The station ids are stored for display and for the search index.
- A published version is never edited. A price change inserts a new version with a new
  `validFrom` (NFR-26, FA-02).
- `components` sum to `amountMinor`; the application computes the total and the validator
  checks the shape, while a reconciliation query checks the sum.
- A missing fare blocks the sale; it never defaults to zero (FA-07).
- `validTo` must not precede `validFrom`.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_fares_version` | `{ scope: 1, scopeId: 1, classCode: 1, originSeq: 1, destinationSeq: 1, version: 1 }` | unique | Version identity |
| `ix_fares_lookup` | `{ scopeId: 1, classCode: 1, originSeq: 1, destinationSeq: 1, status: 1, validFrom: -1 }` | — | Fare resolution for a journey |
| `ix_fares_validity` | `{ status: 1, validTo: 1 }` | — | Expiry and retirement jobs |

**Timestamps:** `createdAt`; `validFrom` and `validTo` are business time. There is no
`updatedAt` on a published version because the document is immutable.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800b1"),
  scope: "route",
  scopeId: ObjectId("66f1a1b2c3d4e5f607180031"),
  classCode: "AC_CHAIR",
  originStationId: ObjectId("66f1a1b2c3d4e5f607180011"),
  destinationStationId: ObjectId("66f1a1b2c3d4e5f607180013"),
  originSeq: 0,
  destinationSeq: 2,
  currency: "BDT",
  amountMinor: 125000,
  components: [
    { code: "base", amountMinor: 110000 },
    { code: "reservation", amountMinor: 10000 },
    { code: "vat", amountMinor: 5000 }
  ],
  version: 4,
  status: "active",
  validFrom: ISODate("2026-11-01T00:00:00Z"),
  validTo: null,
  createdAt: ISODate("2026-10-20T10:00:00Z"),
  createdBy: ObjectId("66f1a1b2c3d4e5f607180002"),
  schemaVersion: 1
}
```

---

### 3.11 `seatLegs` — seat reservations

**Purpose:** the occupancy record for one seat on one segment of one service. This collection
is the double-booking guarantee.

> **Implemented shape (2026-12-08).** Until `services` exist, one seat is occupied once per
> train and **travel date**, not once per service segment. The implemented fields are:
>
> | Field | Type | Rules |
> |---|---|---|
> | `trainId` | ObjectId | Reference to `trains._id`; replaces `serviceId` |
> | `travelDate` | string | `YYYY-MM-DD`; required; scopes occupancy to one dated run |
> | `coachId`, `seatId`, `seatNumber` | mixed | Denormalised seat facts for the seat map |
> | `state`, `bookingId`, `purchaserId`, `expiresAt` | mixed | Hold lifecycle as below |
>
> The unique key is `(trainId, seatId, travelDate)`. The service/segment fields below remain
> the target model; do not treat the interim shape as its replacement.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `serviceId` | ObjectId | Y | Reference to `services._id` |
| `seatId` | ObjectId | Y | Reference to `seats._id` |
| `coachId` | ObjectId | Y | Denormalised for seat-map queries |
| `segmentIndex` | int | Y | 1..n, where n is the number of segments |
| `state` | string | Y | `held` or `sold` |
| `bookingId` | ObjectId | Y | Reference to `bookings._id` |
| `passengerId` | ObjectId | C | Required when `state` is `sold` |
| `expiresAt` | Date | C | Required when `state` is `held`; null when `sold` |
| `soldAt` | Date | C | Required when `state` is `sold` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last state change |

**Relationships:** `serviceId`, `seatId`, `coachId`, `bookingId`, and `passengerId` reference
their collections. A leg is never deleted while its booking exists; a released leg is deleted
or taken over, and the release is audited.

**Validation**

- **Unique `(serviceId, seatId, segmentIndex)`** — the correctness guarantee.
- `segmentIndex` is at least 1 and no greater than the service's segment count.
- `state: held` requires `expiresAt` and forbids `soldAt`.
- `state: sold` requires `soldAt` and `passengerId`, and requires `expiresAt` to be null.
- A leg's `seatId` must belong to the same `serviceId` and `coachId`; checked at claim time and
  by a periodic reconciliation query.
- Legs for one booking are all `held` or all `sold`; a partial set is a defect.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_seatlegs_occupancy` | `{ serviceId: 1, seatId: 1, segmentIndex: 1 }` | unique | Prevents double sale |
| `ix_seatlegs_availability` | `{ serviceId: 1, segmentIndex: 1, state: 1, expiresAt: 1 }` | — | Availability and seat map |
| `ix_seatlegs_booking` | `{ bookingId: 1, state: 1 }` | — | Confirm, release, repair |
| `ttl_seatlegs_holds` | `{ expiresAt: 1 }` | TTL 0 seconds, partial `{ state: "held" }` | Cleanup only |

The critical index, stated explicitly:

```js
db.seatLegs.createIndex(
  { serviceId: 1, seatId: 1, segmentIndex: 1 },
  { unique: true, name: "ux_seatlegs_occupancy" }
)
```

> **Implemented indexes (2026-12-08).** The date-scoped equivalents replace the pre-date
> indexes at startup; `ensureBookingIndexes()` drops `ux_seatlegs_occupancy` and
> `ix_seatlegs_availability` if they still exist.
>
> | Name | Key | Options | Purpose |
> |---|---|---|---|
> | `ux_seatlegs_occupancy_by_date` | `{ trainId: 1, seatId: 1, travelDate: 1 }` | unique | Prevents double sale on a dated run |
> | `ix_seatlegs_availability_by_date` | `{ trainId: 1, travelDate: 1, state: 1, expiresAt: 1 }` | — | Date-scoped availability |
> | `ix_seatlegs_booking` | `{ bookingId: 1, state: 1 }` | — | Confirm and release |
> | `ttl_seatlegs_holds` | `{ expiresAt: 1 }` | TTL 0 seconds, partial `{ state: "held" }` | Cleanup only |

**Timestamps:** `createdAt`, `updatedAt`, `expiresAt`, `soldAt`.

**Example**

```js
// Seat C1, sold to the confirmed booking on segments 1 and 2
{
  _id: ObjectId("66f1a1b2c3d4e5f607180131"),
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  seatId: ObjectId("66f1a1b2c3d4e5f607180071"),
  coachId: ObjectId("66f1a1b2c3d4e5f607180061"),
  segmentIndex: 1,
  state: "sold",
  bookingId: ObjectId("66f1a1b2c3d4e5f607180081"),
  passengerId: ObjectId("66f1a1b2c3d4e5f607180141"),
  expiresAt: null,
  soldAt: ISODate("2026-11-29T08:35:12Z"),
  createdAt: ISODate("2026-11-29T08:33:02Z"),
  updatedAt: ISODate("2026-11-29T08:35:12Z")
}

// Same seat, segment 3, held by another booking — segment selling in action
{
  _id: ObjectId("66f1a1b2c3d4e5f607180132"),
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  seatId: ObjectId("66f1a1b2c3d4e5f607180071"),
  coachId: ObjectId("66f1a1b2c3d4e5f607180061"),
  segmentIndex: 3,
  state: "held",
  bookingId: ObjectId("66f1a1b2c3d4e5f607180082"),
  passengerId: ObjectId("66f1a1b2c3d4e5f607180142"),
  expiresAt: ISODate("2026-11-29T08:55:00Z"),
  soldAt: null,
  createdAt: ISODate("2026-11-29T08:45:00Z"),
  updatedAt: ISODate("2026-11-29T08:45:00Z")
}
```

---

### 3.12 `bookings`

**Purpose:** one purchase, its passengers, its journey, and the immutable facts the money and
the ticket depend on.

> **Implemented shape (2026-12-08).** An interim hold/booking stores `trainId`, `trainNumber`,
> `trainName`, `travelDate` (`YYYY-MM-DD`), `coachId`, `coachCode`, `classCode`, `seats[]`,
> server-computed `fareMinor`/`totalMinor`, and the hold lifecycle fields. `serviceId`,
> `serviceSnapshot`, `journey`, and `fareSnapshot` are not populated yet; `travelDate` stands
> in for `serviceSnapshot.serviceDate` until dated `services` exist.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `reference` | string | Y | Unique; `RM-` plus 6 Crockford base32 characters (9 characters total); the prefix is stored, not derived from `_id`; the reference alone is never an authorisation (UXD-07) |
| `purchaserId` | ObjectId | C | Null when DQ-16 permits guest booking |
| `contact` | object | Y | Snapshot of purchaser contact at booking time |
| `state` | string | Y | `Draft`, `Held`, `PaymentPending`, `Confirmed`, `Failed`, `Expired`, `Cancelled`, `PartiallyRefunded`, `Refunded`, `Abandoned` |
| `paid` | boolean | Y | Added 2026-12-09. True only after a server-verified payment; set together with `state: Confirmed` |
| `paidAt` | Date | N | Added 2026-12-09. When `paid` became true |
| `serviceId` | ObjectId | Y | Reference to `services._id` |
| `serviceSnapshot` | object | Y | Code, train number and name, route name, service date, timezone |
| `journey` | object | Y | Origin and destination station, sequences, segment indexes, departure and arrival |
| `passengers` | array<object> | Y | 1..CP-03; shape below |
| `fareSnapshot` | object | Y | Fare id, version, currency, total, breakdown, priced at |
| `totalMinor` | int | Y | Server-computed; equals the sum of passenger fares |
| `currency` | string | Y | ISO 4217 |
| `paidAmountMinor` | int | N | Set only from a verified capture |
| `holdExpiresAt` | Date | C | Required in `Held` and `PaymentPending` |
| `confirmedAt` | Date | C | Required in `Confirmed`, `Cancelled`, `PartiallyRefunded`, `Refunded` |
| `cancellation` | object | N | `at`, `reason`, `policyVersion`, `refundedMinor` |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last state change |
| `schemaVersion` | int | Y | Current shape version |

**`contact` subdocument**

| Field | Type | Req | Rules |
|---|---|---|---|
| `name` | string | Y | Contact person |
| `email` | string | Y | Display form |
| `emailNormalized` | string | Y | Lowercase; indexed for support search |
| `phone` | string | C | Required if DQ-22 uses phone for lookup or fallback |
| `phoneNormalized` | string | C | Digits with country code |
| `language` | string | N | From CP-16 |

**`journey` subdocument**

| Field | Type | Req | Rules |
|---|---|---|---|
| `originStationId` | ObjectId | Y | Reference to `stations._id` |
| `destinationStationId` | ObjectId | Y | Reference to `stations._id` |
| `originSeq` | int | Y | Stop sequence |
| `destinationSeq` | int | Y | Greater than origin |
| `segmentIndexes` | array<int> | Y | `originSeq + 1` through `destinationSeq`; stored for verification |
| `departureAt` | Date | Y | Ticketed departure |
| `arrivalAt` | Date | Y | Ticketed arrival |

**`passengers[]` subdocument**

| Field | Type | Req | Rules |
|---|---|---|---|
| `passengerId` | ObjectId | Y | Stable id used by tickets and seat legs |
| `fullName` | string | Y | As printed on the identity document if one is required |
| `dateOfBirth` | string | Y | `YYYY-MM-DD` |
| `gender` | string | Y | Business-defined values |
| `identity` | object | C | `type`, `numberMasked`, `verifiedAt`; only if DQ-17 requires it |
| `fareMinor` | int | Y | From the fare snapshot |
| `seat` | object | C | `seatId`, `coachCode`, `seatNumber`, `displayLabel`; required when DQ-10 assigns seats |
| `ticketId` | ObjectId | N | Set on confirmation |
| `status` | string | Y | `active` or `cancelled` |

**Relationships:** `serviceId`; `purchaserId`; `passengers[].seat.seatId`; `passengers[].ticketId`;
`seatLegs.bookingId`; `payments.bookingId`; `refunds.bookingId`; `tickets.bookingId`.

**Validation**

- `reference` unique and never reused.
- `totalMinor` equals the sum of `passengers[].fareMinor`; checked on write and by
  reconciliation.
- State transitions follow the machine in `04-business-rules.md` §9. Illegal transitions are
  rejected, never corrected silently (BK-04).
- `Confirmed` requires `confirmedAt`, `paidAmountMinor` equal to `totalMinor`, and at least one
  ticket id per active passenger.
- A confirmed booking's service, journey, fare snapshot, passenger identity, and seat are
  immutable (BK-06).
- `Cancelled` requires `cancellation.at` and a policy version; `Refunded` requires the sum of
  completed refunds to equal the captured amount.
- The embedded passenger array is bounded by CP-03; a write that exceeds it is rejected.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_bookings_reference` | `{ reference: 1 }` | unique | Passenger, support, and ticket lookup |
| `ix_bookings_purchaser` | `{ purchaserId: 1, createdAt: -1 }` | — | My bookings |
| `ix_bookings_contact_email` | `{ "contact.emailNormalized": 1, createdAt: -1 }` | — | Support search by purchaser email (FR-71) |
| `ix_bookings_state_hold` | `{ state: 1, holdExpiresAt: 1 }` | partial `{ state: { $in: ["Held", "PaymentPending"] } }` | Expiry sweep |
| `ix_bookings_service_state` | `{ serviceId: 1, state: 1 }` | — | Manifest and service reports |
| `ix_bookings_created` | `{ createdAt: -1 }` | — | Daily reporting and audit |

> **Implemented index (2026-12-08).** `ix_bookings_train_date_state` on
> `{ trainId: 1, travelDate: 1, state: 1 }` supports dated hold and booking queries. The
> pre-date `ix_bookings_train_state` is dropped at startup.

**Timestamps:** `createdAt`, `updatedAt`, `holdExpiresAt`, `confirmedAt`, `cancellation.at`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180081"),
  reference: "RM-7K4Q2P",
  purchaserId: ObjectId("66f1a1b2c3d4e5f607180001"),
  contact: {
    name: "Rahim Uddin",
    email: "rahim@example.com",
    emailNormalized: "rahim@example.com",
    phone: "+8801712345678",
    phoneNormalized: "8801712345678",
    language: "en"
  },
  state: "Confirmed",
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  serviceSnapshot: {
    code: "701-2026-11-29",
    trainNumber: "701",
    trainName: "Subarna Express",
    routeName: "Dhaka–Cox's Bazar",
    serviceDate: "2026-11-29",
    timezone: "Asia/Dhaka"
  },
  journey: {
    originStationId: ObjectId("66f1a1b2c3d4e5f607180011"),
    destinationStationId: ObjectId("66f1a1b2c3d4e5f607180013"),
    originSeq: 0,
    destinationSeq: 2,
    segmentIndexes: [1, 2],
    departureAt: ISODate("2026-11-29T01:30:00Z"),
    arrivalAt: ISODate("2026-11-29T06:10:00Z")
  },
  passengers: [
    {
      passengerId: ObjectId("66f1a1b2c3d4e5f607180141"),
      fullName: "Rahim Uddin",
      dateOfBirth: "1990-01-01",
      gender: "M",
      fareMinor: 125000,
      seat: {
        seatId: ObjectId("66f1a1b2c3d4e5f607180071"),
        coachCode: "C",
        seatNumber: "01",
        displayLabel: "C1"
      },
      ticketId: ObjectId("66f1a1b2c3d4e5f6071800a1"),
      status: "active"
    }
  ],
  fareSnapshot: {
    fareId: ObjectId("66f1a1b2c3d4e5f6071800b1"),
    version: 4,
    currency: "BDT",
    totalMinor: 125000,
    breakdown: [
      { code: "base", amountMinor: 110000 },
      { code: "reservation", amountMinor: 10000 },
      { code: "vat", amountMinor: 5000 }
    ],
    pricedAt: ISODate("2026-11-29T08:33:00Z")
  },
  totalMinor: 125000,
  currency: "BDT",
  paidAmountMinor: 125000,
  holdExpiresAt: ISODate("2026-11-29T08:43:00Z"),
  confirmedAt: ISODate("2026-11-29T08:35:12Z"),
  cancellation: null,
  createdAt: ISODate("2026-11-29T08:33:00Z"),
  updatedAt: ISODate("2026-11-29T08:35:12Z"),
  schemaVersion: 1
}
```

---

### 3.13 `payments`

**Purpose:** one attempt to pay one booking. Attempts are separate documents because a failed
attempt must not overwrite the history of a later success.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `bookingId` | ObjectId | Y | Reference to `bookings._id` |
| `attemptNo` | int | Y | Starts at 1; increments per booking |
| `provider` | string | Y | `sslcommerz` |
| `tranId` | string | Y | Unique, generated by us before the gateway call |
| `gatewayTxnId` | string | N | Provider transaction id; unique when present |
| `validationId` | string | N | Provider validation id, when returned |
| `amountMinor` | int | Y | Must equal the booking total |
| `currency` | string | Y | Must equal the booking currency |
| `state` | string | Y | `Initiated`, `Redirected`, `Pending`, `Verified`, `Captured`, `Declined`, `TimedOut`, `Reconciled` |
| `paid` | boolean | Y | Added 2026-12-09. True only after a server-validated capture; set together with `state: Captured` |
| `paidAt` | Date | N | Added 2026-12-09. When `paid` became true |
| `active` | boolean | Y | True only while the attempt can still resolve |
| `initiatedAt` | Date | Y | Attempt creation |
| `redirectedAt` | Date | N | Checkout URL issued |
| `verifiedAt` | Date | N | Server-to-server validation succeeded |
| `capturedAt` | Date | N | Capture recorded |
| `resolvedAt` | Date | N | Terminal state time |
| `validation` | object | N | `status`, `amountMinor`, `currency`, `gatewayTxnId`, `checkedAt`, `responseHash` |
| `failure` | object | N | `code`, `message`, `source` |
| `lateSuccess` | object | N | `detectedAt`, `rule`, `outcome`, `decidedBy`; see §6.3 |
| `duplicateCapture` | object | N | `detectedAt`, `gatewayTxnId`, `amountMinor`, `refundId` |
| `refundedMinor` | int | Y | Starts at 0; never exceeds `capturedAmountMinor` |
| `capturedAmountMinor` | int | N | Set on capture; the ceiling for refunds |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last state change |

**Relationships:** `bookingId` → `bookings._id`; `refunds.paymentId` → `payments._id`;
`paymentEvents.paymentId` → `payments._id`.

**Validation**

- `tranId` unique; `gatewayTxnId` unique when present.
- **At most one active attempt per booking:** partial unique index on `bookingId` where
  `active: true`.
- `amountMinor` and `currency` must equal the booking's at initiation and again at validation.
- `Captured` requires `capturedAmountMinor`, `capturedAt`, `verifiedAt`, and `paid: true`.
- `refundedMinor` never exceeds `capturedAmountMinor`; enforced by a guarded update (§6.5).
- A terminal attempt has `active: false`; reactivating a terminal attempt is rejected.
- A browser return never moves the attempt to `Verified`; only server-to-server validation
  does (PY-02).
- Refund progress is not a payment state. `RefundPending`, `Refunded`, and `RefundFailed` in
  `04-business-rules.md` §10 map to `refunds.state` plus `payments.refundedMinor`; the payment
  attempt itself stays `Captured`.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_payments_tran` | `{ tranId: 1 }` | unique | IPN and return lookup |
| `ux_payments_gateway_txn` | `{ gatewayTxnId: 1 }` | unique, sparse | Duplicate capture and event mapping |
| `ux_payments_active` | `{ bookingId: 1 }` | unique, partial `{ active: true }` | One live attempt per booking |
| `ix_payments_booking` | `{ bookingId: 1, createdAt: -1 }` | — | Payment history on the booking |
| `ix_payments_reconcile` | `{ state: 1, createdAt: 1 }` | — | Find stale pending attempts |

**Timestamps:** `createdAt`, `updatedAt`, `initiatedAt`, `redirectedAt`, `verifiedAt`,
`capturedAt`, `resolvedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180091"),
  bookingId: ObjectId("66f1a1b2c3d4e5f607180081"),
  attemptNo: 1,
  provider: "sslcommerz",
  tranId: "pay_01J8X4C2Q7",
  gatewayTxnId: "SSL-20261129-9F3A21",
  validationId: "VAL-77120934",
  amountMinor: 125000,
  currency: "BDT",
  state: "Captured",
  active: false,
  initiatedAt: ISODate("2026-11-29T08:33:30Z"),
  redirectedAt: ISODate("2026-11-29T08:33:31Z"),
  verifiedAt: ISODate("2026-11-29T08:35:10Z"),
  capturedAt: ISODate("2026-11-29T08:35:12Z"),
  resolvedAt: ISODate("2026-11-29T08:35:12Z"),
  validation: {
    status: "VALID",
    amountMinor: 125000,
    currency: "BDT",
    gatewayTxnId: "SSL-20261129-9F3A21",
    checkedAt: ISODate("2026-11-29T08:35:10Z"),
    responseHash: "sha256:7c1e9a..."
  },
  failure: null,
  lateSuccess: null,
  duplicateCapture: null,
  refundedMinor: 0,
  capturedAmountMinor: 125000,
  createdAt: ISODate("2026-11-29T08:33:30Z"),
  updatedAt: ISODate("2026-11-29T08:35:12Z")
}
```

---

### 3.14 `paymentEvents`

**Purpose:** an append-only record of every gateway notification, return, and validation call.
It is the evidence used to resolve duplicates and disputes.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `paymentId` | ObjectId | Y | Reference to `payments._id` |
| `bookingId` | ObjectId | Y | Denormalised for support queries |
| `tranId` | string | Y | Our transaction reference |
| `type` | string | Y | `ipn`, `return`, `validation`, `reconcile` |
| `dedupeKey` | string | Y | SHA-256 of the canonical event fields; unique |
| `gatewayStatus` | string | N | Status as received |
| `amountMinor` | int | N | Amount as received |
| `currency` | string | N | Currency as received |
| `receivedAt` | Date | Y | When we received it |
| `attemptCount` | int | Y | Starts at 0; incremented on each processing attempt |
| `processedAt` | Date | N | Set only when the handler reaches a terminal outcome |
| `lastError` | object | N | `code`, `message`, `at`; last failed processing attempt |
| `outcome` | string | N | `confirmed`, `duplicate`, `declined`, `mismatch`, `late_success`, `ignored` |
| `payloadHash` | string | Y | Hash of the canonical payload; the raw body is not stored |
| `createdAt` | Date | Y | Insert time |

**Relationships:** `paymentId` → `payments._id`; `bookingId` → `bookings._id`.

**Validation**

- `dedupeKey` unique. The same gateway message delivered twice produces one document.
- A later, different status produces a different key and is retained.
- `processedAt` is null until a terminal outcome is reached. A redelivery of an event with
  `processedAt: null` resumes processing; it is not acknowledged as complete.
- `attemptCount` records processing attempts. A repeatedly failing event is surfaced to the
  Operator role; it is never silently dropped.
- No raw payload is stored, to avoid cardholder data (NFR-10). Only the fields needed for
  reconciliation and the hash are kept.
- Append-only: no update or delete through the application role. `attemptCount`,
  `lastError`, `processedAt`, and `outcome` are the only fields a processing attempt may set.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_payment_events_dedupe` | `{ dedupeKey: 1 }` | unique | Duplicate suppression |
| `ix_payment_events_payment` | `{ paymentId: 1, receivedAt: 1 }` | — | Investigation timeline |
| `ix_payment_events_tran` | `{ tranId: 1, receivedAt: 1 }` | — | Lookup by gateway reference |

**Timestamps:** `receivedAt`, `processedAt`, `createdAt`. No `updatedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800d1"),
  paymentId: ObjectId("66f1a1b2c3d4e5f607180091"),
  bookingId: ObjectId("66f1a1b2c3d4e5f607180081"),
  tranId: "pay_01J8X4C2Q7",
  type: "ipn",
  dedupeKey: "sha256:4f2a9c1e7b3d5a6c8e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d",
  gatewayStatus: "VALID",
  amountMinor: 125000,
  currency: "BDT",
  receivedAt: ISODate("2026-11-29T08:35:11Z"),
  attemptCount: 1,
  processedAt: ISODate("2026-11-29T08:35:12Z"),
  lastError: null,
  outcome: "confirmed",
  payloadHash: "sha256:9a8b7c6d...",
  createdAt: ISODate("2026-11-29T08:35:11Z")
}
```

---

### 3.15 `refunds`

**Purpose:** one reversal of a captured payment. Multiple partial refunds are separate
documents.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `paymentId` | ObjectId | Y | Reference to `payments._id` |
| `bookingId` | ObjectId | Y | Reference to `bookings._id` |
| `amountMinor` | int | Y | Positive; never exceeds the unrefunded captured amount |
| `currency` | string | Y | Must equal the payment currency |
| `state` | string | Y | `Requested`, `Approved`, `Processing`, `Completed`, `Failed` |
| `failure` | object | N | Set when `state` is `Failed`: `code`, `message`, `source`; the stored reason the reversal failed |
| `reasonCode` | string | Y | Business reason |
| `reasonText` | string | N | Free text from the actor |
| `requestedBy` | object | Y | `actorType` (`user`, `system`, `guest`), `actorId`; the role is read from `users` |
| `approvedBy` | object | N | Required when approval is required (FR-77) |
| `gatewayRefundId` | string | C | Required when DQ-13 selects API execution |
| `manualReference` | string | C | Required when DQ-13 selects manual execution |
| `policyVersion` | string | Y | Which CP-06 version computed the amount |
| `requestKey` | string | Y | Unique; idempotency of the refund request |
| `createdAt` | Date | Y | Request time |
| `updatedAt` | Date | Y | Last state change |
| `completedAt` | Date | N | Terminal success time |

**Relationships:** `paymentId`, `bookingId`; `approvedBy.actorId` → `users._id`.

**Validation**

- `requestKey` unique.
- `amountMinor` positive and never greater than `capturedAmountMinor - refundedMinor`.
- `Completed` requires either `gatewayRefundId` or `manualReference`.
- `Failed` requires a reason and is surfaced to the Operator role; it is never retried
  indefinitely (RF-08).
- Refund documents are never deleted. State changes are conditional and audited.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_refunds_request` | `{ requestKey: 1 }` | unique | Idempotent request |
| `ux_refunds_gateway` | `{ gatewayRefundId: 1 }` | unique, sparse | Gateway reconciliation |
| `ix_refunds_payment` | `{ paymentId: 1, createdAt: 1 }` | — | Refund history |
| `ix_refunds_state` | `{ state: 1, createdAt: 1 }` | — | Admin queue and polling |

**Timestamps:** `createdAt`, `updatedAt`, `completedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800c1"),
  paymentId: ObjectId("66f1a1b2c3d4e5f607180091"),
  bookingId: ObjectId("66f1a1b2c3d4e5f607180081"),
  amountMinor: 125000,
  currency: "BDT",
  state: "Completed",
  reasonCode: "passenger_cancel",
  reasonText: "Travel plans changed",
  requestedBy: { actorType: "user", actorId: ObjectId("66f1a1b2c3d4e5f607180001") },
  approvedBy: null,
  gatewayRefundId: "RFND-20261130-4412",
  manualReference: null,
  policyVersion: "CP-06:v3",
  requestKey: "refund:RM-7K4Q2P:1",
  createdAt: ISODate("2026-11-30T07:00:00Z"),
  updatedAt: ISODate("2026-11-30T07:04:00Z"),
  completedAt: ISODate("2026-11-30T07:04:00Z")
}
```

---

### 3.16 `tickets`

**Purpose:** the travel evidence for one passenger. The verification code is stored only as a
hash.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `bookingId` | ObjectId | Y | Reference to `bookings._id` |
| `passengerId` | ObjectId | Y | Matches `bookings.passengers[].passengerId` |
| `serviceId` | ObjectId | Y | Reference to `services._id` |
| `codeHash` | string | Y | `hmac-sha256:` plus 64 lowercase hex characters; unique |
| `codeHashVersion` | int | Y | Supports pepper rotation |
| `status` | string | Y | `issued`, `void`, `reissued` |
| `active` | boolean | Y | True only for the current ticket of a passenger |
| `issuedAt` | Date | Y | Issuance time |
| `validFrom` | Date | N | Start of validity, per CP-17 |
| `validUntil` | Date | N | End of validity, per CP-17 |
| `boardedAt` | Date | N | Conditional on RQ-03 |
| `boardedBy` | object | N | `actorType`, `actorId`; conditional on RQ-03 |
| `reissuedFrom` | ObjectId | N | Previous ticket id |
| `reissuedTo` | ObjectId | N | Replacement ticket id |
| `createdAt` | Date | Y | Insert time |
| `updatedAt` | Date | Y | Last state change |

**Relationships:** `bookingId`, `passengerId`, `serviceId`; `bookings.passengers[].ticketId`
points back to the current ticket.

**Validation**

- `codeHash` unique.
- One active ticket per passenger: partial unique index on `passengerId` where `active: true`.
- A ticket exists only for a `Confirmed` booking; the confirmation transaction enforces it.
- Reissue voids the previous ticket and sets `reissuedTo` on it, in one transaction.
- The plaintext code is never stored and never logged.
- `validUntil` is later than `validFrom` when both are present.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_tickets_code` | `{ codeHash: 1 }` | unique | Verification lookup |
| `ux_tickets_active_passenger` | `{ passengerId: 1 }` | unique, partial `{ active: true }` | One current ticket per passenger |
| `ix_tickets_booking` | `{ bookingId: 1 }` | — | Ticket retrieval by booking |
| `ix_tickets_service` | `{ serviceId: 1, status: 1 }` | — | Manifest and boarding progress |

**Timestamps:** `createdAt`, `updatedAt`, `issuedAt`, `validFrom`, `validUntil`, `boardedAt`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800a1"),
  bookingId: ObjectId("66f1a1b2c3d4e5f607180081"),
  passengerId: ObjectId("66f1a1b2c3d4e5f607180141"),
  serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
  codeHash: "hmac-sha256:2b7e151628aed2a6abf7158809cf4f3c8d9e0a1b2c3d4e5f60718293a4b5c6d7",
  codeHashVersion: 1,
  status: "issued",
  active: true,
  issuedAt: ISODate("2026-11-29T08:35:12Z"),
  validFrom: ISODate("2026-11-29T00:00:00Z"),
  validUntil: ISODate("2026-11-30T00:00:00Z"),
  boardedAt: null,
  boardedBy: null,
  reissuedFrom: null,
  reissuedTo: null,
  createdAt: ISODate("2026-11-29T08:35:12Z"),
  updatedAt: ISODate("2026-11-29T08:35:12Z")
}
```

---

### 3.17 `idempotencyKeys`

**Purpose:** protects creating and money-moving endpoints from duplicate submissions that
survive retries, restarts, and deployments (NFR-14).

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `actorId` | string | Y | User id, session id, or `guest:<hash>` |
| `operation` | string | Y | For example `createBooking`, `initiatePayment`, `cancelBooking` |
| `key` | string | Y | Client-supplied key |
| `requestHash` | string | Y | SHA-256 of the canonical request body |
| `status` | string | Y | `in_progress`, `completed`, `failed` |
| `response` | object | N | Stored status and body for replay |
| `createdAt` | Date | Y | Insert time |
| `expiresAt` | Date | Y | TTL; long enough to cover client retries |

**Relationships:** none by foreign key; `actorId` is intentionally a string so guest and
service actors can use the same collection.

**Validation**

- Unique `(actorId, operation, key)`.
- Same key with a different `requestHash` is a conflict, never a replay.
- A completed record returns the stored response; an in-progress record returns `409` with a
  retry hint.
- TTL removes old records; it is not part of correctness for in-flight requests.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_idempotency_scope` | `{ actorId: 1, operation: 1, key: 1 }` | unique | Duplicate detection |
| `ttl_idempotency_expiry` | `{ expiresAt: 1 }` | TTL 0 seconds | Cleanup |

**Timestamps:** `createdAt`, `expiresAt`. No `updatedAt`; the record is inserted once and its
status is updated in place.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800e1"),
  actorId: "66f1a1b2c3d4e5f607180001",
  operation: "createBooking",
  key: "8f14e45f-ceea-467a-9c1e-2b7a1c9d4e6f",
  requestHash: "sha256:3c2a1b0f...",
  status: "completed",
  response: {
    status: 201,
    body: {
      bookingId: "66f1a1b2c3d4e5f607180081",
      reference: "RM-7K4Q2P"
    }
  },
  createdAt: ISODate("2026-11-29T08:33:00Z"),
  expiresAt: ISODate("2026-11-30T08:33:00Z")
}
```

---

### 3.18 `outbox`

**Purpose:** reliable, asynchronous side effects — email and internal events — written in the
same transaction as the state change that caused them.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `eventKey` | string | Y | Unique dedupe key, for example `booking.confirmed:<bookingId>` |
| `eventType` | string | Y | `booking.confirmed`, `booking.cancelled`, `refund.completed` |
| `aggregateType` | string | Y | `booking`, `payment`, `refund` |
| `aggregateId` | ObjectId | Y | Id of the aggregate |
| `payload` | object | Y | Minimal data needed to render the message; no secrets |
| `correlationId` | string | N | Request or job that caused the event |
| `status` | string | Y | `pending`, `processing`, `sent`, `failed` |
| `attemptCount` | int | Y | Starts at 0 |
| `attempts` | array<object> | N | `at`, `error`; bounded by CP-15 |
| `nextAttemptAt` | Date | Y | Worker selection time |
| `leaseOwner` | string | N | Worker instance holding the lease |
| `leaseUntil` | Date | N | Lease expiry, so a crashed worker does not block the queue |
| `createdAt` | Date | Y | Insert time |
| `sentAt` | Date | N | Terminal success time |

**Relationships:** `aggregateId` points to a booking, payment, or refund, depending on
`aggregateType`. The outbox is polymorphic by design.

**Validation**

- `eventKey` unique.
- `attempts` length never exceeds CP-15.
- `sent` requires `sentAt`; `failed` requires at least one attempt.
- Payload never contains a full identity number, card data, or a plaintext ticket code
  (FR-60).

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_outbox_event` | `{ eventKey: 1 }` | unique | Deduplication |
| `ix_outbox_pending` | `{ status: 1, nextAttemptAt: 1 }` | partial `{ status: { $in: ["pending", "processing"] } }` | Worker polling |
| `ix_outbox_aggregate` | `{ aggregateType: 1, aggregateId: 1 }` | — | Delivery history on a booking |

**Timestamps:** `createdAt`, `nextAttemptAt`, `leaseUntil`, `sentAt`; each attempt has `at`.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f6071800f1"),
  eventKey: "booking.confirmed:66f1a1b2c3d4e5f607180081",
  eventType: "booking.confirmed",
  aggregateType: "booking",
  aggregateId: ObjectId("66f1a1b2c3d4e5f607180081"),
  payload: {
    bookingId: "66f1a1b2c3d4e5f607180081",
    reference: "RM-7K4Q2P",
    recipient: "rahim@example.com",
    passengerCount: 1
  },
  correlationId: "req_01J8X5A7",
  status: "pending",
  attemptCount: 0,
  attempts: [],
  nextAttemptAt: ISODate("2026-11-29T08:35:20Z"),
  leaseOwner: null,
  leaseUntil: null,
  createdAt: ISODate("2026-11-29T08:35:12Z"),
  sentAt: null
}
```

---

### 3.19 `auditLogs`

**Purpose:** the append-only record of every state change to a booking, payment, refund,
delivery, fare, configuration value, or role assignment.

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `actor` | object | Y | `type` (`user`, `system`, `guest`), `id`, `role`; `role` is present only for `type: user` |
| `action` | string | Y | Namespaced action, for example `booking.repair` |
| `entityType` | string | Y | `booking`, `payment`, `refund`, `delivery`, `fare`, `parameter`, `user` |
| `entityId` | ObjectId | Y | Id of the affected document |
| `before` | object | N | Relevant fields before the change |
| `after` | object | N | Relevant fields after the change |
| `reason` | string | C | Required for repairs, refunds, delivery retries, and parameter changes |
| `correlationId` | string | N | Request or job correlation id |
| `ipHash` | string | N | Hash, never the address |
| `createdAt` | Date | Y | Event time |

**Relationships:** polymorphic through `entityType` and `entityId`; no foreign key. `actor.id`
references `users._id` when the actor is a person. When `entityType` is `delivery`, `entityId`
references `outbox._id`.

**Validation**

- Append-only. The application database user has no update or delete privilege on this
  collection; that privilege is the guarantee, not a validator.
- `reason` is required for repairs, refunds, delivery retries, and parameter changes.
- `before` and `after` contain only the fields relevant to the change, not whole documents,
  to limit PII duplication.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ix_audit_entity` | `{ entityType: 1, entityId: 1, createdAt: -1 }` | — | Booking or payment timeline |
| `ix_audit_actor` | `{ "actor.id": 1, createdAt: -1 }` | — | Who changed what |
| `ix_audit_correlation` | `{ correlationId: 1 }` | sparse | Trace one request across entities |

**Timestamps:** `createdAt` only.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180101"),
  actor: {
    type: "user",
    id: ObjectId("66f1a1b2c3d4e5f607180002"),
    role: "Operator"
  },
  action: "delivery.retry",
  entityType: "delivery",
  entityId: ObjectId("66f1a1b2c3d4e5f6071800f1"),
  before: { state: "failed", attemptCount: 1 },
  after: { state: "pending", attemptCount: 1 },
  reason: "Ticket email delivery failed; the Operator re-queued it after confirming the address on the booking.",
  correlationId: "req_01J8X5A7",
  ipHash: "sha256:5d6e7f...",
  createdAt: ISODate("2026-11-29T08:50:00Z")
}
```

---

### 3.20 `parameters`

**Purpose:** versioned policy values (CP-01…CP-18) that an Admin can change without a deploy
(FR-70).

**Fields**

| Field | Type | Req | Rules |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `key` | string | Y | `CP-01`…`CP-18` |
| `version` | int | Y | Starts at 1; a change inserts a new version |
| `value` | int, string, or boolean | Y | Type follows `valueType` |
| `valueType` | string | Y | `durationSeconds`, `count`, `moneyMinor`, `percentage`, `string`, `boolean` |
| `unit` | string | N | `seconds`, `minutes`, `BDT`, `percent` |
| `effectiveFrom` | Date | Y | When the value applies |
| `updatedBy` | ObjectId | Y | Admin who changed it |
| `reason` | string | Y | Mandatory |
| `createdAt` | Date | Y | Insert time |

**Relationships:** `updatedBy` → `users._id`; every change also writes an `auditLogs` entry.

**Validation**

- Unique `(key, version)`.
- `value` matches `valueType`; a duration cannot be negative; a count is at least 1; a
  percentage is 0–100.
- The current value is the latest version with `effectiveFrom <= now`; there is no mutable
  "current" document.
- A change never rewrites a prior version.

**Indexes**

| Name | Key | Options | Purpose |
|---|---|---|---|
| `ux_parameters_version` | `{ key: 1, version: 1 }` | unique | Version identity |
| `ix_parameters_current` | `{ key: 1, effectiveFrom: -1 }` | — | Resolve the current value |

**Timestamps:** `createdAt`, `effectiveFrom`. No `updatedAt`; versions are immutable.

**Example**

```js
{
  _id: ObjectId("66f1a1b2c3d4e5f607180111"),
  key: "CP-01",
  version: 3,
  value: 600,
  valueType: "durationSeconds",
  unit: "seconds",
  effectiveFrom: ISODate("2026-11-15T00:00:00Z"),
  updatedBy: ObjectId("66f1a1b2c3d4e5f607180002"),
  reason: "Peak-season hold window approved by operations",
  createdAt: ISODate("2026-11-14T12:00:00Z")
}
```

---

## 4. Journey-segment seat allocation

> **Interim implementation note (2026-12-07, updated 2026-12-08).** Dated `services` and journey
> segments do not exist in the current catalogue. The implemented inventory is scoped to the
> train document (`trains._id`) stored in `trainId` and to one `travelDate` (`YYYY-MM-DD`), and
> one seat can be occupied once per dated run rather than once per segment. `coaches` and
> `seats` carry `trainId` in place of `serviceId`; `seatLegs` carries `trainId` and
> `travelDate` and has no `segmentIndex`. A seat booked for one travel date stays available on
> other dates. The segment model below remains the target once services exist; do not treat the
> interim shape as a replacement.

### 4.1 Segment arithmetic

Stops are numbered `0..n`. Segment `j` is the leg from stop `j-1` to stop `j`. A journey from
stop `a` to stop `b` occupies segments `a+1 .. b`.

For the example route:

| Segment | From | To | `segmentIndex` |
|---|---|---|---|
| 1 | Dhaka (0) | Biman (1) | 1 |
| 2 | Biman (1) | Chattogram (2) | 2 |
| 3 | Chattogram (2) | Cox's Bazar (3) | 3 |

A Dhaka → Chattogram journey occupies segments 1 and 2. A Chattogram → Cox's Bazar journey
occupies segment 3. Both can be sold on seat C1 at the same time.

### 4.2 Availability query

Availability is derived, never stored. For a journey, load the occupied legs for its segments:

```js
db.seatLegs.find(
  {
    serviceId: ObjectId("66f1a1b2c3d4e5f607180051"),
    segmentIndex: { $in: [1, 2] },
    $or: [
      { state: "sold" },
      { state: "held", expiresAt: { $gt: new Date() } }
    ]
  },
  { seatId: 1, segmentIndex: 1, state: 1, expiresAt: 1 }
)
```

The application subtracts the returned seat ids from the sellable seats in the requested
class. A seat with a leg on **any** segment of the journey is unavailable.

**Expired holds are free.** The query excludes a `held` leg whose `expiresAt` has passed even
though the document still exists. This is why the TTL index is cleanup, not correctness
(AV-01).

### 4.3 Claim transaction

The hold is created in one transaction:

1. Resolve the journey to `segmentIndexes` and validate the fare.
2. Read sellable seats for the class, excluding `blocked` and `removed`.
3. Read occupied legs for the candidate seats and segments.
4. For each candidate seat, in the transaction:
   - Take over an expired hold on the same `(serviceId, seatId, segmentIndex)` if one exists.
   - Otherwise insert one leg per segment with `state: "held"`, the same `bookingId`,
     `passengerId`, and `expiresAt`.
5. Insert the booking in `Held` with `holdExpiresAt`.
6. Commit.

If any leg insert violates the unique index, the whole transaction aborts. The next candidate
is tried; if none succeeds, the request returns `409` with alternatives. A partial hold is
never committed.

### 4.4 Taking over an expired hold

Deleting expired documents is eventual, so a new claim cannot simply insert: the old document
still occupies the unique key. The claim must replace it atomically:

```js
db.seatLegs.updateOne(
  {
    serviceId: serviceId,
    seatId: seatId,
    segmentIndex: segmentIndex,
    state: "held",
    expiresAt: { $lte: now }
  },
  {
    $set: {
      bookingId: newBookingId,
      passengerId: newPassengerId,
      expiresAt: newExpiry,
      updatedAt: now
    }
  }
)
```

- If `matchedCount` is 1, the expired hold was taken over. The previous booking is marked
  `Expired` by the sweeper or by the next state check; it can no longer confirm because its
  legs are gone. `createdAt` stays as the original insert time; `updatedAt` and the audit
  entry evidence the takeover.
- If `matchedCount` is 0, attempt an insert. A duplicate key means a live hold or a sale
  already owns the leg; the candidate is rejected.
- The operation is inside the same transaction as the booking insert.

This is the subtle part of the design: **the unique index stays absolute, and expiry is
handled by an explicit conditional takeover rather than by hoping the TTL monitor has run.**

### 4.5 Worked example

Seat C1 on service SVC:

| Segment | State | Booking | Meaning |
|---|---|---|---|
| 1 | sold | BKG | Dhaka → Biman is occupied |
| 2 | sold | BKG | Biman → Chattogram is occupied |
| 3 | held | BKG2 until 08:55 | Chattogram → Cox's Bazar is temporarily held |

Availability:

| Journey | Segments | Available |
|---|---|---|
| Dhaka → Biman | 1 | No |
| Biman → Chattogram | 2 | No |
| Chattogram → Cox's Bazar | 3 | No while the hold is live |
| Dhaka → Chattogram | 1, 2 | No |
| Biman → Cox's Bazar | 2, 3 | No |
| Dhaka → Cox's Bazar | 1, 2, 3 | No |

At 08:56, if BKG2 has not paid, segment 3 is free and Chattogram → Cox's Bazar can be sold on
C1 again, even before the TTL monitor deletes the document.

### 4.6 Alternative if DQ-10 selects class quotas

If seats are not assigned, the inventory unit becomes a counter per class per segment. The
booking and payment model is unchanged; `seatLegs` is replaced by `quotaCounters`:

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `serviceId` | ObjectId | Reference |
| `classCode` | string | Travel class |
| `segmentIndex` | int | Segment |
| `capacity` | int | Physical capacity for the segment |
| `sold` | int | Non-negative |
| `held` | int | Non-negative |
| `updatedAt` | Date | Last change |

Unique `(serviceId, classCode, segmentIndex)`. A hold is an atomic guarded increment:

```js
db.quotaCounters.updateOne(
  {
    serviceId: serviceId,
    classCode: classCode,
    segmentIndex: segmentIndex,
    $expr: { $lte: [{ $add: ["$sold", "$held", quantity] }, "$capacity"] }
  },
  { $inc: { held: quantity }, $set: { updatedAt: now } }
)
```

A `matchedCount` of 0 means sold out. Confirmation moves `held` to `sold`; release decrements
`held`. The guard is the equivalent of the unique index: it makes over-allocation impossible
under concurrency. This variant is **not** built unless DQ-10 requires it.

---

## 5. Concurrency and transactions

### 5.1 Transaction inventory

| Operation | Collections touched | Guarantee |
|---|---|---|
| Claim seats and create hold | `seatLegs`, `bookings`, `idempotencyKeys` | All segments for all passengers, or nothing |
| Confirm booking | `payments`, `bookings`, `seatLegs`, `tickets`, `outbox`, `auditLogs` | One payment, one ticket set, seats sold |
| Release or expire hold | `bookings`, `seatLegs`, `auditLogs` | Seats free and booking terminal together |
| Record refund | `refunds`, `payments`, `auditLogs` | Refund row and refunded total agree |
| Reissue ticket | `tickets`, `auditLogs` | Old void, new active, one active per passenger |

Everything else is a single-document update with an atomic operator: session touch, delivery
status, parameter insert, audit append.

### 5.2 Confirmation sequence

```mermaid
sequenceDiagram
    autonumber
    participant G as SSLCommerz
    participant A as API
    participant DB as MongoDB
    participant O as Outbox worker

    G->>A: IPN success (tranId)
    A->>DB: Insert paymentEvent (dedupeKey unique)
    A->>G: Server-to-server validation
    G-->>A: VALID, amount, currency
    A->>DB: Begin transaction
    A->>DB: Read payment and booking
    A->>DB: Conditional update booking PaymentPending to Confirmed
    A->>DB: Update seatLegs held to sold for this booking
    A->>DB: Insert tickets (one per passenger)
    A->>DB: Insert outbox booking.confirmed
    A->>DB: Insert audit entry
    A->>DB: Commit
    A-->>G: 200 acknowledged
    O->>DB: Poll outbox, send email
```

### 5.3 Read and write concerns

| Operation | Read concern | Write concern | Reason |
|---|---|---|---|
| Availability read | `local` on primary | — | Must see the latest occupancy; secondary lag causes avoidable conflicts |
| Claim, confirm, release, refund | `snapshot` | `majority` | Consistent read set and durable commit |
| Reporting | `secondaryPreferred` | — | Bounded staleness is acceptable |
| Session lookup | `local` | `majority` on write | Low latency, durable enough |

### 5.4 Error handling and retries

| Error | Code | Meaning | Action |
|---|---|---|---|
| Duplicate key | 11000 | Unique index rejected the write | Abort the transaction; treat as conflict, never retry blindly |
| Write conflict | 112 | Concurrent write to the same document | Retry the whole transaction, bounded |
| No such transaction | 251 | Transaction aborted or timed out | Retry once with a new transaction |
| Lock timeout | 24 | Transaction waited too long | Retry with jitter, then fail clearly |
| Transient transaction error | label | Network or election | Retry the transaction |
| Unknown commit result | label | Commit outcome unknown | Retry the commit; it is idempotent |

**Rule:** a duplicate-key error is not transient. Retrying the same seat produces the same
failure; the correct response is the next candidate or a `409`.

### 5.5 Concurrency scenarios

| Scenario | Mechanism | Outcome |
|---|---|---|
| Two claims, same seat, overlapping segments | Unique `(serviceId, seatId, segmentIndex)` | Exactly one commits; the other gets a duplicate key and moves on |
| Two claims, same seat, disjoint segments | Different `segmentIndex` values | Both commit; correct segment selling |
| Claim while an expired hold exists | Conditional takeover, then insert | New hold wins; old booking cannot confirm |
| Confirmation while the sweeper expires | Conditional transition on `bookings.state` | One wins; the other follows the late-success or expired branch |
| Duplicate IPN, concurrently | `paymentEvents.dedupeKey` plus conditional state update | One confirmation; the other records a duplicate |
| Two refunds, same payment | Guarded `$inc` on `refundedMinor` with `$expr` | The second is rejected if it would exceed the capture |
| Ticket issuance retried | Unique `codeHash` and partial unique active ticket | One ticket per passenger |
| Role change during a session | Role read from `users` per request | The next request uses the new role |

---

## 6. Payment consistency

### 6.1 Attempt model

A payment attempt is created before the gateway call, with a unique `tranId` and
`active: true`. The partial unique index on `bookingId` where `active: true` guarantees at
most one live attempt per booking. A terminal attempt sets `active: false`; only then can a
retry create the next attempt.

The amount is never taken from the client. It is copied from the booking's immutable total at
initiation and compared again with the gateway's validated amount before any confirmation
write.

### 6.2 IPN idempotency

1. Compute `dedupeKey` from the canonical gateway fields and insert a `paymentEvents` document.
   A duplicate key means the message was seen before, not necessarily finished. Load the
   existing event: if `processedAt` is set, return `200` and stop; if it is null, continue from
   step 2 and resume processing.
2. Find the payment by `tranId`. Unknown reference: record the event with a terminal outcome,
   return `200`, do not create records.
3. Validate server-to-server. A transport failure leaves `processedAt` null, records
   `lastError`, and returns `5xx` so the gateway retries; the retry resumes at this step.
4. Compare amount and currency with the payment and the booking.
5. In one transaction, conditionally confirm the booking, sell the legs, issue tickets, write
   the outbox record, and append the audit entry.
6. Set `outcome` and `processedAt`, then return `200`, so the gateway stops retrying.

A verified success outranks a later failure notice (PY-04). The failure is retained as an
event; it never demotes a confirmed booking.

**Event retry semantics**

| Situation | Event state | Response | Next delivery |
|---|---|---|---|
| Validation transport error | `processedAt: null`, `lastError` set | `5xx` | Same key; resume validation |
| Handler crashed mid-processing | `processedAt: null` | No response (timeout) | Same key; resume; the confirmation transaction is idempotent |
| Validation returned INVALID | `processedAt` set, `outcome: declined` | `200` | Duplicate; no re-processing |
| Duplicate after success | `processedAt` set | `200` | Duplicate; no-op |
| Unknown `tranId` | `processedAt` set, `outcome: ignored` | `200` | Duplicate; no-op |
| Repeated failure | `processedAt: null`, `attemptCount` rising | `5xx` | Reconciliation queue alerts the Operator role |

The dedupe key identifies the gateway message, not the processing attempt. That is why a
redelivery can safely retry a half-processed event without creating a second document.

### 6.3 Late success after hold expiry

If the booking is `Expired` when a verified success arrives:

| Step | Behaviour |
|---|---|
| 1 | Do not confirm. The seats may belong to another booking. |
| 2 | Record `payments.lateSuccess` with `detectedAt`, the applied `rule`, and `outcome`. |
| 3 | If DQ-15 says honour and the exact legs are still free, re-claim and confirm in one transaction. |
| 4 | Otherwise enqueue a refund and alert the Operator role. |
| 5 | Keep the payment `Captured`; money is never silently retained. |

The `lateSuccess.outcome` values are `honoured`, `refunded`, `reaccommodated`, or `pending`.
This is how FR-34 is evidenced later.

### 6.4 Duplicate capture

A second capture for the same booking is detected by the unique `gatewayTxnId` and by the
booking already being `Confirmed`. It never produces a second ticket (PY-05). The surplus is
recorded in `payments.duplicateCapture` and refunded through the normal refund path, so the
money trail stays in one place.

### 6.5 Refund ceiling

The refund transaction inserts the refund and increments the payment counter in one atomic
guarded update:

```js
db.payments.updateOne(
  {
    _id: paymentId,
    $expr: {
      $lte: [
        { $add: ["$refundedMinor", refundAmount] },
        "$capturedAmountMinor"
      ]
    }
  },
  {
    $inc: { refundedMinor: refundAmount },
    $set: { updatedAt: now }
  }
)
```

`matchedCount: 0` means the refund would exceed the capture; the transaction aborts and the
request is rejected. The unique index cannot express a sum constraint; this guard can.

---

## 7. Historical data

### 7.1 What is snapshotted

| Snapshot | Where | Why |
|---|---|---|
| Service identity | `bookings.serviceSnapshot` | A renamed train or changed schedule must not rewrite a ticket |
| Journey and segments | `bookings.journey` | The ticketed origin, destination, and times are facts |
| Fare | `bookings.fareSnapshot` | Price changes never alter a paid booking (FA-02) |
| Passenger identity | `bookings.passengers[]` | The traveller record at purchase time |
| Seat label | `bookings.passengers[].seat` | A removed coach must not erase the seat on a ticket |
| Contact | `bookings.contact` | The address used for that purchase |
| Refund policy | `bookings.cancellation.policyVersion`, `refunds.policyVersion` | Which rule produced the amount |

### 7.2 Immutability rules

| Record | Rule |
|---|---|
| Confirmed booking | Service, journey, fare, passenger identity, and seat are immutable (BK-06) |
| Payment | Never deleted; terminal states are final; corrections are new events or refunds |
| Refund | Never deleted; state changes are conditional and audited |
| Ticket | Never deleted; void or reissue, with the chain recorded |
| Audit | No update or delete privilege for the application role |
| Parameter | Versions are immutable; a change is a new document |
| Fare | A published version is immutable; a change is a new version |

### 7.3 Retention and personal data

- Booking retention is CP-13; payment and refund retention is CP-14. Both are open (DQ-26).
- Financial records are retained for the longer of the two; deleting a payment to satisfy a
  booking retention rule would break reconciliation.
- PII is minimised at capture: no card data, no full identity number in email or logs, and
  identity numbers stored masked where DQ-17 permits recording only.
- After the retention period, a redaction job may remove or mask contact and identity fields
  while keeping the financial and journey facts. The exact rule is a policy decision, not a
  schema default.
- Deletion is never cascaded from a user or a station. Users are disabled, stations and routes
  are retired, and history stays readable.

### 7.4 Schema versioning and migrations

| Step | Practice |
|---|---|
| Expand | Add the new field or collection; keep the old shape readable |
| Migrate | Backfill in batches with a recorded checkpoint; never in a request path |
| Contract | Remove the old field only after every reader and writer uses the new shape |
| Validators | Update with `collMod` in the same release as the code that writes the new shape |
| History | A migration never rewrites confirmed bookings, payments, refunds, tickets, or audit entries |
| Rollback | Every migration has a documented reverse or a forward fix |

---

## 8. Access patterns and index strategy

### 8.1 Query to index

| Access pattern | Query shape | Index used |
|---|---|---|
| Sign in | `users` by `emailNormalized` | `ux_users_email` |
| Session check | `sessions` by `tokenHash` | `ux_sessions_token` |
| Station picker | `stations` by `status`, name order | `ix_stations_status` |
| Search services | `services` by `stops.stationId` and `serviceDate` | `ix_services_station` |
| Service detail | `services` by `_id` | Primary key |
| Seat map | `seats` by `serviceId` and `coachId` | `ix_seats_service_coach` |
| Occupied legs | `seatLegs` by `serviceId` and `segmentIndex` | `ix_seatlegs_availability` |
| Claim conflict | `seatLegs` by `(serviceId, seatId, segmentIndex)` | `ux_seatlegs_occupancy` |
| Fare lookup | `fares` by scope, class, sequences, validity | `ix_fares_lookup` |
| Booking by reference | `bookings` by `reference` | `ux_bookings_reference` |
| My bookings | `bookings` by `purchaserId`, newest first | `ix_bookings_purchaser` |
| Support search | `bookings` by `contact.emailNormalized` | `ix_bookings_contact_email` |
| Expiry sweep | `bookings` by state and `holdExpiresAt` | `ix_bookings_state_hold` |
| Payment by gateway ref | `payments` by `tranId` | `ux_payments_tran` |
| Active attempt | `payments` by `bookingId`, `active` | `ux_payments_active` |
| Reconciliation | `payments` by state and age | `ix_payments_reconcile` |
| Ticket verification | `tickets` by `codeHash` | `ux_tickets_code` |
| Manifest | `tickets` by `serviceId` and status | `ix_tickets_service` |
| Refund queue | `refunds` by state and age | `ix_refunds_state` |
| Outbox worker | `outbox` by status and `nextAttemptAt` | `ix_outbox_pending` |
| Audit timeline | `auditLogs` by entity and time | `ix_audit_entity` |
| Current parameter | `parameters` by key and effective time | `ix_parameters_current` |

### 8.2 Index cost

`seatLegs` is the hottest collection: one insert per seat per segment at claim, and one update
per leg at confirmation. It carries four indexes. That is deliberate and bounded; adding a
fifth needs a measured query, not a guess.

Collections that are written once and read rarely (`auditLogs`, `paymentEvents`) can carry
more indexes because their write rate is low. Collections on the booking path (`bookings`,
`payments`, `seatLegs`, `tickets`) are kept lean.

### 8.3 Index rules

| Rule | Reason |
|---|---|
| Every index names a query | Unused indexes cost writes and memory |
| No text index on passenger content | Not a search product; prefix and exact lookups are enough |
| No index on `payload` or free-text fields | Low selectivity and high write cost |
| Compound order follows equality, then range, then sort | Standard MongoDB index design |
| Partial indexes for state-scoped queues | Smaller and faster than indexing every terminal row |
| Unique indexes are never dropped to "fix" a conflict | They are the correctness guarantee |

**Sparse unique indexes and null.** A sparse index skips a document only when the field is
missing; an explicit `null` is a value and is indexed. Therefore `payments.gatewayTxnId`,
`refunds.gatewayRefundId`, and any future sparse-unique field must be omitted until it has a
real value. Writing `gatewayTxnId: null` on the first pending attempt would make the second
pending attempt collide. This is the one place where the "explicit null" convention above does
not apply.

---

## 9. Validation strategy

### 9.1 Three layers

| Layer | Enforces | Does not enforce |
|---|---|---|
| Zod at the API boundary | Types, formats, required fields, enums | Uniqueness, cross-document state |
| `$jsonSchema` at the collection | Shape, BSON types, enums, basic bounds | Relationships, sums, state machines |
| Domain and repository | Invariants, transitions, sums, ownership | — |

The two schema layers must stay aligned; AD-11 records this as the cost of having no ODM.

### 9.2 Collection validator example

```js
db.runCommand({
  collMod: "seatLegs",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "serviceId", "seatId", "coachId", "segmentIndex",
        "state", "bookingId", "createdAt", "updatedAt"
      ],
      properties: {
        serviceId: { bsonType: "objectId" },
        seatId: { bsonType: "objectId" },
        coachId: { bsonType: "objectId" },
        segmentIndex: { bsonType: "int", minimum: 1 },
        state: { enum: ["held", "sold"] },
        bookingId: { bsonType: "objectId" },
        passengerId: { bsonType: ["objectId", "null"] },
        expiresAt: { bsonType: ["date", "null"] },
        soldAt: { bsonType: ["date", "null"] }
      },
      oneOf: [
        {
          properties: { state: { enum: ["held"] }, expiresAt: { bsonType: "date" } },
          required: ["expiresAt"]
        },
        {
          properties: {
            state: { enum: ["sold"] },
            soldAt: { bsonType: "date" },
            passengerId: { bsonType: "objectId" },
            expiresAt: { bsonType: "null" }
          },
          required: ["soldAt", "passengerId", "expiresAt"]
        }
      ]
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})
```

### 9.3 Cross-document invariants

| Invariant | Enforcement |
|---|---|
| No seat occupied twice on one segment | Unique index on `seatLegs` |
| A hold covers every segment or none | Transaction abort on any failed insert |
| A confirmed booking has one verified payment | Conditional transition plus amount check |
| A payment produces one ticket set | Confirmation transaction plus unique active ticket |
| Refunds never exceed the capture | Guarded `$inc` with `$expr` |
| A ticket exists only for a confirmed booking | Confirmation transaction is the only issuer |
| Every state change is audited | Repository writes the audit entry in the same transaction |
| Seat belongs to the service and coach | Claim validation plus periodic reconciliation query |

---

## 10. Capacity and growth

### 10.1 Growth drivers

| Collection | Driver | Note |
|---|---|---|
| `seatLegs` | Passengers × segments, plus live holds | Only occupied legs are stored, not the full seat-segment matrix |
| `bookings` | Bookings per day | Bounded passenger array; the document stays small |
| `payments` | Attempts per booking | Failed attempts accumulate; retained per CP-14 |
| `tickets` | Passengers | One per passenger; never deleted |
| `coaches`, `seats` | Services per day × composition | The largest reference-like growth; see §11 DB-05 |
| `services` | Services per day × horizon | Materialised ahead of sale |
| `auditLogs`, `paymentEvents` | Every state change and gateway message | Append-only, low write rate per booking |

### 10.2 A sizing formula, not a number

`seatLegs` documents ≈ confirmed passengers × segments per journey + live holds × segments.
It is **not** seats × segments, because free legs have no document. This is why the sparse
model scales with sales rather than with timetable size.

`seats` documents ≈ services on sale × seats per service. This is the collection to watch. If
it becomes the dominant size, the mitigation is DB-05: move seats to train-level templates and
keep a per-service composition reference.

### 10.3 Hot path and archival

- The hot path is `seatLegs`, `bookings`, `payments`, `tickets` for the current sale horizon.
- Completed services can have their `coaches` and `seats` archived after CP-13, because
  bookings snapshot the seat label. `seatLegs` for completed services can be archived with
  them; the booking remains the historical record.
- Audit and payment events are never archived by deleting; they move to colder storage only
  if retention policy requires it, and the move is recorded.

---

## 11. Decisions and trade-offs

| ID | Decision | Alternative rejected | Why | Cost |
|---|---|---|---|---|
| DB-01 | One seat leg per seat per segment | One document per seat with a segment array | Bounded documents, no hot-document contention, unique index is simple | More documents per booking |
| DB-02 | Store only occupied legs | Store every seat-segment combination | Free legs are the majority; storing them wastes space and write time | Availability requires a subtraction query |
| DB-03 | Embed route and service stops | Separate `routeStops` and `stopTimes` collections | Bounded, always read together, no join on the search path | Editing a stop rewrites the parent document |
| DB-04 | Schedule template plus dated service | Only dated services | Recurring rules are editable without rewriting history; generation is idempotent | One extra collection and a generation job |
| DB-05 | Coaches and seats per service | Coaches and seats per train | Composition and seat blocking vary per run; seat ids are service-scoped | Duplication across services; watch growth |
| DB-06 | Snapshot service, journey, fare, and seat on the booking | Read through references at display time | History survives catalogue changes; tickets stay correct | Some duplicated data |
| DB-07 | Embed passengers in the booking | Separate `passengers` collection | Bounded by CP-03; always read with the booking; atomic with it | Cannot query a passenger independently without the booking |
| DB-08 | No separate holds collection | `reservations` collection | One source of truth; the hold is a booking state plus expiring legs | Expiry logic is split between booking and legs |
| DB-09 | Payment attempts and events are separate | Embed attempts in the booking | Attempts are unbounded and independently queried; events are evidence | More collections, explicit joins in the repository |
| DB-10 | One active attempt per booking via partial unique index | Application-level check | Survives races and restarts | A stuck active attempt needs reconciliation |
| DB-11 | Integer minor units for money | Decimal or double | Exact arithmetic, no rounding drift | Conversion at the edges |
| DB-12 | Guarded `$inc` for refunds | Read-sum-write in application code | Sum constraint enforced atomically | Less obvious than a unique index; needs a comment and a test |
| DB-13 | TTL plus explicit takeover for expiry | Rely on TTL deletion | TTL is eventual and not a scheduler | Claim path must handle the expired document |
| DB-14 | Append-only audit with database privileges | Application-enforced immutability | The application role cannot rewrite history even if compromised | Separate database user and privilege review |
| DB-15 | ObjectId plus unique business keys | Natural keys as `_id` | Stable internal identity; business keys can change format | Extra unique indexes |
| DB-16 | Versioned parameters | One mutable settings document | Change history without deployment; audit-friendly | Reads must resolve the latest effective version |
| DB-17 | No `$lookup` on the booking path | Denormalise everything or join at read time | Predictable latency; snapshots already carry what is needed | Some duplication and reconciliation |

### 11.1 Anti-patterns deliberately avoided

| Anti-pattern | Why it is absent |
|---|---|
| Unbounded arrays in a hot document | Seat legs, payments, and audit entries are separate collections |
| A cached availability flag | AD-10: stale availability causes failed checkouts |
| Storing card data | NFR-10; the gateway owns the instrument |
| Storing plaintext ticket codes or session tokens | A leaked database would produce valid credentials |
| Cascading deletes | History must remain readable; entities are retired or disabled |
| Cross-collection transactions for reads | Only inventory and money move in transactions |
| One giant `service` document containing seats and bookings | It would grow without bound and contend on every sale |
| Relying on a TTL index for correctness | The monitor is eventual; the claim path handles expiry explicitly |

---

## 12. Open decisions affecting the schema

| Ref | Question | Schema consequence |
|---|---|---|
| DQ-03 | Segment selling | `segmentIndex` fixed at 1 if rejected; unique index still valid |
| DQ-07 | Ticket format and validation | `tickets.validUntil`, `boardedAt`, artefact fields |
| DQ-08 | Refund policy and partial cancellation | `refunds` amount rule, per-passenger cancellation |
| DQ-10 | Assigned seats or quotas | `seats` and `seatLegs`, or `quotaCounters` (§4.6) |
| DQ-13 | Refund execution | `gatewayRefundId` versus `manualReference` |
| DQ-15 | Late payment success | `payments.lateSuccess` outcome values |
| DQ-16 | Guest booking | `bookings.purchaserId` nullable, contact lookup |
| DQ-17 | Identity documents | `bookings.passengers[].identity` |
| DQ-22 | Guest lookup by phone or email | Which `bookings.contact` field is required and indexed |
| DQ-23 | Back-office scope | Catalogue write paths and admin collections |
| DQ-26 | Retention | CP-13 and CP-14 drive archival and redaction |
| RQ-01 | Inspector role | Whether `tickets.boardedAt` and inspection indexes are used |
| RQ-03 | Boarding record | `tickets.boardedAt`, `boardedBy`, manifest semantics |
| CP-01 | Hold TTL | `holdExpiresAt` and `expiresAt` values |
| CP-02 | Payment timeout | Reconciliation selection window |
| CP-03 | Maximum passengers | Upper bound on the embedded passenger array |
| CP-13, CP-14 | Retention periods | Archival jobs, not TTL on financial records |
| CP-17 | Ticket validity | `validFrom` and `validUntil` |

---

## 13. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial physical model: 20 collections, segment-based seat legs, hold takeover, one active payment attempt, append-only audit, 20 example documents, ER diagrams, 17 recorded decisions | Database Architecture |
| 0.2 | 2026-12-04 | `auditLogs.reason` no longer required for role and status changes; actor and before/after values are still recorded | Database Architecture |
| 0.3 | 2026-12-07 | Recorded the interim train-scoped occupancy implementation: `coaches.trainId`, generated `seats`, hold-as-booking plus `seatLegs`, ten-minute provisional `CP-01`, and the segment model retained as the target | Database Architecture |
| 0.4 | 2026-12-07 | Add Train now writes train, coaches, and seats atomically with compensating cleanup fallback; capacity, layout, and composition are server-derived; seat numbers are canonical 1–999 and may be customised | Database Architecture |
| 0.5 | 2026-12-08 | Recorded provisional per-class pricing: `classFares` stores one whole-BDT fare per travel class, `fare` is derived as the lowest class fare, and legacy trains without `classFares` keep their single fare; documented the implemented train fields. Full fare schedules remain blocked on `DQ-23` | Database Architecture |
| 0.6 | 2026-12-08 | Recorded provisional dated inventory: `seatLegs` and `bookings` carry `travelDate` (`YYYY-MM-DD`), the occupancy unique key is `(trainId, seatId, travelDate)`, and date-scoped availability/booking indexes replace the pre-date ones at startup. Dated `services` and segment scoping remain blocked on `DQ-23` | Database Architecture |
| 0.7 | 2026-12-09 | Added the `paid` / `paidAt` success flag to `bookings` and `payments`; the lifecycle states (`Confirmed`, `Captured`) are unchanged | Database Architecture |
| 0.8 | 2026-12-10 | Added `refunds.failure` (`code`, `message`, `source`) so a failed reversal stores its reason instead of losing it; the refund lifecycle, `requestKey` idempotency, `gatewayRefundId` sparse uniqueness, and four indexes are now implemented by the staff-cancellation path | Database Architecture |
