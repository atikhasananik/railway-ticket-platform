# 09 — API Specification

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.21
**Date:** 2026-12-11
**Prepared by:** Senior Backend Architect
**Inputs:** `02-requirements.md` v0.3, `03-user-stories.md` v0.1, `04-business-rules.md` v0.1, `05-workflows-and-edge-cases.md` v0.1, `06-ux-design.md` v0.1, `07-system-architecture.md` v0.2, `08-database-design.md` v0.1

---

## 0. Document control

### 0.1 Purpose

This document defines the REST API for the Railway Ticket Booking System. It is the single
source for URL structure, method choice, request and response contracts, status codes, and
error semantics, so that the Next.js web tier and the Express API can be implemented against
one agreed surface.

It is derived from the approved requirements, the business rules, and the physical data model
in the preceding documents.

### 0.2 Scope and non-goals

In scope: the endpoint inventory, per-endpoint contracts, authentication and authorisation
requirements, validation rules, error responses, idempotency, and example JSON.

Not in scope: API implementation, server code, client code, pagination implementation
details beyond the agreed convention, and OpenAPI generation. An OpenAPI description is a
future work item, not a reason to add endpoints.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or a business invariant |
| **C** | Conditional — exists only when a decision resolves a dependency |
| **B** | Blocked — cannot be finalised until a decision is answered |

### 0.4 Conventions

| Concern | Convention |
|---|---|
| Base path | `/api/v1` (version in the path; additive changes within a version, breaking changes in a new version) |
| Style | REST over JSON, resource-oriented |
| Authentication | Session cookie issued by **Better Auth** (database-session strategy), `HttpOnly`, `Secure`, `SameSite=Lax`; no bearer tokens are accepted |
| Authorisation | Per use case, server-side, independent of UI state (FR-09, FR-09/NFR-09) |
| Validation | Zod at the boundary; unknown fields rejected; error payload carries field-level messages |
| Success responses | Domain objects as returned by repository adapters; no envelope wrapper unless stated per endpoint |
| Errors | RFC 7807 `application/problem+json` |
| Money | Integer minor units plus a currency code; never a float |
| Identifiers | Opaque public identifiers in the path (booking `RM-…` reference, ticket code); internal Mongo `ObjectId` never appears in API input or output; idempotency keys are opaque strings |
| Time | ISO 8601 UTC in transport; travel date carried separately |
| Pagination | Cursor-based for collections; no page numbers |
| Idempotency | `Idempotency-Key` required on booking creation, payment initiation, ticket re-send, and manual refund; a reuse with a different payload is a `409` |
| Rate limit | Per actor and per IP; `429` with `Retry-After` |

### 0.5 Error response contract

Every error body uses `application/problem+json`:

```json
{
  "type": "https://api.railway.example/problems/validation_failed",
  "title": "Validation failed",
  "status": 400,
  "detail": "Passengers must be between 1 and 4.",
  "instance": "/api/v1/bookings",
  "code": "validation_failed",
  "correlationId": "req_01J8X5A7",
  "errors": [
    { "field": "passengers.length", "message": "Between 1 and 4 passengers are required." }
  ]
}
```

| Code | HTTP | Meaning | Primary requirements |
|---|---|---|---|
| `validation_failed` | 400 | Zod or domain input shape failure; carries `errors[]` | FR-09, NFR-08 |
| `authentication_failed` | 401 | Missing, expired, or revoked session; generic message | FR-10, FR-78 |
| `authorisation_denied` | 403 | Authenticated but not permitted | FR-09, NFR-09, FR-75 |
| `not_found` | 404 | Unknown resource (booking reference, ticket, parameter version) | FR-21, FR-44 |
| `conflict` | 409 | Uniqueness, idempotency-key reuse with different payload, state-guard rejection on a guarded transition | FR-19, FR-22, FR-23, FR-31 |
| `resource_unavailable` | 409 | Inventory or seat not available for the requested journey | FR-19 |
| `state_not_permitted` | 422 | Booking or payment transition not permitted by the state machine | FR-22, FR-44 |
| `rate_limited` | 429 | Too many requests; includes `Retry-After` | NFR-22 |
| `gateway_unavailable` | 502/503 | Gateway or provider unavailable; fail closed | NFR-20, FR-30 |
| `internal_error` | 500 | Unhandled defect; correlation id only | NFR-08 |

### 0.6 Error handling rules

1. One global error middleware maps typed errors; controllers never format errors.
2. Unknown errors are logged with full context and returned as a generic 500 with a correlation id; no stack traces or internal messages.
3. Domain rule violations use explicit error types, not string matching.
4. Payment and inventory paths never swallow an error into a success. Unknown outcomes keep state pending and reconciliation owns the result.
5. Zod failures map to field errors, never to raw parser output.
6. Errors include a correlation id propagated to the gateway, outbox, and audit records.

---

## 1. Module map

| Module | Owns | Endpoints | Primary collections | Requirements |
|---|---|---|---|---|
| Authentication | Sessions, credentials, password reset, session listing | §2 | `users`, `sessions` | FR-09…FR-12, FR-78 |
| Users | Self-service passenger profile, own bookings | §3 | `users`, `bookings` | FR-09, FR-12, FR-44 |
| Stations | Reference data | §4 | `stations` | FR-01, FR-07 |
| Trains | Physical train identity | §5 | `trains` | FR-03 |
| Routes | Ordered path | §6 | `routes` | FR-01, FR-07 |
| Schedules | Recurring timetable rule | §7 | `schedules` | FR-03 |
| Coaches and seats | Composition and seat state | §8 | `coaches`, `seats` | FR-18, FR-04 |
| Search | Journey discovery | §9 | `services`, `fares`, `seatLegs` | FR-01…FR-07 |
| Seat reservations | Availability and hold claim | §10 | `seatLegs`, `bookings`, `fares` | FR-16…FR-20, FR-21 |
| Bookings | Booking lifecycle | §11 | `bookings`, `seatLegs` | FR-16…FR-26 |
| Payments | Payment attempts and status | §12 | `payments`, `paymentEvents`, `refunds` | FR-27…FR-39 |
| Tickets | Issuance, retrieval, verification, re-send | §13 | `tickets`, `outbox` | FR-40…FR-45, FR-71, FR-72 |
| Admin | Back-office operations and dashboard figures | §14 | `bookings`, `payments`, `users`, `trains`, `refunds`, `parameters`, `auditLogs`, `fares`, `services`, `schedules` | FR-61…FR-70, FR-71…FR-74 |
| Inspector | Boarding and ticket validation | §15 | `tickets`, `services` | FR-43, RQ-01, RQ-02, RQ-03, RQ-05 |
| Health | Readiness and liveness | §16 | — | NFR-05, NFR-20 |

---

## 2. Authentication module

### 2.1 POST /api/v1/auth/register

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/register` |
| Purpose | Create a passenger account. Backed by the Better Auth email/password strategy. |
| Authentication | Public |
| Required role and permissions | None; the account is created in an unverified state per policy |
| Request parameters | Body: `email`, `password`, optional `fullName` |
| Response | `201` `{ "user": { … } }` |
| Status codes | `201`, `400`, `409`, `429` |
| Validation rules | Email format and normalisation; password policy; unknown fields rejected |
| Possible error responses | `validation_failed`, `email_already_exists`, `rate_limited` |

**Request body:**

```json
{
  "email": "rahim@example.com",
  "password": "Str0ng-Pass!",
  "fullName": "Rahim Uddin"
}
```

**Response (201):**

```json
{
  "user": {
    "id": "66f1a1b2c3d4e5f607180001",
    "email": "rahim@example.com",
    "emailVerified": false,
    "status": "pendingVerification",
    "role": "Passenger"
  }
}
```

---

### 2.2 POST /api/v1/auth/login

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/login` |
| Purpose | Verify credentials and start a Better Auth database session (FR-10, FR-78) |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Body: `emailNormalized`, `password` |
| Response | `200` `{ "user": { … }, "expiresAt": "2026-11-29T09:40:02Z" }` — session cookie set |
| Status codes | `200`, `400`, `401`, `429` |
| Validation rules | Identifier normalisation check; generic failure message; throttling |
| Possible error responses | `validation_failed`, `authentication_failed`, `rate_limited` |

**Request body:**

```json
{
  "emailNormalized": "rahim@example.com",
  "password": "Str0ng-Pass!"
}
```

---

### 2.3 POST /api/v1/auth/logout

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/logout` |
| Purpose | Revoke the current session server-side (FR-78) |
| Authentication | Session |
| Required role and permissions | None (any authenticated user) |
| Request parameters | None |
| Response | `204` No content |
| Status codes | `204`, `401` |
| Validation rules | None |
| Possible error responses | `authentication_failed` |

---

### 2.4 POST /api/v1/auth/logout/all

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/logout/all` |
| Purpose | Revoke all sessions for the current user (FR-78) |
| Authentication | Session (Passenger) |
| Required role and permissions | None |
| Request parameters | None |
| Response | `204` No content |
| Status codes | `204`, `401` |
| Validation rules | None |
| Possible error responses | `authentication_failed` |

