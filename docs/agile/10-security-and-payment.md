# 10 — Security and Payment Plan

**Project:** Railway Ticket Booking System (working title)
**Document status:** Draft for review — version 0.10
**Date:** 2026-12-14
**Prepared by:** Senior Application Security Engineer
**Inputs:** `01-project-discovery.md`, `02-requirements.md` v0.3, `04-business-rules.md`, `05-workflows-and-edge-cases.md`, `06-ux-design.md`, `07-system-architecture.md` v0.2, `08-database-design.md` v0.1, `09-api-specification.md` v0.1

---

## 0. Document control

### 0.1 Purpose

This document is the security plan for the Railway Ticket Booking System, with a dedicated
section on the SSLCommerz payment integration. It consolidates the security-relevant
requirements from the approved requirements, business rules, architecture, database design,
and API specification into one reviewable plan.

It does not introduce new business policy. Anything that is a business decision (refund
rules, hold duration, retention) is referenced through its parameter or open decision and is
not defaulted here.

### 0.2 Scope and non-goals

In scope: authentication and session security, authorisation, API authorization, input
validation, rate limiting, password security, email verification/reset, payment initialization,
server-side validation, IPN verification, idempotency, replay handling, concurrency, sensitive
data protection, logging.

Out of scope: infrastructure-level network security (TLS termination, WAF) beyond what the
architecture already records, penetration test execution, legal compliance review, and
third-party merchant onboarding activities.

### 0.3 Status legend

| Code | Meaning |
|---|---|
| **F** | Fixed — follows from an approved requirement or invariant |
| **C** | Conditional — applies only when a decision resolves a dependency |
| **B** | Blocked — cannot be finalised until a decision is answered |

### 0.4 Security conventions

| Concern | Rule |
|---|---|
| Trust boundary | Browser → Next.js → Express → MongoDB; gateway → Express → MongoDB; worker → email provider. Only the backend may initiate or validate payments. |
| Never trust client money or state | The frontend never determines payment status or price; the server computes the fare and the validated gateway response is the only confirmation. |
| Never trust client identifiers | The backend validates all identifiers and scopes them to the actor. |
| Defence in depth | Unique indexes and transactions where money or inventory move; network controls; input validation. |
| Fail closed | If the outcome of a payment cannot be determined, the booking stays pending and reconciliation owns it; nothing is confirmed without server-side validation. |
| Audit | Every security-relevant action (auth, authorisation denial, repair, refund) is audit-logged with actor and reason. |

---

## 1. Authentication and session security

| Concern | Requirement | Source |
|---|---|---|
| Mechanism | Better Auth email/password strategy with database-session strategy | `01`, `07`, `08`, `09` |
| Session storage | Opaque server-side sessions in MongoDB; no JWT for the product path | AD-03, FR-78 |
| Cookie flags | `HttpOnly`, `Secure`, `SameSite=Lax`; rotating identifier on sign-in; session fixation resistance | `07`, NFR-08 |
| Expiry | Idle expiry from policy (CP-01 family) plus absolute expiry; Admin sessions shorter than Passenger sessions | FR-78, UX D-04 |
| Brute force | Per-IP and per-account throttling with backoff; generic error text; no account enumeration | FR-10, `07`, NFR-22 |
| Password storage | Slow salted hash via Better Auth; never logged; never returned | FR-10, NFR-08, NFR-23 |
| Reset and verification | Single-use, hashed, expiring tokens; enumeration-safe responses; reset revokes other sessions | FR-11, FR-12, `08` |
| Revocation | Sign-out deletes session server-side; admin role change invalidates sessions so the new role takes effect immediately | FR-76, FR-78, `07` |
| Browser-to-API path | The browser addresses the API only through the Next.js same-origin `/api/v1/**` route handler, so the cookie is first-party and the API's CORS grant is not what carries the session | AD-06, `07` §6.1 |
| Proxy filtering | Only the routers the frontend calls are forwarded, dot segments are refused, `Set-Cookie` is rewritten to host-only, and state-changing requests must be same-origin | AD-06, `07` §6.1 |

**Plan:**

1. All session issuance, refresh, and revocation happen through the authenticated session
   middleware resolved from the Better Auth database session.
2. Session lookup failures return `401` with the authentication problem code and are rate
   limited.
3. Admin sessions expire sooner than passenger sessions; both honour idle and absolute
   expiry.
4. Password reset and change are implemented as token flows with hashed tokens and
   single-use semantics; successful reset/change revokes other sessions.