---

### 2.5 POST /api/v1/auth/password/reset

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/password/reset` |
| Purpose | Start a single-use, expiring password reset token by email (FR-11) |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Body: `email` |
| Response | `202` (accepted; no enumeration) `{ "message": "If the account exists, a reset token has been issued." }` |
| Status codes | `202`, `400`, `429` |
| Validation rules | Email format; generic response regardless of account existence |
| Possible error responses | `validation_failed`, `rate_limited` |

---

### 2.6 POST /api/v1/auth/password/reset/confirm

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/password/reset/confirm` |
| Purpose | Consume a reset token and set a new password (FR-11) |
| Authentication | Public (token-authenticated) |
| Required role and permissions | None |
| Request parameters | Body: `token`, `password` |
| Response | `204` No content |
| Status codes | `204`, `400`, `401` |
| Validation rules | Token format and single-use semantics; password policy |
| Possible error responses | `validation_failed`, `token_invalid`, `authentication_failed` |

---

### 2.7 POST /api/v1/auth/password/change

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/auth/password/change` |
| Purpose | Change the current user's password, revoking other sessions (FR-12, FR-78) |
| Authentication | Session (Passenger) |
| Required role and permissions | None (self-service) |
| Request parameters | Body: `currentPassword`, `newPassword` |
| Response | `204` No content |
| Status codes | `204`, `400`, `401`, `422` |
| Validation rules | Current password verification; password policy; new password differs |
| Possible error responses | `validation_failed`, `authentication_failed` |

---

### 2.8 GET /api/v1/auth/sessions

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/auth/sessions` |
| Purpose | List the current user's active sessions (FR-78, UX P-20) |
| Authentication | Session (Passenger) |
| Required role and permissions | None (self-service) |
| Request parameters | Query: `limit`, `cursor` (cursor-based) |
| Response | `200` `{ "sessions": [ { "id", "createdAt", "lastSeenAt", "expiresAt", "absoluteExpiresAt", "current" } ] }` |
| Status codes | `200`, `401` |
| Validation rules | None |
| Possible error responses | `authentication_failed` |

---

## 3. Users module

### 3.1 GET /api/v1/users/me

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/users/me` |
| Purpose | Read the authenticated passenger's own profile (FR-12) |
| Authentication | Session (Passenger) |
| Required role and permissions | Passenger |
| Request parameters | None |
| Response | `200` `{ "user": { … } }` |
| Status codes | `200`, `401`, `403` |
| Validation rules | Session must be active |
| Possible error responses | `authentication_failed`, `authorisation_denied` |

---

### 3.2 PATCH /api/v1/users/me

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/users/me` |
| Purpose | Update self-service contact details; email change requires verification before it takes effect (FR-12) |
| Authentication | Session (Passenger) |
| Required role and permissions | Passenger |
| Request parameters | Body: `profile?: { fullName?, phone?, language? }`, `password?: string` |
| Response | `200` `{ "user": { … } }` |
| Status codes | `200`, `400`, `401`, `403`, `409` |
| Validation rules | Unknown fields rejected; email change goes through verification |
| Possible error responses | `validation_failed`, `authentication_failed`, `authorisation_denied` |

---

### 3.3 GET /api/v1/users/me/bookings

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/users/me/bookings` |
| Purpose | List the authenticated passenger's bookings, newest first (FR-22, UX P-18) |
| Authentication | Session (Passenger) |
| Required role and permissions | Passenger |
| Request parameters | Query: `state?`, `limit`, `cursor` |
| Response | `200` `{ "bookings": [ … ] }` |
| Status codes | `200`, `401`, `403` |
| Validation rules | Cursor-based pagination; own bookings only |
| Possible error responses | `authentication_failed`, `authorisation_denied`, `not_found` |

---

## 4. Stations module

### 4.1 GET /api/v1/stations

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/stations` |
| Purpose | List reference stations (search, pickers) |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Query: `status` (default `active`), `limit`, `cursor` |
| Response | `200` `{ "stations": [ … ] }` |
| Status codes | `200`, `400`, `429` |
| Validation rules | `status` enum `active`/`inactive`; cursor pagination |
| Possible error responses | `validation_failed`, `rate_limited` |

---

### 4.2 GET /api/v1/stations/{code}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/stations/{code}` |
| Purpose | Fetch one station by code |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `code` (station code) |
| Response | `200` `{ "station": { … } }` |
| Status codes | `200`, `404` |
| Validation rules | Code format |
| Possible error responses | `not_found` |

---

## 5. Trains module

### 5.1 GET /api/v1/trains

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/trains` |
| Purpose | List train identities and default compositions for the catalogue (P-46) and the read-only Operator trains list |
| Authentication | Admin or Operator |
| Required role and permissions | Admin or Operator (read-only) |
| Request parameters | None |
| Response | `200` `{ "data": [ … ] }` |
| Status codes | `200`, `401`, `403` |
| Validation rules | None |
| Possible error responses | `authentication_failed`, `authorisation_denied` |

### 5.2 POST /api/v1/trains

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/trains` |
| Purpose | Insert a new train into the catalogue (P-46 insert form) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Body: `number` (1–6 characters), `name`, `operatorName`, `origin`, `destination`, `departureTime`, `arrivalTime`, optional `classFares` (1–4 entries, each with `classCode` — `AC_BERTH`, `AC_SEAT`, `SNIGDHA`, or `SHOVON_CHAIR` — and integer `fare` BDT ≥ 0), optional legacy `fare` (integer BDT ≥ 0), optional `capacity` (integer ≥ 1), and `coaches` (1–30 entries). Each coach has `code` (`A1`/`B12`), `classCode`, `seatCount` (integer 1–120), and optional `seatNumbers` (1–120 whole numbers from 1–999, unique within the coach). Omit `seatNumbers` to have the server generate `1..seatCount`. |
| Response | `201` `{ "data": { … }, "meta": { "coachCount": 3, "seatCount": 70 } }` — the created train with server-computed `fare` (lowest class fare), `capacity`, `defaultComposition`, `status: "active"`, and `schemaVersion: 1` |
| Status codes | `201`, `400`, `401`, `403`, `409` |
| Validation rules | Train number unique; number, name, operator name, origin, destination, departure time, arrival time, and at least one coach required; `classFares` required unless the legacy `fare` is supplied; exactly one fare per class used by the coaches and no fare for a class with no coach; every fare is a whole BDT value ≥ 0; `fare`, when supplied, must equal the lowest class fare and is otherwise derived server-side; coach codes unique within the train; every coach has a valid class and a positive seat count; seat numbers are unique within their coach and must equal `seatCount` in number; `capacity`, when supplied, must equal the total configured seats; unknown keys rejected |
| Possible error responses | `validation_failed`, `conflict`, `authentication_failed`, `authorisation_denied` |

**Atomic creation.** The train, its coaches, and its seats are written in one MongoDB transaction, so a failure leaves no partial inventory. Where transactions are unavailable (a standalone server), the service compensates by deleting any seats, coaches, and train it created before rethrowing the error. Layout (`rows`, `columns`, `aisleAfter`, `orientation`) and coach sequence are derived server-side; the client cannot submit them.

### 5.3 PATCH /api/v1/trains/{id}

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/trains/{id}` |
| Purpose | Update an existing train in the catalogue (P-46 edit form) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Path: `id` (Mongo `_id`); body: any subset of `POST /api/v1/trains` fields plus optional `status` (`active`/`retired`); partial patch |
| Response | `200` `{ "data": { … } }` — the updated train |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409` |
| Validation rules | Only provided keys are updated; omitted fields unchanged; each provided value still validated; `status` limited to `active`/`retired`; `number` in body may rename the train but must remain unique (independent of `_id`); `classFares` replaces the whole set and must cover every class in the train's composition; `fare` is derived as the lowest class fare; a train that already has `classFares` rejects a lone `fare` patch with `400 validation_failed`; `updatedAt` refreshed server-side (not bumped for a no-op); unknown keys rejected |
| Possible error responses | `validation_failed`, `conflict`, `not_found`, `authentication_failed`, `authorisation_denied` |

### 5.4 DELETE /api/v1/trains/{id}

| Attribute | Value |
|---|---|
| Method and URL | `DELETE /api/v1/trains/{id}` |
| Purpose | Remove a train from the catalogue (P-46 delete, confirmed in UI) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Path: `id` (Mongo `_id`) |
| Response | `204` No Content |
| Status codes | `204`, `401`, `403`, `404` |
| Validation rules | Unknown train number → `404` |
| Possible error responses | `not_found`, `authentication_failed`, `authorisation_denied` |

### 5.5 GET /api/v1/trains/search

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/trains/search` |
| Purpose | Public train search for P-02; journey filters are applied in MongoDB |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Query, all optional: `from`, `to` (case-insensitive partial station match, ≤ 120 characters), `passengers` (integer ≥ 1). No parameters returns the full catalogue |
| Response | `200` `{ "data": [ … ] }` — matching trains ordered by train number |
| Status codes | `200`, `400` |
| Validation rules | `from`/`to` are matched literally (regex metacharacters escaped); `passengers` must be a whole number ≥ 1; when `passengers > 1` a train must have `capacity ≥ passengers`; unknown query keys ignored |
| Possible error responses | `validation_failed` |

### 5.6 GET /api/v1/trains/{id}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/trains/{id}` |
| Purpose | Public single-train read for the P-04 seat page; returns catalogue facts only, never live seat availability |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `id` (Mongo `_id`) |
| Response | `200` `{ "data": { … } }` — the train with `defaultComposition` |
| Status codes | `200`, `404` |
| Validation rules | Malformed or unknown `id` → `404`; `defaultComposition` may be empty, in which case the page shows class/capacity fallback |
| Possible error responses | `not_found` |

### 5.7 GET /api/v1/trains/{id}/roster

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/trains/{id}/roster` |
| Purpose | Dated passenger and seat roster for the P-46 train detail view: train facts plus every seat occupied on one travel date |
| Authentication | Admin or Operator |
| Required role and permissions | Admin or Operator (read-only) |
| Request parameters | Path: `id` (Mongo `_id`); query: `travelDate` (`YYYY-MM-DD`, required, not in the past) |
| Response | `200` `{ "data": { "train": { "id", "number", "name", "operatorName", "origin", "destination", "departureTime", "arrivalTime", "fare", "classFares", "capacity", "status" }, "travelDate": "2026-12-12", "generatedAt": "…", "counts": { "seatCount", "sold", "held", "available", "blocked" }, "classes": [ { "classCode", "label", "seatCount", "sold", "held", "available", "fareMinor" } ], "coaches": [ { "id", "code", "classCode", "classLabel", "sequence", "seatCount", "counts": { "sold", "held", "available", "blocked" }, "occupants": [ { "seatNumber", "displayLabel", "passengerName", "bookingReference", "bookingState", "paid" } ] } ] } }` |
| Status codes | `200`, `400`, `401`, `403`, `404` |
| Validation rules | Occupancy comes from `seatLegs` for `(trainId, travelDate)`: a seat is occupied when the leg is `sold`, or `held` with an unexpired `expiresAt`; expired holds are ignored even before the TTL sweeper removes them. Each leg is joined to its booking and to the passenger whose `seat.seatId` matches, so the roster cannot disagree with the seat map. Released legs (cancelled or refunded bookings) are absent. A hold whose passengers are not attached yet reports `passengerName: null`. Coaches follow `sequence`; occupants sort by natural seat label. No per-booking money, date of birth, or contact detail is returned; the only money is public catalogue fare data (`fare`, `classFares[]`, and `classes[].fareMinor`) |
| Possible error responses | `validation_failed`, `authentication_failed`, `authorisation_denied`, `not_found` |

---

## 6. Routes module

### 6.1 GET /api/v1/routes/{code}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/routes/{code}` |
| Purpose | Fetch a route with its ordered stops |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `code` (route code) |
| Response | `200` `{ "route": { … } }` |
| Status codes | `200`, `404` |
| Validation rules | At least two stops; ordered |
| Possible error responses | `not_found` |

---

## 7. Schedules module

### 7.1 GET /api/v1/schedules/{code}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/schedules/{code}` |
| Purpose | Fetch a recurring timetable rule |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `code` (schedule code) |
| Response | `200` `{ "schedule": { … } }` |
| Status codes | `200`, `404` |
| Validation rules | `departureTimeLocal`, `runningDays`, validity window |
| Possible error responses | `not_found` |

---

## 8. Coaches and seats module

### 8.1 GET /api/v1/services/{serviceId}/coaches

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/services/{serviceId}/coaches` |
| Purpose | List coaches composed on a dated service |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `serviceId` (service id) |
| Response | `200` `{ "coaches": [ … ] }` |
| Status codes | `200`, `404` |
| Validation rules | Composition version integrity |
| Possible error responses | `not_found` |

---

### 8.2 GET /api/v1/services/{serviceId}/coaches/{coachId}/seats

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/services/{serviceId}/coaches/{coachId}/seats` |
| Purpose | List seats of one coach on one service, with state |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `serviceId`, `coachId` |
| Response | `200` `{ "coach": { … }, "seats": [ … ] }` |
| Status codes | `200`, `404` |
| Validation rules | Seat state enum; blocked/removed excluded from sale |
| Possible error responses | `not_found` |

---

> **Implementation note (2026-12-07).** Dated `services`; `journey` segments do not exist in the
> current catalogue, so the implemented endpoints below are scoped to a train document (`trains._id`)
> and treat the whole run as one inventory unit. They replace 8.1/8.2 for the current UI. When
> `services` and journey segments are introduced, the service-scoped contracts above become
> authoritative and the train-scoped routes become an alias or are retired.

### 8.3 GET /api/v1/trains/{id}/coaches

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/trains/{id}/coaches` |
| Purpose | Composition plus live availability for the P-04 seat map |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `id` (train `_id`); query: `travelDate` (`YYYY-MM-DD`, required) |
| Response | `200` `{ "data": { "trainId", "trainNumber", "trainName", "travelDate", "fareMinor", "currency", "classes": [ … ], "coaches": [ … ], "generatedAt" } }` |
| Status codes | `200`, `400`, `404` |
| Validation rules | Malformed or unknown `_id` → `404`; `travelDate` must be a real calendar date and cannot be in the past → `400 validation_failed`; availability is derived from `seatLegs` scoped to `(trainId, travelDate)` (`sold` → booked, unexpired `held` → held, expired holds free); seat docs with status `blocked`/`removed` are never sellable |
| Possible error responses | `validation_failed`, `not_found` |

Each coach carries `id`, `code`, `classCode`, `classLabel`, `sequence`, `seatCount`, `layout`,
`counts` (`available`, `held`, `booked`, `blocked`), and `seats[]` with `id`, `seatNumber`,
`displayLabel`, `row`, `column`, `position`, `berthType`, and live `status`
(`available`, `held`, `booked`, `blocked`). `classes[]` aggregates seats per travel class and
carries that class's `fareMinor`, resolved from `classFares`. The top-level `fareMinor` is the
lowest class fare for the train ("from" fare); trains created before class pricing fall back to
`trains.fare` for every class. A class with no resolvable fare is returned with `fareMinor: null`
and cannot be held. `travelDate` echoes the requested run and scopes every seat status; a seat
booked for one date remains available on other dates.

### 8.4 POST /api/v1/trains/{id}/coaches

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/trains/{id}/coaches` |
| Purpose | Admin adds a coach and generates its seat documents |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request body | `{ "code": "A1", "classCode": "AC_BERTH", "seatCount": 32, "layout": { "rows": 8, "columns": 4, "aisleAfter": 2, "orientation": "forward" }, "sequence"?: 1 }` |
| Response | `201` `{ "data": { "coach": { … }, "seatCount": 32 } }` |
| Status codes | `201`, `400`, `401`, `403`, `404`, `409` |
| Validation rules | Code matches `A1`/`B12`; `classCode` is one of `AC_BERTH`, `AC_SEAT`, `SNIGDHA`, `SHOVON_CHAIR`; `seatCount ≤ rows × columns`; unique `(trainId, code)` |
| Possible error responses | `validation_failed`, `authentication_failed`, `forbidden`, `not_found`, `conflict` |