### 1.1 Browser-to-API proxy

AD-06 fixes one public origin, so the browser never addresses the API host. `frontend/web/app/api/v1/[...path]/route.ts` forwards `/api/v1/**` to `BACKEND_URL` and enforces the boundary:

| Control | Behaviour |
|---|---|
| Target | The upstream origin is fixed by `BACKEND_URL` (server-only; never a `NEXT_PUBLIC_*` value), so the API host is not in the client bundle |
| Scope | Only the routers this app uses are forwarded: `auth`, `trains`, `holds`, `bookings`, `availability`, `payments`, `users`, `admin`, `dashboard`, `chats` |
| Path | Each segment is re-encoded; empty, `.`, `..`, `/`, and `\` segments are refused, so a request cannot leave `/api/v1` or change the upstream path |
| Gateway callbacks | `/api/v1/success`, `/fail`, `/cancel`, and `/ipn` are deliberately **not** proxied: SSLCommerz posts them to the API host and must not find a second endpoint here |
| State-changing requests | `Origin` and `Sec-Fetch-Site` are compared with the request's own host; a cross-site write is refused with a `403` problem before Express sees it |
| Cookies | `Set-Cookie` is passed through per value with any `Domain` attribute removed, so the session cookie stays host-only for the app and multiple cookies survive |
| Response | Status, content type, and SSE streaming are preserved (the assistant token stream is not buffered); hop-by-hop, `content-encoding`, and `content-length` are dropped because `fetch` already decoded the body; multiple `Set-Cookie` values are kept |
| Failure | An unreachable API becomes a `503` `upstream_unavailable` problem; the proxy never falls back to a direct browser-to-API call |

Consequences: the API's own `Origin` check and `SameSite` policy now see the origin the browser actually used, and the per-IP limiter still sees the client address because `X-Forwarded-For` is forwarded (Next fills it from the socket when the platform does not). In production `BETTER_AUTH_URL` should be the public app origin, because that is where `/api/v1/auth` is now served; `FRONTEND_ORIGIN` remains the trusted origin for Better Auth's origin check.

---

## 2. Role-based access control

| Concern | Requirement | Source |
|---|---|---|
| Role set | Exactly three role holders: Passenger, Operator, Admin; no fourth role may be stored or assigned | FR-79, D11 |
| Admin functions | Users, roles, parameters, fares, schedules, refunds, reports, audit | FR-70, FR-62…FR-65, FR-76 |
| Operator functions | Lookup, ticket re-send, delivery visibility, controlled repair, reconciliation viewing, operational reports | FR-71…FR-74, UXD-01 |
| Passenger functions | Own bookings, tickets, cancellation, profile, password, sessions | FR-08…FR-15, FR-44…FR-52 |
| Public functions | Search, health, auth flows, ticket retrieval by reference plus contact where permitted | FR-01…FR-07, FR-44 |

**Plan:**

1. Role checks are per use case in the API layer, not per route only; the UI is cosmetic.
2. Authorisation is evaluated server-side from the resolved session on every protected call.
3. Admin-only actions (parameter change, role assignment, manual refund) require the Admin
   role in addition to a valid session.
4. Operator actions are limited to the approved operator capability set; fare, configuration,
   and user administration remain Admin-only.
5. Any attempt to introduce or assign a fourth role is rejected at validation and domain layers.

---

## 3. API authorization and resource ownership

| Concern | Requirement | Source |
|---|---|---|
| Own resource | A passenger may access only bookings where they are the purchaser, or guest bookings retrieved with the correct contact detail | FR-75 |
| Object-level checks | Server-side ownership checks before returning or mutating a booking, ticket, payment, or refund | FR-75, NFR-09 |
| Operator/admin | Operator and Admin may read any booking; write actions limited to approved back-office actions | FR-61, FR-73 |
| Guest access | Ticket retrieval by booking reference plus the contact detail used at purchase, within policy retention | FR-44, FR-42, DQ-16, DQ-22 |

**Plan:**

1. Every endpoint that addresses a booking-scoped resource takes the reference and resolves it
   server-side; ownership is checked before any read or write is permitted.
2. Guest lookup requires both the booking reference and contact detail; reference alone is not
   an authorisation factor (UXD-07).
3. Authorisation denials are returned as `403` with the `authorisation_denied` problem code and
   are written to the audit trail.

---

## 4. Input validation and sanitization

| Concern | Requirement | Source |
|---|---|---|
| Boundary validation | Zod schemas; unknown fields rejected | `07`, API spec |
| Business validation | Cross-field and domain invariants in repository/domain layer | `04`, API spec |
| Money | Integer minor units plus currency; server-computed; client amounts ignored | FR-17, FR-36, NFR-08 |
| Free text | Sanitised at the boundary; no HTML rendering of user content without escaping | NFR-08, NFR-23 |
| Injection | Official MongoDB driver parameterises queries; no raw string concatenation into queries | `07` |
| Output | Framework escaping; strict CSP | NFR-08, NFR-15 |

**Plan:**

1. All request bodies, query strings, and path parameters pass Zod validation before any
   domain logic.
2. Amount fields are integers in minor units; floats are never accepted or persisted.
3. Journey inputs are validated for contiguous segments and distinct origin/destination.
4. Errors return field-level messages via `errors[]` and never raw parser internals.

---

## 5. Rate limiting

| Concern | Requirement | Source |
|---|---|---|
| General | Per actor and per IP; `429` with `Retry-After` | `07`, API spec |
| Authentication | Throttling on login, reset, verification endpoints | FR-10, FR-22 |
| Booking | Creation and search endpoints under load testing | NFR-22 |
| Payment | Initiation and status checks bounded to prevent abuse loops | FR-22, NFR-22 |
| Ticket | Re-send and retrieval bounded | FR-45, FR-57 |
| Admin | Back-office endpoints bounded | FR-61 |
| Client identity | `req.ip` is only the client when the proxy hop count is configured; `TRUST_PROXY=true` is rejected | NFR-22, `07` |

**Plan:**

1. Rate limits are applied at the API edge with per-actor and per-IP policies.
2. Exceeding limits returns `429` with a `Retry-After` header and the `rate_limited` problem code.
3. Limits are configurable behaviourally only through policy where a parameter exists; otherwise fixed by design.
4. Seat-hold creation is throttled, because holds are free and expire quickly and would otherwise let a single source reserve the whole inventory in a loop; the implemented policy is per IP, provisional until a policy baseline exists.
5. A per-IP policy is only as good as the address it keys on, so `trust proxy` is configured from a validated value: a hop count or proxy addresses, never a bare `true`, which would let a client choose its own `req.ip` and step around every limit.

---

## 6. Password security

| Concern | Requirement | Source |
|---|---|---|
| Storage | Slow salted hash via Better Auth; never plaintext, never logged | FR-10, NFR-08 |
| Policy | Minimum strength and rotation behaviour per product decision | FR-10, `CP` |
| Reset | Single-use hashed token, expiring, revocation of other sessions | FR-11, FR-12 |
| Change | Requires current password; revokes other sessions | FR-12, FR-78 |
| Verification | Email verification single-use token before sign-in where policy requires | FR-10, FR-12 |

**Plan:**

1. Password flows never log values; hashes are not returned in responses.
2. Failed attempts are throttled and audited.
3. Reset and change are token-authenticated and single-use.

---

## 7. Environment variable management

| Concern | Requirement | Source |
|---|---|---|
| Secret storage | Platform-injected; never in repository | `07`, NFR-08 |
| Startup validation | Zod-validated at startup; process refuses to start when required values are missing | `07` |
| Session secret | `BETTER_AUTH_SECRET` is required and at least 32 characters | `07`, FR-10 |
| Proxy trust | `TRUST_PROXY` accepts a hop count, `loopback`, or addresses; a bare `true` is refused, and an unset value is warned about in production | `07`, NFR-22 |
| Callback origin | `BACKEND_PUBLIC_URL`/`BACKEND_ORIGIN` is required in production, so the gateway has a reachable IPN endpoint | `07`, FR-31 |
| Sandbox overrides | `SSLCOMMERZ_VALIDATION_URL` is refused in production instead of being silently ignored | SSLCommerz docs |
| Secrets list | Database URI, SSLCommerz `store_id`/`store_passwd`, email provider credentials, session signing material, gateway webhook signing keys | `07`, `10` |
| TLS | TLS 1.2 or above required between client, backend, and gateway | SSLCommerz docs, `07`, NFR-08 |
| Rotation | Documented rotation procedure for gateway credentials and email provider key | `07` |
| Frontend proxy target | `frontend/web` reads `BACKEND_URL` on the server as the egress target for `/api/v1/**`; the browser bundle names no API origin | AD-06, `07` §6.1 |

**Plan:**

1. Secret values are never echoed, logged, or returned by API responses.
2. Configuration additions go through environment variables validated at startup.
3. The process connects to the database and creates the unique indexes before it listens; a failure there exits non-zero, because the indexes are the concurrency guarantee for seat occupancy and payment attempts.
4. Every `process.env` read in the backend goes through the validated module, so a configuration rule cannot be bypassed by a later direct read.
5. The frontend has no `NEXT_PUBLIC_*` API variable: the API origin is server-side configuration, so it is neither disclosed nor trusted by the browser, and the bundle cannot be repointed by a build-time value.

---

## 8. Secure email verification and password reset

| Concern | Requirement | Source |
|---|---|---|
| Token format | Single-use, hashed, expiring | FR-11, `08` |
| Enumeration | Identical responses for known and unknown addresses | FR-11, NFR-09 |
| Consumption | Token consumed once; reset revokes sessions | FR-11, FR-12 |
| Verification | Marks address confirmed; sign-in gated by policy | FR-10, FR-12 |
| Delivery | Outbox-mediated; retries; suppression on hard bounce | FR-54…FR-59, `07` |

**Plan:**

1. Tokens are hashed before storage; the plaintext token is delivered once and not stored.
2. Reset and verification handlers are idempotent via token uniqueness and single-use semantics.
3. Enumeration-safe responses are used for reset and verification endpoints.

---

## 9. SSLCommerz payment initialization

### 9.1 Requirement sources

Verified against the SSLCommerz official developer documentation (v4, sandbox and live):

- TLS 1.2 or above is required; confirmed by the gateway.
- Integration uses three backend APIs: create/get session, IPN listener, and order validation.
- The backend must call SSLCommerz APIs; frontend-only processing is not acceptable.
- Hosted checkout: redirect customer to the returned `GatewayPageURL`.
- Mandatory parameters for session creation: `store_id`, `store_passwd`, `total_amount`,
  `currency`, `tran_id`, `product_category`, `success_url`, `fail_url`, `cancel_url`, plus
  customer and product parameters per product profile.
- `ipn_url` is important (not strictly mandatory but recommended) for missed notifications.
- Amount constraints: `total_amount` decimal(10,2); transaction amount must be from **10.00 BDT
  to 500000.00 BDT**.
- Currency: three-character code, e.g. BDT.
- Response contains `status` (`SUCCESS`/`FAILED`), `sessionkey`, `gw`, `GatewayPageURL`, etc.
- Environments: sandbox `https://sandbox.sslcommerz.com`, live `https://securepay.sslcommerz.com`.
- Risk handling: `risk_level` 0 or 1; when high, hold the service and proceed to collect
  customer verification documents.

### 9.2 Security plan

1. Payment initialization happens only from the backend (Express) using server-side credentials.
2. The amount sent to the gateway is the server-computed booking total in minor units, converted
   to the declared currency and validated against the 10.00–500000.00 BDT band.
3. The client never supplies the price; the frontend receives only a redirect to the gateway.
4. Success/fail/cancel URLs are server-configured callback targets.
5. Gateway credentials (`store_id`, `store_passwd`) are server-side environment secrets.
6. No card data, CVV, or instrument detail enters this system; the merchant stays out of
   cardholder-data scope (NFR-10).
7. The customer identity fields required by the gateway (name, email, phone, address) are
   taken from the booking snapshot and validated.

### 9.3 "Never trust the frontend"

- The passenger-facing UI shows a payment status derived from polling or a redirect, but no
  code path may mark a booking `Confirmed` from that client state.
- The price is never read from the client; the server computes and snapshots it.
- Only a server-side validated gateway response may transition a booking to `Confirmed`.
- The result page renders `GET /api/v1/payments/status/:reference` for the signed-in owner. The
  `payment` value that the gateway redirect adds is display-only and is **ignored**, so a forged
  `/payment/result?payment=success&booking=RM-XXXXXX` link cannot make the genuine domain claim a
  confirmation.
- An unauthenticated view, an unknown reference, and another passenger's reference all produce the
  same neutral result; the page never reveals whether a reference exists.
- A captured payment on a booking that is not confirmed is reported as received-but-unconfirmed,
  with no refund promise, because DQ-15 is still open.
- The checkout address returned by `POST /api/v1/payments/init` is validated before the browser
  navigates to it: `https` only, no credentials in the URL, no non-default port, and the host must
  be `sslcommerz.com` or a subdomain of it. The redirect target is where the passenger types card
  details, so it is the last value that can be refused before a card form is shown.

---

## 10. Server-side payment validation

| Concern | Requirement | Source |
|---|---|---|
| API | Order Validation API: `GET https://{env}/validator/api/validationserverAPI.php?val_id=…&store_id=…&store_passwd=…&format=json` | SSLCommerz docs (verified) |
| Success status | `VALID`; re-validation after processing returns `VALIDATED` | SSLCommerz docs (verified) |
| Failure status | `INVALID_TRANSACTION`; decline states `FAILED`, `CANCELLED`, `EXPIRED`, `UNATTEMPTED` | SSLCommerz docs (verified) |
| Validation inputs | `val_id`, `store_id`, `store_passwd`, `format` | SSLCommerz docs (verified) |
| Security check | Validate `tran_id`, `amount`, and `currency` against the merchant's database before updating | SSLCommerz docs, FR-30, FR-36 |
| Update rule | Update the transaction only when validation status is `Valid` and gateway status is `VALID` | SSLCommerz docs, FR-30, FR-36 |

**Plan:**

1. On a verified IPN or a polling check, call the Order Validation API server-to-server.
2. Compare `tran_id`, `amount`, and `currency` with the booking's captured values.
3. Confirm before any booking, seat, ticket, or money state changes.
4. Record validation outcome and evidence (`validation` object, `paymentEvents`).

---

## 11. IPN verification

| Concern | Requirement | Source |
|---|---|---|
| Delivery | HTTPS POST from SSLCommerz to the configured IPN listener | SSLCommerz docs (verified) |
| Precondition | IPN URL should be configured; recommended even if not strictly mandatory | SSLCommerz docs |
| Action | Validate via Order Validation API; check status | SSLCommerz docs, FR-31, FR-30 |
| Security | Validate transaction and amount against database; check status | SSLCommerz docs, FR-30, FR-36 |
| Risk | `risk_level` handling; high-risk holds service and collects verification docs | SSLCommerz docs |
| Behaviour | Return JSON; never redirect from IPN | SSLCommerz docs, `07` |

**Plan:**

1. IPN handler authenticates by source/validating through the Order Validation flow; it does not
   trust the notification alone.
2. Duplicate or replayed notifications are deduplicated before processing.
3. IPN response is JSON; no redirect from the IPN handler.
4. A fail or cancel return carries no `val_id`, so it cannot be verified through the Order
   Validation API. It never fails a booking or releases seats on the strength of its own `status`
   field: the attempt stays `Pending` and the hold expires on its TTL, leaving the passenger free
   to retry. A decline only takes effect when the validation API confirms one, and `tran_id`
   includes a random suffix so it cannot be derived from the booking reference.

---

## 12. Idempotent payment processing

| Concern | Requirement | Source |
|---|---|---|
| Initiation | Unique `tran_id` generated by the merchant; server-computed amount | FR-27, FR-37, SSLCommerz |
| Attempt uniqueness | At most one active attempt per booking (partial unique index) | `08`, FR-22 |
| Event dedupe | `paymentEvents.dedupeKey` unique | `08`, FR-31 |
| Success precedence | Verified success outranks later failure (PY-04) | FR-32, `04` |
| Duplicate capture | Second capture → one ticket; surplus refunded (PY-05) | FR-35, PY-05 |
| Refund ceiling | Refunds never exceed captured amount (RF-01, RF-07, PY-07) | `08`, `04` |

**Plan:**

1. Payment initiation requires `Idempotency-Key`; key reuse with different payload is `409`.
2. All gateway notifications are keyed by canonical fields and deduplicated.
3. Only validated success confirms; duplicate captures are detected and handled as surplus.
4. A second validated capture for a booking that already has one is recorded on the
   payment's `duplicateCapture` and the surplus is refunded through the normal refund
   path (08 §6.4, §6.5), so the money trail stays in one place.

---

## 13. Webhook replay and duplicate event handling

| Concern | Requirement | Source |
|---|---|---|
| Event identity | `dedupeKey` = SHA-256 of canonical event fields; unique | `08`, FR-31 |
| Retry semantics | Redelivery with `processedAt` null resumes; terminal outcomes set `processedAt`/`outcome` | `08`, §6.2 |
| Late success | `lateSuccess` recorded with `outcome: pending` while DQ-15 is open; the attempt becomes `Captured` with its captured amount | `08` §6.3, FR-34, BR-25 |
| Late success alert | Audit entry `payment.late_success` carries amount, reference and seat state for the Operator role | 05 §12.1, 08 §6.3 |
| Late success money | Nothing is confirmed and no ticket is issued; the money is recorded so it can never be retained silently | 05 §12.1 |
| Duplicate capture | Surplus recorded in `payments.duplicateCapture`; refunded through normal path | FR-35, PY-05 |

**Plan:**

1. Gateway retries are idempotent by dedupe key; no double confirmation.
2. Late success is recorded before any re-claim or refund decision.
3. Payment events never store raw payloads; hashes only (NFR-10).

---

## 14. Seat reservation concurrency

| Concern | Requirement | Source |
|---|---|---|
| Occupancy guarantee | Unique `(serviceId, seatId, segmentIndex)`; unique index is the correctness guarantee | `08`, AD-04, NFR-06, FR-19 |
| Claim | Transaction over seat legs and booking; partial holds never commit | `08`, FR-19, FR-20 |
| Expiry | TTL cleanup plus explicit conditional takeover; expired holds free the leg | `08`, AV-01/AV-02, FR-20 |
| Double booking | Two claims, same seat, overlapping segments → one winner | NFR-06, FR-19 |

**Plan:**

1. Availability reads exclude held legs whose `expiresAt` has passed.
2. Claim path uses conditional takeover before insert.
3. Unique index is the final guarantee; duplicate key → `409` with next-candidate behaviour.

---

## 15. Sensitive data protection

| Concern | Requirement | Source |
|---|---|---|
| Card data | Never stored by the merchant; hosted checkout | FR-28, NFR-10, SSLCommerz |
| Raw payloads | Not stored; hashes only | `08`, FR-37 |
| PII | Minimised at capture; masked identity where policy allows; redaction in logs | FR-13/FR-14, NFR-11, NFR-23 |
| Encryption | TLS in transit; encryption at rest in Atlas | NFR-08, `07` |
| Retention | CP-13/CP-14; redaction after retention | DQ-26, NFR-11 |
| Personal data | No personal data in logs beyond internal record ids | NFR-23, `07` |
| API responses | `nosniff`, framing denied, strict CSP, `no-store`, `x-powered-by` off, HSTS over TLS only | NFR-08, `07` |
| Frontend responses | Next.js sends a CSP (`frame-ancestors 'none'`, `connect-src 'self'` only, because the browser never calls the API host directly), `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `x-powered-by` off, and HSTS in production only | NFR-08, `07` §821 |

**Plan:**

1. No cardholder data, full identity numbers, or instrument detail in logs, emails, or audit
   entries.
2. Audit `before`/`after` contain relevant fields only, limited PII duplication.
3. Retention and redaction follow policy parameters and open decisions.

---

## 16. Logging without exposing secrets

| Concern | Requirement | Source |
|---|---|---|
| Format | Structured JSON, one event per line | `07` |
| Correlation | Correlation id propagated to gateway, worker, audit | `07` |
| Redaction | Passwords, tokens, full emails, phone numbers, identity numbers, gateway secrets redacted; record ids only | NFR-23, `07` |
| Levels | Error for failed money/inventory; warn for retries/policy rejections; info for state transitions | `07` |
| Audit | Append-only, actor/reason/evidence, written with the change where possible | FR-68, `08` |

**Plan:**

1. Sensitive values are never logged; hashes and record identifiers only.
2. All payment, auth, and repair errors carry correlation ids and problem codes.
3. Audit remains append-only and excludes secrets.

---

## 17. Payment security requirements recap (must hold)

1. The frontend never supplies the price and never determines payment status.
2. The backend computes the fare and sends the gateway a validated amount.
3. A booking is confirmed only after server-side gateway validation (`VALID`) and amount/currency
   match (`FR-30`, `FR-36`).
4. IPN is validated through the Order Validation API; duplicates handled by dedupe.
5. Refunds are bounded by the captured amount and append-only.
6. Failures fail closed; unknown outcomes remain pending and reconcile.

---

## 18. SSLCommerz documentation verification and items needing confirmation

### 18.1 Verified against official SSLCommerz documentation (v4, sandbox + live)

| Item | Verified |
|---|---|
| TLS version | TLS 1.2 or above required |
| Integration steps | Session creation → IPN listener → Order Validation API |
| Backend responsibility | SSLCommerz APIs must be called from the server; frontend processing not acceptable |
| Initiation endpoint | `POST https://{env}/gwprocess/v4/api.php` with mandatory params |
| Mandatory initiation params | `store_id`, `store_passwd`, `total_amount`, `currency`, `tran_id`, `product_category`, `success_url`, `fail_url`, `cancel_url`, plus category-specific customer/shipment/product params |
| Amount band | 10.00 BDT to 500000.00 BDT per transaction; decimal(10,2) |
| Currency | Three-character code (e.g. BDT) |
| Response | `status`, `failedreason`, `sessionkey`, `gw`, `GatewayPageURL` |
| IPN | HTTPS POST; params include `status`, `tran_id`, `val_id`, `amount`, `currency`, `verify_sign`, `verify_key`, `risk_level`, etc. |
| Validation API | `GET https://{env}/validator/api/validationserverAPI.php?val_id=&store_id=&store_passwd=&format=json` |
| Validation statuses | `VALID`, `VALIDATED`, `INVALID_TRANSACTION` |
| Security checks | Validate tran_id, amount, currency against merchant DB; check status |
| Risk | `risk_level` 0/1; high risk → hold service and collect verification docs |
| Environments | Sandbox `https://sandbox.sslcommerz.com`; live `https://securepay.sslcommerz.com` |

### 18.2 Items needing confirmation from official SSLCommerz documentation

| Item | Why it needs confirmation |
|---|---|
| Exact refund API endpoint and validation flow (the retrieved page began the refund section at a validation-style endpoint) | Refund correctness and security depend on it. |
| Whether newer "SecurePay" API surface changes the v4 endpoints above | The docs list a SecurePay API resource alongside v4. |
| How `verify_sign` / `verify_key` are computed and validated (HMAC or other) | Signature validation is central to IPN security. |
| Precise semantics of "hold the service" for `risk_level = 1` | Whether it blocks sales or only requires additional verification. |
| Whether `ipn_url` is mandatory for all transaction profiles or only recommended | Affects missed-notification design. |
| Callback/return URL allow-listing and CORS behaviour for the gateway | Browser-side behaviour. |
| Settlement/reconciliation field set needed for FR-67 | Finance sign-off. |

**Provisional implementation (2026-12-10).** Staff cancellation now executes a refund through the SDK's
`initiateRefund`, which calls `merchantTransIDvalidationAPI.php` with `bank_tran_id`, `refund_amount`,
`refund_remarks`, and `refe_id`. This is recorded as a provisional `DQ-13` decision and does not
confirm the first row above: the endpoint, validation flow, and merchant-account refund enablement
still need vendor documentation or support confirmation. The amount is always server-computed from
the captured payment, no client value is accepted, and the reply is stored (`refunds.gatewayRefundId`
or `refunds.failure`) rather than trusted.

---

## 19. Unresolved security decisions

| Ref | Decision | Security impact |
|---|---|---|
| DQ-13 | Refund execution by API or manually | Refund security controls (approval, bounded amounts) |
| DQ-15 | Late payment success rule | Re-claim/refund security on expired holds |
| DQ-08 | Refund policy and partial cancellation | Refund amount ceilings, approval flows |
| DQ-16 | Guest booking | Ownership and lookup security design |
| RQ-01 | Ticket Inspector binding | Access to boarding/inspection endpoints |
| RQ-03 | Boarding record | Inspection write authorisation |
| CP-13, CP-14 | Retention periods | Data-protection controls after retention |
| CP-01, CP-02 | Hold and payment timeouts | Session/hold security windows |
| CP-03, CP-04 | Passenger and purchase limits | Abuse controls |
| CP-17 | Ticket validity | Ticket security windows |
| Merchant onboarding | SSLCommerz KYC/live credentials | Production payment security controls |
| TLS termination | Where TLS is terminated (proxy vs origin) | Transport security boundary |

---

## 20. Change control

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 2026-11-30 | Initial security and payment plan; SSLCommerz v4 integration requirements verified from official docs; items needing confirmation listed | Security Architect |
| 0.2 | 2026-12-10 | Recorded the provisional refund execution path: staff cancellation calls `initiateRefund` against `merchantTransIDvalidationAPI.php` with the stored `bank_tran_id`, a server-computed amount, and a sanitised remark; the gateway reply is stored, not trusted, and the exact vendor flow remains unconfirmed (§18.2) | Security Architect |
| 0.3 | 2026-12-13 | §11 is now enforced in the callback handler: a fail or cancel return without a `val_id` no longer changes booking or seat state, because it is not proof that the payment failed. An unproven decline leaves the attempt `Pending` and the hold expires on its TTL; only an Order-Validation-confirmed status releases seats or fails a booking. `tran_id` gained a random suffix so it is no longer derivable from the booking reference | Security Architect |
| 0.4 | 2026-12-13 | Seat-hold creation (`POST /api/v1/holds`) is throttled with the same policy as `/register` (10 attempts per 60 seconds, per IP, `429` + `Retry-After`), so one source cannot reserve the whole inventory with free short-lived holds; the policy values are provisional until a `CP` baseline exists, and per-actor keying is not implemented yet | Security Architect |
| 0.5 | 2026-12-13 | PY-05 is now implemented: a second server-validated capture for a booking that already has one is no longer swallowed. The attempt is recorded `Captured` with `payments.duplicateCapture` (detectedAt, gatewayTxnId, amountMinor) and the surplus is refunded through the normal refund path, linked via `duplicateCapture.refundId` | Security Architect |
| 0.6 | 2026-12-14 | The late-success path no longer hides captured money. A verified success after the hold is gone sets the attempt `Captured` with `capturedAmountMinor`, records `lateSuccess.outcome: pending` (the previous `not_confirmed` was not one of the documented values) instead of leaving it `Verified`, and writes a `payment.late_success` audit entry with amount, reference and seat state. `bookings.paid` is now only repaired for a `Confirmed` booking, because 08 line 1145 ties it to that state. No refund is issued yet: DQ-15 decides honour vs refund vs re-accommodate and is still open | Security Architect |
| 0.7 | 2026-12-14 | Environment validation and response hardening are now enforced, per §7. `backend/src/config/env.ts` Zod-validates the environment and exits non-zero on a bad value, every `process.env` read goes through it, `BETTER_AUTH_SECRET` must be at least 32 characters, gateway credentials must be set as a pair, `SSLCOMMERZ_VALIDATION_URL` is refused in production, and a production deploy must set `FRONTEND_ORIGIN`, `BETTER_AUTH_URL` and a public backend origin. `TRUST_PROXY` is validated and never a bare `true`, so `req.ip` (and with it the per-IP hold limit and audit IP hashes) cannot be spoofed through `X-Forwarded-For`; an unset value still logs a production warning. The API also sends `nosniff`, `X-Frame-Options: DENY`, a strict CSP, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` and HSTS over TLS, drops `x-powered-by`, answers unknown routes with `problem+json` instead of Express's HTML page, and refuses to listen until the database and its unique indexes are ready | Security Architect |
| 0.8 | 2026-12-14 | The HTML surface now carries the headers the API already had. `frontend/web/next.config.ts` sets `poweredByHeader: false` and a `headers()` entry for every route: CSP, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, and HSTS only in production. `connect-src` names the configured API origin because the browser calls it directly; it becomes `'self'` once the API proxy lands. `script-src`/`style-src` keep `'unsafe-inline'` because Next streams the RSC payload as inline scripts and Base UI/motion set inline styles; a nonce-based policy is recorded as an open option because it forces every page to be dynamically rendered (Next CSP guide) | Security Architect |
| 0.9 | 2026-12-14 | The frontend now matches AD-06 instead of the rejected separate-API-subdomain alternative. `frontend/web/app/api/v1/[...path]/route.ts` forwards `/api/v1/**` to `BACKEND_URL`, so the session cookie is first-party and the signed-in area no longer depends on a cookie that only worked because dev shares `localhost`. The proxy forwards only the routers this app calls, refuses dot segments and non-`/api/v1` targets, refuses cross-site state-changing requests via `Origin`/`Sec-Fetch-Site`, strips `Domain` from `Set-Cookie`, preserves SSE streaming, and answers `503` `upstream_unavailable` problem+json when the API is unreachable. Client modules and `auth-client` now use relative `/api/v1` paths, so `NEXT_PUBLIC_BACKEND_URL` is gone, the browser bundle names no API origin, and the CSP `connect-src` is `'self'` (§1.1, §7, §15) | Security Architect |
| 0.10 | 2026-12-14 | §9.3 is now enforced in the passenger UI. The payment result page (`frontend/web/app/(public-route)/payment/result/page.tsx`) no longer reads `?payment=`; it renders `GET /api/v1/payments/status/:reference` for the signed-in owner through `lib/payments/server.ts`, maps 401 to a sign-in prompt and 403/404 to one neutral answer, and derives the message from booking and payment state (confirmed, cancelled, late capture, declined, pending, no payment). A captured payment on a booking that is not confirmed now says only that money was received and the booking is unconfirmed, because DQ-15 is open. The checkout redirect target is validated by `lib/payments/checkout.ts` before `window.location.assign`: `https` only, no credentials, default port only, host limited to `sslcommerz.com` and its subdomains | Security Architect |