### 8.5 PATCH /api/v1/trains/{id}/coaches/{coachId}

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/trains/{id}/coaches/{coachId}` |
| Purpose | Admin changes a coach class or removes it from sale |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request body | `{ "classCode"?: "SNIGDHA", "status"?: "active" \| "removed" }` |
| Response | `200` `{ "data": { …coach } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409` |
| Validation rules | Removing a coach with sold or unexpired held legs → `409` |
| Possible error responses | `validation_failed`, `authentication_failed`, `forbidden`, `not_found`, `conflict` |

---

## 9. Search module

### 9.1 GET /api/v1/services

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/services` |
| Purpose | Search services by origin, destination, travel date, and optional class; returns stops, fare per class, and availability |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Query: `originStationId`, `destinationStationId`, `travelDate` (`YYYY-MM-DD`), `classCode?`, `sort?`, `limit`, `cursor` |
| Response | `200` `{ "services": [ … ] }` |
| Status codes | `200`, `400`, `404`, `429` |
| Validation rules | Origin and destination required and distinct; date format; no sale of cancelled services |
| Possible error responses | `validation_failed`, `rate_limited` |

**Example response:**

```json
{
  "services": [
    {
      "id": "66f1a1b2c3d4e5f607180051",
      "code": "701-2026-11-29",
      "departureAt": "2026-11-29T01:30:00Z",
      "stops": [
        { "stationId": "66f1a1b2c3d4e5f607180011", "seq": 0, "departureAt": "2026-11-29T01:30:00Z", "arrivalAt": null },
        { "stationId": "66f1a1b2c3d4e5f607180013", "seq": 2, "departureAt": "2026-11-29T06:15:00Z", "arrivalAt": "2026-11-29T06:10:00Z" }
      ],
      "classes": [
        { "classCode": "AC_CHAIR", "available": 11, "fareMinor": 125000, "currency": "BDT" }
      ]
    }
  ]
}
```

---

## 10. Seat reservations module

### 10.1 GET /api/v1/services/{serviceId}/availability

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/services/{serviceId}/availability` |
| Purpose | Compute seat availability for a service and class for the requested segments |
| Authentication | Public |
| Required role and permissions | None |
| Request parameters | Path: `serviceId`; query: `classCode`, `segmentIndexes` (comma list, e.g. `1,2`) |
| Response | `200` `{ "serviceId": "…", "classCode": "…", "availableSeats": [ … ] }` |
| Status codes | `200`, `400`, `404` |
| Validation rules | Segments within service bounds; class must exist |
| Possible error responses | `validation_failed`, `not_found` |

### 10.2 POST /api/v1/bookings

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/bookings` |
| Purpose | Create a booking draft and claim the seat hold in one transaction (FR-16, FR-19; DB: `bookings` + `seatLegs`) |
| Authentication | Passenger; or public only if `DQ-16` permits guest booking |
| Required role and permissions | Passenger; Operator/Admin have read-only access to the created booking |
| Request parameters | Header: `Idempotency-Key` (required); body |
| Request body | `{ "serviceId": "…", "journey": { … }, "passengers": [ … ], "contact": { … } }` |
| Response | `201` `{ "booking": { … }, "hold": { "state": "Held", "expiresAt": "…" } }`; `409` `{ "problem": "unavailable" }` |
| Status codes | `201`, `400`, `401`, `403`, `409`, `422`, `429` |
| Validation rules | Server-computed fare (FR-17); passengers 1..CP-03 (FR-24); journey origin ≠ destination; segments contiguous (FR-18); fare must exist (FA-07) |
| Possible error responses | `validation_failed`, `resource_unavailable`, `state_not_permitted`, `conflict` |

**Request body:**

```json
{
  "serviceId": "66f1a1b2c3d4e5f607180051",
  "journey": {
    "originStationId": "66f1a1b2c3d4e5f607180011",
    "destinationStationId": "66f1a1b2c3d4e5f607180013",
    "originSeq": 0,
    "destinationSeq": 2,
    "segmentIndexes": [1, 2],
    "departureAt": "2026-11-29T01:30:00Z",
    "arrivalAt": "2026-11-29T06:10:00Z"
  },
  "passengers": [
    {
      "passengerId": "66f1a1b2c3d4e5f607180141",
      "fullName": "Rahim Uddin",
      "dateOfBirth": "1990-01-01",
      "gender": "M",
      "fareMinor": 125000
    }
  ],
  "contact": {
    "name": "Rahim Uddin",
    "email": "rahim@example.com",
    "emailNormalized": "rahim@example.com"
  }
}
```

**Response (201):**

```json
{
  "booking": {
    "reference": "RM-7K4Q2P",
    "state": "Held",
    "serviceId": "66f1a1b2c3d4e5f607180051",
    "totalMinor": 125000,
    "currency": "BDT",
    "holdExpiresAt": "2026-11-29T08:43:00Z"
  },
  "hold": { "state": "Held", "expiresAt": "2026-11-29T08:43:00Z" }
}
```

---

> **Implementation note (2026-12-07).** The hold endpoints below are the current, narrower
> implementation of 10.2: they claim seats before passenger details rather than accepting
> passengers in the same request. `POST /api/v1/bookings` remains the target contract once
> payment and journey segments exist. A hold is a booking in `Held` with `seatLegs`; there is no
> separate holds collection. Expiry is ten minutes (provisional `CP-01`, see the decision log).
> Since 2026-12-08 a hold also carries `travelDate`; inventory is scoped per date until dated
> `services` exist (provisional, blocked on `DQ-23`).

### 10.3 POST /api/v1/holds

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/holds` |
| Purpose | Atomically claim one coach's seats for the signed-in passenger and start the hold timer |
| Authentication | Passenger (session cookie) |
| Required role and permissions | Signed-in user; the hold records them as `purchaserId` |
| Request body | `{ "trainId": "…", "travelDate": "YYYY-MM-DD", "coachId": "…", "seatIds": ["…", "…"] }` |
| Response | `201` `{ "data": { "reference", "state": "Held", "travelDate", "seats", "fareMinor", "totalMinor", "currency", "expiresAt", "remainingSeconds", … } }` |
| Status codes | `201`, `400`, `401`, `409`, `422` |
| Validation rules | `travelDate` is a real calendar date and cannot be in the past; 1..9 distinct seats per request (technical guard, not `CP-03`); every seat must belong to the coach and train and be `available` for that date; train must be `active` and have a fare; totals computed by the server |
| Possible error responses | `validation_failed`, `authentication_failed`, `resource_unavailable`, `fare_unavailable`, `state_not_permitted` |

The unique `(trainId, seatId, travelDate)` index on `seatLegs` is the concurrency guarantee for a
dated run. A failed multi-seat claim deletes its partial legs and returns `409` with one
`errors[].message` per lost seat, e.g. `"C1-01 was just taken"`. Expired holds are taken over with
a conditional update before an insert is attempted.

### 10.4 GET /api/v1/holds/{reference}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/holds/{reference}` |
| Purpose | Read the hold, its seats, passengers, and remaining time |
| Authentication | Passenger (own), Operator, or Admin |
| Required role and permissions | Owner or Operator/Admin read |
| Response | `200` `{ "data": { …hold } }` |
| Status codes | `200`, `401`, `403`, `404`, `410` |
| Validation rules | An unexpired `Held` is returned; an elapsed hold is expired on read and returns `410 hold_expired` |
| Possible error responses | `authentication_failed`, `forbidden`, `not_found`, `hold_expired`, `state_not_permitted` |

### 10.5 PATCH /api/v1/holds/{reference}/passengers

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/holds/{reference}/passengers` |
| Purpose | Attach one passenger per held seat and the contact snapshot (P-05) |
| Authentication | Passenger (own) |
| Required role and permissions | Owner only |
| Request body | `{ "passengers": [{ "fullName", "dateOfBirth", "gender", "isPurchaser"? }], "contact": { "name", "email" } }` |
| Response | `200` `{ "data": { …hold } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409`, `410` |
| Validation rules | Passenger count must equal held seats; `dateOfBirth` is a real past date; names and contact validated by Zod; the hold must still be `Held` |
| Possible error responses | `validation_failed`, `authentication_failed`, `forbidden`, `not_found`, `state_not_permitted`, `hold_expired` |

### 10.6 DELETE /api/v1/holds/{reference}

| Attribute | Value |
|---|---|
| Method and URL | `DELETE /api/v1/holds/{reference}` |
| Purpose | Release held seats immediately |
| Authentication | Passenger (own) |
| Required role and permissions | Owner only |
| Response | `200` `{ "data": { "reference", "state": "Cancelled" \| "Expired" } }` |
| Status codes | `200`, `401`, `403`, `404`, `409` |
| Validation rules | Repeated release is idempotent; a confirmed booking cannot be released here |
| Possible error responses | `authentication_failed`, `forbidden`, `not_found`, `state_not_permitted` |

A background sweeper expires elapsed holds every 30 seconds even when no user is active, and
runs once at startup; the TTL index on `seatLegs.expiresAt` is only cleanup, not correctness.

---

## 11. Bookings module

### 11.1 GET /api/v1/bookings/{ref}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/bookings/{ref}` |
| Purpose | Fetch a booking by its opaque reference (FR-21, FR-44) |
| Authentication | Passenger (own only), Operator, or Admin |
| Required role and permissions | Passenger own; Operator/Admin read |
| Request parameters | Path: `ref` (booking reference) |
| Response | `200` `{ "booking": { … } }` |
| Status codes | `200`, `401`, `403`, `404` |
| Validation rules | Reference format |
| Possible error responses | `authentication_failed`, `authorisation_denied`, `not_found` |

---

### 11.2 GET /api/v1/bookings

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/bookings` |
| Purpose | Search bookings for the back office (FR-61, FR-69; screen P-25) |
| Authentication | Session cookie |
| Required role and permissions | Operator/Admin; a Passenger session is refused |
| Request parameters | Query: `q?`, `state?`, `from?`, `to?`, `limit` (1–100, default `20`), `cursor?` |
| Response | `200` `{ "bookings": [ … ], "nextCursor": "…" \| null }` |
| Status codes | `200`, `400`, `401`, `403`, `429`, `503` |
| Validation rules | `q` must resolve to a booking reference or an email address; `state` is the closed `bookingStates` set; `from`/`to` are `YYYY-MM-DD` with `from <= to`; `limit` 1–100; unknown query keys are rejected; no Mongo `ObjectId` appears in the payload |
| Possible error responses | `authentication_failed`, `forbidden`, `validation_failed`, `rate_limited` |

Rows are sorted newest first on `(createdAt, _id)`; the opaque base64url cursor encodes both
fields, so bookings created in the same millisecond cannot be skipped or repeated across pages.
The page returns `limit + 1` rows internally and exposes `nextCursor` only while more rows remain.
`Cache-Control: no-store` is set because the list changes with every booking.

`q` is the single P-25 search box, resolved by shape rather than by a separate field per source:
a value matching the `RM-` reference pattern is matched exactly (trimmed, uppercased); a full
email address is matched case-insensitively against `purchaserEmail`. Anything else is
`400 validation_failed` with `field: "q"` instead of a silent empty result. The email comparison
uses `$toLower`, so it is a search aid and not an index-backed bulk path.

`from`/`to` bound the **travel date** inclusively, matching how the availability and hold routes
already treat `travelDate` (`YYYY-MM-DD` string comparison). A reversed range returns
`400 validation_failed` with `field: "to"`.

**Deferred filters.** P-25 also lists a phone search, a train filter, and a CSV export, and the
earlier draft of this section listed `purchaserPhone` and `serviceId`. None of these four is
implemented: `bookings` carries no phone (only `users.phone`, whose collection is blocked on
`DQ-22`), there is no services/schedules model — a booking points at `trainId` — the train filter
was left for a follow-up, and no export exists. They are documented as deferred rather than
accepted and silently ignored. `GET /api/v1/admin/bookings` (§14.1) remains a duplicate listing in
this document; the live surface is this section only.

**Row shape.** Public identifiers only: never a Mongo `_id`, never `purchaserId`. `state`, `paid`,
and `paidAt` are the stored server values, not anything the client supplied. `purchaser.name` is
the booking contact name, falling back to the passenger flagged `isPurchaser`, then `null` (the
email is always present).

**Paid flag.** `paid`/`paidAt` are read from the `bookings` document, which the server-side payment
verification path writes once a capture is validated. A booking seeded directly into `Confirmed`
without a payment therefore reports `paid: false` — the field reflects what happened, not what the
state implies. The list never infers payment from the state.

`totalMinor` (integer minor units, BDT) is appended **only for an Admin**. An Operator response
omits every money key, consistent with §14.11 — the field is absent server-side, not hidden in the
web tier.

```json
{
  "bookings": [
    {
      "reference": "RM-N7PTZ3",
      "state": "Confirmed",
      "paid": false,
      "paidAt": null,
      "purchaser": { "name": "Acton Vinson", "email": "itsatikhasananik@gmail.com" },
      "train": { "number": "826", "name": "Winifred Calderon 123456" },
      "travelDate": "2026-12-08",
      "coachCode": "B1",
      "classCode": "SNIGDHA",
      "passengerCount": 1,
      "seatCount": 1,
      "createdAt": "2026-12-08T20:57:09.989Z",
      "updatedAt": "2026-12-08T20:57:54.578Z",
      "totalMinor": 45000
    }
  ],
  "nextCursor": null
}
```

The same request as an Operator returns the identical rows without the `totalMinor` key.

---

### 11.3 POST /api/v1/bookings/{ref}/cancel

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/bookings/{ref}/cancel` |
| Purpose | Cancel a booking and start the automatic refund (FR-44, FR-46, FR-47, FR-51) |
| Authentication | Admin or Operator |
| Required role and permissions | Admin or Operator; the reference comes from the P-25 back-office list |
| Request parameters | Path: `ref`; body: `{ "reason": "…" }` (5–500 characters, mandatory) |
| Response | `200` `{ "data": { "booking": { … }, "outcome": "…", "refund": { … } } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `422` |
| Validation rules | Cancellable states are `Held`, `PaymentPending`, `Confirmed`, `Failed`, and `Expired`; the refund amount comes from the captured payment, never from the request |
| Possible error responses | `not_found`, `state_not_permitted`, `validation_failed` |

**Preview:** `GET /api/v1/bookings/{ref}/cancel-preview` returns `{ data: { booking, cancellation } }`,
where `cancellation.eligible` says whether the state may be cancelled and `cancellation.refund`
carries `applicable`, `policy`, `policyVersion`, and `destination`. FR-46/FR-47 require the rule and
the amount before confirmation, so `amountMinor` is included for an Admin and omitted for an
Operator; an ineligible booking is a `200` with `eligible: false`, not an error. An unknown reference
is `404 not_found`.

**Implementation notes (backend, 2026-12-10)**

- The booking moves to `Cancelled` in one conditional update, so a second click or a racing payment
  callback cannot claim it twice; the seats (`seatLegs`) for that travel date are released.
- The refund follows `08` §3.15 with `requestKey` = `cancel:{bookingId}`, so a repeated request can
  never create a second reversal. `policyVersion` is the provisional `CP-06/provisional-v1`.
- `outcome` is one of `cancelled` (reversal completed), `cancelled_refund_processing`,
  `cancelled_refund_failed`, or `cancelled_without_refund` (no captured payment). A failed reversal
  still cancels the booking and stores the reason on `refunds.failure`; the row is the retry record.
- When the reversal completes, `payments.refundedMinor` grows and the booking becomes `Refunded`
  (08 line 1213). Cancellation and refund state changes are audited.
- Both staff roles may cancel; this overrides P-26/P-27's "refund approval only for Admin" and is
  recorded as a provisional decision in `docs/agile/decision-log.md`.

---

### 11.4 POST /api/v1/bookings/{ref}/repair

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/bookings/{ref}/repair` |
| Purpose | Controlled repair for an operator (FR-73, FR-68, FR-74) |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin; a repair that would confirm a payment without gateway verification is never offered (FR-30) |
| Request parameters | Path: `ref`; body: `{ "repairType": "…" , "reason": "…" , "evidence": { … } }` |
| Response | `200` `{ "booking": { … } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409`, `422` |
| Validation rules | Mandatory reason; mandatory before/after diff |
| Possible error responses | `authorisation_denied`, `not_found`, `state_not_permitted` |

---

## 12. Payments module

### 12.1 POST /api/v1/bookings/{ref}/payments

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/bookings/{ref}/payments` |
| Purpose | Initiate a payment attempt for a held booking through SSLCommerz; the amount comes from the booking total (FR-27, FR-28, FR-37) |
| Authentication | Passenger (own) |
| Required role and permissions | Passenger |
| Request parameters | Path: `ref`; header: `Idempotency-Key` (required); body: `{ "bookingId": "…" }` |
| Response | `201` `{ "payment": { … }, "checkoutUrl": "https://checkout.sslcommerz.com/…" }` |
| Status codes | `201`, `400`, `401`, `403`, `404`, `409`, `422` |
| Validation rules | Booking must be `Held`; server-computed total and currency must match; one active attempt per booking |
| Possible error responses | `resource_unavailable`, `state_not_permitted`, `conflict` |

---

### 12.2 GET /api/v1/bookings/{ref}/payments/{paymentId}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/bookings/{ref}/payments/{paymentId}` |
| Purpose | Read one payment attempt and its event history for support (FR-37, FR-74) |
| Authentication | Passenger (own), Operator, or Admin |
| Required role and permissions | Passenger own; Operator/Admin read |
| Request parameters | Path: `ref`, `paymentId` |
| Response | `200` `{ "payment": { … } }` |
| Status codes | `200`, `401`, `403`, `404` |
| Validation rules | Attempt belongs to the booking |
| Possible error responses | `authorisation_denied`, `not_found` |

---

## 13. Tickets module

### 13.1 GET /api/v1/tickets/{ref}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/tickets/{ref}` |
| Purpose | Retrieve the ticket for a booking reference, for the owning passenger (reference + contact) or an authorised operator/admin (FR-40, FR-44, FR-71) |
| Authentication | Passenger (own booking via guest lookup), Operator, or Admin |
| Required role and permissions | Passenger own; Operator/Admin read |
| Request parameters | Path: `ref` (booking reference) |
| Response | `200` `{ "ticket": { … } }` |
| Status codes | `200`, `401`, `403`, `404` |
| Validation rules | Ticket exists only for a `Confirmed` booking; one active ticket per passenger |
| Possible error responses | `authorisation_denied`, `not_found`, `state_not_permitted` |

---

### 13.2 POST /api/v1/tickets/{ref}/resend

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/tickets/{ref}/resend` |
| Purpose | Request a ticket re-send and delivery status update (FR-45, FR-57, FR-72) |
| Authentication | Passenger (own), Operator, or Admin |
| Required role and permissions | Passenger own; Operator/Admin read/send |
| Request parameters | Path: `ref`; header: `Idempotency-Key` (required) |
| Response | `200` `{ "delivery": { … } }` |
| Status codes | `200`, `401`, `403`, `404`, `429` |
| Validation rules | Subject to CP-15 retry budget and anti-spam limits |
| Possible error responses | `rate_limited`, `not_found` |

---

## 14. Admin module

### 14.1 GET /api/v1/admin/bookings

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/bookings` |
| Purpose | Back-office booking search |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin |
| Request parameters | Query: `reference?`, `purchaserEmail?`, `purchaserPhone?`, `state?`, `serviceId?`, `from?`, `to?`, `limit`, `cursor` |
| Response | `200` `{ "bookings": [ … ], "nextCursor": "…" }` |
| Status codes | `200`, `401`, `403`, `429` |
| Validation rules | Cursor pagination |
| Possible error responses | `authentication_failed`, `authorisation_denied`, `rate_limited` |

> **Duplicate listing.** This section repeats §11.2. The implemented route is
> `GET /api/v1/bookings` (§11.2); `/api/v1/admin/bookings` is not mounted, so the two surfaces
> cannot drift into different contracts. Read §11.2 for the live parameters, row shape, and the
> Admin-only money rule.

---

### 14.2 GET /api/v1/admin/bookings/{ref}

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/bookings/{ref}` |
| Purpose | Booking detail with payment attempts, notification history, audit trail (FR-61) |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin |
| Request parameters | Path: `ref` |
| Response | `200` `{ "booking": { … } }` |
| Status codes | `200`, `401`, `403`, `404` |
| Validation rules | None |
| Possible error responses | `authorisation_denied`, `not_found` |

---

### 14.3 GET /api/v1/admin/reconciliation

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/reconciliation` |
| Purpose | Match verified payments and refunds against gateway settlement data (FR-67) |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin |
| Request parameters | Query: `from`, `to` |
| Response | `200` `{ "matches": [ … ], "unmatched": [ … ] }` |
| Status codes | `200`, `400`, `401`, `403` |
| Validation rules | Date range within retention |
| Possible error responses | `validation_failed`, `authorisation_denied` |

---

### 14.4 GET /api/v1/admin/reports

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/reports` |
| Purpose | Bookings, revenue captured, refunds, occupancy per service (FR-66) |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin |
| Request parameters | Query: `from`, `to`, `serviceId?` |
| Response | `200` `{ "bookings": 0, "revenueMinor": 0, "refundsMinor": 0, "occupancy": [ … ] }` |
| Status codes | `200`, `400`, `401`, `403` |
| Validation rules | Date range within retention |
| Possible error responses | `validation_failed`, `authorisation_denied` |

---

### 14.5 PUT /api/v1/admin/parameters/{key}

| Attribute | Value |
|---|---|
| Method and URL | `PUT /api/v1/admin/parameters/{key}` |
| Purpose | Create a new version of a policy parameter; effective-dated and audited (FR-70) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Path: `key` (`CP-01`…`CP-18`); body: `{ "version": 2, "value": 900, "reason": "…" }` |
| Response | `201` `{ "parameter": { … } }` |
| Status codes | `201`, `400`, `401`, `403`, `409`, `422` |
| Validation rules | Version increments; value type and bounds per parameter |
| Possible error responses | `validation_failed`, `conflict`, `authorisation_denied` |

---

### 14.6 GET /api/v1/admin/users

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/users` |
| Purpose | Back-office user list and role management data (FR-76) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Query: `role?`, `status?`, `limit`, `cursor` |
| Response | `200` `{ "users": [ … ] }` |
| Status codes | `200`, `401`, `403` |
| Validation rules | Role enum limited to `Passenger`, `Operator`, `Admin` (FR-79) |
| Possible error responses | `authentication_failed`, `authorisation_denied` |

---

### 14.7 PATCH /api/v1/admin/users/{id}/role

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/admin/users/{id}/role` |
| Purpose | Assign a role to a user (FR-76) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Path: `id` (user id); body: `{ "role": "Operator" }` |
| Response | `200` `{ "user": { … } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409` |
| Validation rules | No fourth role may be assigned (FR-79); the change is audited (FR-68, FR-76); the last usable Admin cannot be demoted (409); the target's sessions are revoked |
| Possible error responses | `authorisation_denied`, `validation_failed`, `not_found`, `conflict` |

---

### 14.8 PATCH /api/v1/admin/users/{id}/status

| Attribute | Value |
|---|---|
| Method and URL | `PATCH /api/v1/admin/users/{id}/status` |
| Purpose | Activate, lock, or disable an account (FR-76) |
| Authentication | Admin |
| Required role and permissions | Admin |
| Request parameters | Path: `id` (user id); body: `{ "status": "locked" }` |
| Response | `200` `{ "user": { … } }` |
| Status codes | `200`, `400`, `401`, `403`, `404`, `409` |
| Validation rules | Status is `active`, `locked`, or `disabled`; `pendingVerification` is system-assigned and rejected; the change is audited (FR-68); the last usable Admin cannot be deactivated (409); locked and disabled accounts have their sessions revoked and cannot sign in |
| Possible error responses | `authorisation_denied`, `validation_failed`, `not_found`, `conflict` |

---

### 14.9 POST /api/v1/admin/refunds

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/admin/refunds` |
| Purpose | Record or execute a refund (FR-48, FR-51, FR-65) |
| Authentication | Admin |
| Required role and permissions | Admin; approver must differ from requester where approval is required (FR-77) |
| Request parameters | Body: `{ "bookingId": "66f1a1b2c3d4e5f607180081", "amountMinor": 125000, "reasonCode": "passenger_cancel", "reasonText": "…", "requestKey": "refund:RM-7K4Q2P:1" }`; header `Idempotency-Key` required |
| Response | `201` `{ "refund": { … } }` |
| Status codes | `201`, `400`, `401`, `403`, `404`, `409`, `422` |
| Validation rules | Refund never exceeds captured minus refunded (RF-01, RF-07); append-only |
| Possible error responses | `conflict`, `state_not_permitted`, `validation_failed` |

---

### 14.10 GET /api/v1/admin/audit

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/admin/audit` |
| Purpose | Query the audit trail by entity, actor, and date range (FR-68, FR-69) |
| Authentication | Operator or Admin |
| Required role and permissions | Operator/Admin read-only |
| Request parameters | Query: `entityType?`, `entityId?`, `actorId?`, `from?`, `to?`, `limit`, `cursor` |
| Response | `200` `{ "entries": [ … ] }` |
| Status codes | `200`, `401`, `403` |
| Validation rules | Append-only; no update/delete endpoint |
| Possible error responses | `authentication_failed`, `authorisation_denied` |

---

### 14.11 GET /api/v1/dashboard/overview

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/dashboard/overview` |
| Purpose | Aggregated P-24 figures for the back-office overview, replacing sample data |
| Authentication | Session cookie |
| Required role and permissions | Admin or Operator; a Passenger session is refused |
| Request parameters | Query: `range` (`7` or `30`, default `7`) |
| Response | `200` `{ "data": { … } }` |
| Status codes | `200`, `400`, `401`, `403`, `503` |
| Validation rules | `range` is the closed set `7`/`30`; unknown query keys are rejected; no Mongo `ObjectId` appears in the payload; money is integer minor units alongside `currency: "BDT"` |
| Possible error responses | `authentication_failed`, `forbidden`, `validation_failed` |

The window is `[from, to)`, aligned to Asia/Dhaka calendar days and ending at the start of
tomorrow. Activity metrics cover that window and carry `previous`, the same metric over the
preceding equal-length window, for the delta hint. **All-time** metrics are the cumulative counts of
`users` and `trains`.

Every figure is produced by MongoDB aggregation pipelines: one `$facet` per collection. Booking
states come from `bookings`. Revenue is the sum of `paid: true` booking totals **net of completed
refunds**: each booking is joined to its captured payment (`paid: true`,
`capturedAmountMinor > 0`, latest capture) and `payments.refundedMinor` is subtracted, floored at
zero. A completed refund therefore lowers the revenue of the booking's original `paidAt` day, not
the day the reversal completed. An unpaid booking has no captured payment, and a `Processing` or
`Failed` refund has not incremented the counter, so neither changes revenue. Day buckets use
`$dateToString` on `createdAt`/`paidAt`, and `auditLogs` provides recent activity. Payment states are
taken from `payments` reduced to the highest `attemptNo` per `bookingId`, so a retried booking counts
once even after `active` is cleared.

The response is filtered **server-side by role**. An Operator omits `kpis.totalUsers`,
`kpis.newUsers`, `kpis.totalTrains`, `kpis.revenueMinor`, `trends.revenueMinor`,
`distributions.usersByRole`, `distributions.trainsByStatus`, `recent.payments`, `recent.users`, and
`totalMinor` on recent bookings; the `users` and `trains` collections are not read for that role.
Operator-only `kpis.heldNow` counts `Held` bookings whose `holdExpiresAt` is still in the future.

Metrics with no backing module are reported honestly rather than guessed: `pendingRefunds` is
always `null` (refunds are blocked on `DQ-13`) and `notAvailable` lists `pendingRefunds`,
`deliveries`, and `reconciliation`.

**Response example (Admin, trimmed):**

```json
{
  "data": {
    "role": "Admin",
    "rangeDays": 7,
    "from": "2026-12-03T18:00:00.000Z",
    "to": "2026-12-10T18:00:00.000Z",
    "generatedAt": "2026-12-10T09:07:18.761Z",
    "currency": "BDT",
    "kpis": {
      "totalBookings": { "value": 5, "previous": 0 },
      "confirmedBookings": { "value": 2, "previous": 0 },
      "pendingPayments": { "value": 0 },
      "pendingRefunds": null,
      "totalUsers": { "value": 15 },
      "newUsers": { "value": 15, "previous": 0 },
      "totalTrains": { "value": 24 },
      "revenueMinor": { "value": 0, "previous": 0 }
    },
    "trends": {
      "bookings": [{ "date": "2026-12-04", "value": 0 }],
      "confirmedBookings": [{ "date": "2026-12-04", "value": 0 }],
      "revenueMinor": [{ "date": "2026-12-04", "value": 0 }]
    },
    "distributions": {
      "bookingStates": [{ "state": "Expired", "count": 3 }, { "state": "Confirmed", "count": 2 }],
      "paymentStates": [{ "state": "Captured", "count": 2 }],
      "usersByRole": [{ "role": "Passenger", "count": 11 }],
      "trainsByStatus": [{ "status": "active", "count": 24 }]
    },
    "recent": {
      "bookings": [
        {
          "reference": "RM-W104ST",
          "trainNumber": "410",
          "trainName": "Elliott Sutton",
          "travelDate": "2027-03-11",
          "state": "Expired",
          "createdAt": "2026-12-09T18:05:32.442Z",
          "totalMinor": 5500
        }
      ],
      "audit": [
        {
          "actorRole": "Admin",
          "action": "user.status_change",
          "entityType": "user",
          "createdAt": "2026-12-09T17:24:19.725Z"
        }
      ],
      "payments": [],
      "users": [
        {
          "name": "passanger",
          "email": "passanger@gmail.com",
          "role": "Passenger",
          "createdAt": "2026-12-09T17:23:01.739Z"
        }
      ]
    },
    "notAvailable": ["pendingRefunds", "deliveries", "reconciliation"]
  }
}
```

**Response with `range` invalid:**

```json
{
  "type": "https://api.railway.example/problems/validation_failed",
  "title": "Check the request",
  "status": 400,
  "detail": "Check the request",
  "instance": "/api/v1/dashboard/overview?range=99",
  "code": "validation_failed",
  "errors": [{ "field": "range", "message": "Use a range of 7 or 30 days" }]
}
```

---

## 15. Inspector module

### 15.1 POST /api/v1/inspector/tickets/validate

| Attribute | Value |
|---|---|
| Method and URL | `POST /api/v1/inspector/tickets/validate` |
| Purpose | Validate a ticket code against the server and return a minimal verdict (FR-43, TK-03) |
| Authentication | Inspector when RQ-01 resolves; otherwise Operator/Admin within approved scope |
| Required role and permissions | Conditional on RQ-01; Operator/Admin read-only fallback |
| Request parameters | Body: `{ "code": "RM7K-4Q2P-9X3F" }` |
| Response | `200` `{ "valid": true, "passengerId": "…", "serviceId": "…", "journey": { … }, "status": "issued" }` |
| Status codes | `200`, `400`, `401`, `403`, `404` |
| Validation rules | Code hash lookup; minimal result only (no personal data beyond the traveller's own record if permitted) |
| Possible error responses | `authorisation_denied`, `not_found`, `validation_failed` |

---

### 15.2 GET /api/v1/inspector/services/{serviceId}/manifest

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/inspector/services/{serviceId}/manifest` |
| Purpose | Boarding manifest for one service (RQ-05 conditional) |
| Authentication | Inspector when RQ-01 resolves; otherwise Operator/Admin |
| Required role and permissions | Conditional on RQ-05 |
| Request parameters | Path: `serviceId` |
| Response | `200` `{ "serviceId": "…", "tickets": [ … ] }` |
| Status codes | `200`, `401`, `403`, `404` |
| Validation rules | Conditional on RQ-05 |
| Possible error responses | `authorisation_denied`, `not_found` |

---

## 16. Health module

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/health/live` |
| Purpose | Liveness: process running |
| Authentication | Public |
| Required role and permissions | None |
| Response | `200` `{ "status": "ok" }` |
| Status codes | `200` |

| Attribute | Value |
|---|---|
| Method and URL | `GET /api/v1/health/ready` |
| Purpose | Readiness: database reachable, required configuration present |
| Authentication | Public |
| Required role and permissions | None |
| Response | `200` `{ "status": "ok" }` or `503` `{ "status": "unavailable" }` |
| Status codes | `200`, `503` |

---

## 17. Example JSON contracts

### 17.1 Booking response (read)

```json
{
  "booking": {
    "_id": "66f1a1b2c3d4e5f607180081",
    "reference": "RM-7K4Q2P",
    "purchaserId": "66f1a1b2c3d4e5f607180001",
    "state": "Confirmed",
    "serviceId": "66f1a1b2c3d4e5f607180051",
    "totalMinor": 125000,
    "currency": "BDT",
    "paidAmountMinor": 125000,
    "confirmedAt": "2026-11-29T08:35:12Z",
    "fareSnapshot": {
      "fareId": "66f1a1b2c3d4e5f6071800b1",
      "version": 4,
      "totalMinor": 125000
    }
  }
}
```

### 17.2 Payment response (created)

```json
{
  "payment": {
    "_id": "66f1a1b2c3d4e5f607180091",
    "bookingId": "66f1a1b2c3d4e5f607180081",
    "attemptNo": 1,
    "provider": "sslcommerz",
    "tranId": "pay_01J8X4C2Q7",
    "amountMinor": 125000,
    "currency": "BDT",
    "state": "Initiated",
    "active": true
  },
  "checkoutUrl": "https://checkout.sslcommerz.com/attempt/..."
}
```

### 17.3 Ticket response

```json
{
  "ticket": {
    "_id": "66f1a1b2c3d4e5f6071800a1",
    "bookingId": "66f1a1b2c3d4e5f607180081",
    "passengerId": "66f1a1b2c3d4e5f607180141",
    "serviceId": "66f1a1b2c3d4e5f607180051",
    "status": "issued",
    "active": true,
    "issuedAt": "2026-11-29T08:35:12Z",
    "validFrom": "2026-11-29T00:00:00Z",
    "validUntil": "2026-11-30T00:00:00Z"
  }
}
```

---

## 18. Final endpoint inventory

No endpoint is duplicated across modules. Hold creation lives in **Seat reservations**;
the booking lifecycle lives in **Bookings** and **Payments**.

| Method | Path | Module | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Authentication | Create account |
| POST | `/api/v1/auth/login` | Authentication | Sign in |
| POST | `/api/v1/auth/logout` | Authentication | Revoke current session |
| POST | `/api/v1/auth/logout/all` | Authentication | Revoke all sessions |
| POST | `/api/v1/auth/password/reset` | Authentication | Request reset |
| POST | `/api/v1/auth/password/reset/confirm` | Authentication | Confirm reset |
| POST | `/api/v1/auth/password/change` | Authentication | Change password |
| GET | `/api/v1/auth/sessions` | Authentication | List sessions |
| GET | `/api/v1/users/me` | Users | Self profile |
| PATCH | `/api/v1/users/me` | Users | Update self profile |
| GET | `/api/v1/users/me/bookings` | Users | Own bookings |
| GET | `/api/v1/stations` | Stations | List |
| GET | `/api/v1/stations/{code}` | Stations | Detail |
| GET | `/api/v1/trains` | Trains | List |
| POST | `/api/v1/trains` | Trains | Create |
| PATCH | `/api/v1/trains/{id}` | Trains | Update |
| DELETE | `/api/v1/trains/{id}` | Trains | Delete |
| GET | `/api/v1/routes/{code}` | Routes | Detail |
| GET | `/api/v1/schedules/{code}` | Schedules | Detail |
| GET | `/api/v1/services/{serviceId}/coaches` | Coaches and seats | Composition |
| GET | `/api/v1/services/{serviceId}/coaches/{coachId}/seats` | Coaches and seats | Seat list |
| GET | `/api/v1/trains/{id}/coaches` | Coaches and seats | Composition (train-scoped interim) |
| POST | `/api/v1/trains/{id}/coaches` | Coaches and seats | Add coach |
| PATCH | `/api/v1/trains/{id}/coaches/{coachId}` | Coaches and seats | Update coach |
| GET | `/api/v1/services` | Search | Search journeys |
| GET | `/api/v1/services/{serviceId}/availability` | Seat reservations | Availability |
| POST | `/api/v1/bookings` | Seat reservations | Claim hold |
| POST | `/api/v1/holds` | Seat reservations | Claim seats (interim) |
| GET | `/api/v1/holds/{reference}` | Seat reservations | Read hold |
| PATCH | `/api/v1/holds/{reference}/passengers` | Seat reservations | Attach passengers |
| DELETE | `/api/v1/holds/{reference}` | Seat reservations | Release hold |
| GET | `/api/v1/bookings/{ref}` | Bookings | Read |
| GET | `/api/v1/bookings` | Bookings | Search (operator/admin) |
| POST | `/api/v1/bookings/{ref}/cancel` | Bookings | Cancel |
| POST | `/api/v1/bookings/{ref}/repair` | Bookings | Controlled repair |
| POST | `/api/v1/bookings/{ref}/payments` | Payments | Initiate |
| GET | `/api/v1/bookings/{ref}/payments/{paymentId}` | Payments | Status |
| GET | `/api/v1/tickets/{ref}` | Tickets | Retrieve |
| POST | `/api/v1/tickets/{ref}/resend` | Tickets | Re-send |
| POST | `/api/v1/inspector/tickets/validate` | Inspector | Validate |
| GET | `/api/v1/inspector/services/{serviceId}/manifest` | Inspector | Manifest |
| GET | `/api/v1/admin/bookings` | Admin | Search |
| GET | `/api/v1/admin/bookings/{ref}` | Admin | Detail |
| GET | `/api/v1/admin/reconciliation` | Admin | Reconciliation |
| GET | `/api/v1/admin/reports` | Admin | Reports |
| PUT | `/api/v1/admin/parameters/{key}` | Admin | Change parameter |
| GET | `/api/v1/admin/users` | Admin | User list |
| POST | `/api/v1/admin/users/{id}/role` | Admin | Assign role |
| POST | `/api/v1/admin/refunds` | Admin | Refund |
| GET | `/api/v1/admin/audit` | Admin | Audit |
| GET | `/api/v1/dashboard/overview` | Admin | Back-office overview figures (Admin/Operator) |
| GET | `/api/v1/health/live` | Health | Liveness |
| GET | `/api/v1/health/ready` | Health | Readiness |

---

## 19. Requirement coverage summary

| Module | Requirements implemented |
|---|---|
| Authentication | FR-09…FR-12, FR-78 |
| Users | FR-09, FR-12, FR-44 |
| Stations | FR-01, FR-07 |
| Trains | FR-03 |
| Routes | FR-01, FR-07 |
| Schedules | FR-03 |
| Coaches and seats | FR-04, FR-18 |
| Search | FR-01…FR-07 |
| Seat reservations | FR-16…FR-20, FR-21 |
| Bookings | FR-16…FR-26 |
| Payments | FR-27…FR-39 |
| Tickets | FR-40…FR-45, FR-71, FR-72 |
| Admin | FR-61…FR-70, FR-71…FR-74 |
| Inspector | FR-43, RQ-01, RQ-02, RQ-03, RQ-05 |
| Health | NFR-05, NFR-20 |

---

## 20. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-29 | Initial API specification: module map, 42 endpoints across 16 modules, error contract, idempotency and pagination conventions, example JSON | Backend Architect |
| 0.2 | 2026-12-04 | Users module: role assignment moved to `PATCH` with a mandatory audited reason and last-Admin guard; added `PATCH /admin/users/{id}/status` for activate, lock, and disable; renumbered refunds and audit subsections | Backend |
| 0.3 | 2026-12-04 | Role and status changes no longer require a reason; the confirmation is client-side only and audit entries keep the actor and before/after values | Backend |
| 0.4 | 2026-12-05 | Trains module: added `GET /api/v1/trains` (Admin list) and `POST /api/v1/trains` (Admin insert) for the P-46 train form; duplicate numbers map to `409 conflict` via the `ux_trains_number` unique index | Backend |
| 0.5 | 2026-12-05 | `POST /api/v1/trains` body expanded with `origin`, `destination`, `departureTime`, `arrivalTime`, `fare` (integer BDT), and `capacity`; the add-train flow is a dedicated page, not a modal | Backend |
| 0.6 | 2026-12-05 | Added `PATCH /api/v1/trains/{number}` (Admin update; identified by unique train number; `404`/`409` semantics; `updatedAt` refreshed); P-46 edit opens a modal | Backend |
| 0.7 | 2026-12-05 | `PATCH /api/v1/trains/{number}` is a partial patch: only provided keys are updated; edit form prefilled and sends only changed fields | Backend |
| 0.8 | 2026-12-06 | `PATCH /api/v1/trains/{number}` accepts optional `status` (`active`/`retired`); trains table shows route, times, fare, capacity, composition, and a per-row status dropdown | Backend |
| 0.9 | 2026-12-06 | Added `DELETE /api/v1/trains/{number}` (`204`); P-46 table simplified, responsive, per-row Delete + status change with confirmation modals | Backend |
| 0.10 | 2026-12-06 | `PATCH`/`DELETE` now keyed by Mongo `_id` (`/api/v1/trains/{id}`); rename `number` in body still checked for uniqueness; invalid `_id` → `404` | Backend |
| 0.11 | 2026-12-06 | Added `GET /api/v1/trains/search` (public) with optional `from`, `to`, and `passengers` query filters applied in MongoDB; invalid `passengers` → `400 validation_failed` | Backend |
| 0.12 | 2026-12-06 | Added `GET /api/v1/trains/{id}` (public) for the P-04 seat page; unknown/malformed `_id` → `404 not_found`; returns catalogue facts only, not seat availability | Backend |
| 0.13 | 2026-12-07 | Implemented the seat-hold flow ahead of services: `GET /api/v1/trains/{id}/coaches` (composition plus live availability), Admin coach create/patch, and `POST`/`GET`/`PATCH`/`DELETE` under `/api/v1/holds` with a ten-minute provisional `CP-01` TTL, atomic `seatLegs` claims, expiry sweep, and RFC 7807 conflict labels | Backend |
| 0.14 | 2026-12-07 | `POST /api/v1/trains` now creates the train, coaches, and seats in one atomic workflow: required `coaches[]` with class, seat count, and optional custom seat numbers; server-derived capacity, layout, and `defaultComposition`; duplicate and count validation; response `meta`; transaction with compensating cleanup fallback | Backend |
| 0.15 | 2026-12-08 | Added provisional per-class fares: `classFares[]` (`classCode`, whole-BDT `fare`) on create and update, full class coverage enforced, `fare` derived as the lowest class fare, lone `fare` patches rejected on class-priced trains, and composition `classes[].fareMinor` resolved per class with a legacy `trains.fare` fallback. Full fare schedules remain blocked on `DQ-23` | Backend |
| 0.16 | 2026-12-08 | Added provisional dated inventory: `travelDate` (`YYYY-MM-DD`) is required on composition reads and hold creation and echoed by composition/hold responses; availability, holds, and seat legs are scoped to `(trainId, seatId, travelDate)`; past dates return `400 validation_failed`; dated `services`, journey segments, and service-scoped fares remain blocked on `DQ-23` | Backend |
| 0.17 | 2026-12-10 | Added `GET /api/v1/dashboard/overview` (§14.11): one aggregation per collection (`$facet`) feeding the P-24 overview for Admin and Operator, with a `[from, to)` Asia/Dhaka window, `range` of `7`/`30`, previous-window deltas, payment states reduced to the latest attempt per booking, and server-side role filtering that omits revenue, user, and train metrics for an Operator. Refunds, deliveries, and reconciliation remain reported as unavailable | Backend |
| 0.18 | 2026-12-10 | Implemented `GET /api/v1/bookings` (§11.2) for the P-25 back-office list: one `q` box resolving a reference (exact, uppercased) or purchaser email (case-insensitive exact), `state`, inclusive travel-date `from`/`to`, and `(createdAt, _id)` cursor pagination; rows carry public identifiers only and `totalMinor` is appended for an Admin but absent for an Operator. Added `ix_bookings_created` and `ix_bookings_state_created`. `purchaserPhone`, `serviceId`, a train filter, and CSV export are documented as deferred; §14.1 is marked as a duplicate of §11.2 and is not mounted | Backend |
| 0.19 | 2026-12-10 | Implemented §11.3 staff cancellation with an automatic SSLCommerz refund (`initiateRefund`): a mandatory 5–500 character `reason`, one conditional state claim, released `seatLegs`, an audited action, and a `refunds` document with `requestKey` idempotency. `GET /api/v1/bookings/{ref}/cancel-preview` reports eligibility and the provisional `CP-06` amount before confirmation (Admin only). A failed reversal keeps the booking `Cancelled` with the reason on `refunds.failure`. Admin and Operator both allowed per the decision log | Backend |
| 0.20 | 2026-12-11 | Revenue in §14.11 is now net of completed refunds: each paid booking is joined to its captured payment and `payments.refundedMinor` is subtracted (floored at zero). Unpaid bookings and `Processing`/`Failed` refunds are unaffected; the response shape is unchanged | Backend |
| 0.21 | 2026-12-11 | Added `GET /api/v1/trains/{id}/roster` (§5.7), a staff-readable dated roster built from live `seatLegs` joined to bookings and passengers. `GET /api/v1/trains` (§5.1) now allows an Operator to read the list; train mutations stay Admin-only. The roster omits per-booking money, date of birth, and contact details | Backend |
