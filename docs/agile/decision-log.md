# Decision Log — Railway Ticket Booking System

**Document status:** Draft for review — version 1.5
**Date:** 2026-12-14

---

## 1. Architecture decisions

| ID | Title | Status | Date | Notes |
|---|---|---|---|---|
| AD-01 | Modular monolith vs. services | Superseded by AD-13 (2026-11-30) | 2026-11-30 | Backend split into separate deployables per bounded context behind an API gateway. |
| AD-03 | Better Auth session strategy | Accepted | 2026-11-30 | Database sessions (no JWT). |
| AD-13 | Backend service split | Accepted | 2026-11-30 | One deployable per bounded context: auth, catalog, booking/inventory, payment, ticketing, notification, ops. |

## 2. Project decisions

| ID | Title | Status | Date | Notes |
|---|---|---|---|---|
| D4 | Backend architecture shape | Decided | 2026-11-30 | Supersedes modular monolith via AD-13. |
| D11 | Role model | Decided | 2026-11-30 | Exactly three role holders: Admin, Passenger, Operator. Ticket Inspector conditional on RQ-01. |
| D12 | Authentication stack | Decided | 2026-11-30 | Better Auth, email/password, database sessions. |

## 3. Open decisions (`DQ-01`…`DQ-30`) — pending approval

| ID | Title | Status | Blocking |
|---|---|---|---|
| DQ-01 | … | Open | … |

(Full open-decision register maintained in the requirements/discovery baseline; this workspace references rather than re-owns those decisions.)

## 4. Open questions (`RQ-01`…`RQ-10`) — pending approval

| ID | Title | Status | Blocking |
|---|---|---|---|
| RQ-01 | Ticket Inspector access model | Pending | Conditional epic EVT-003. |

## 5. Policy decisions (`CP-01`…`CP-18`) — configurable values

Policy values (hold duration, refund percentages, quotas, purchase limits, retention) remain configurable via `CP` items and are stored in the database per approved design; no values are invented here.

## 6. Status

Draft for review — version 1.1. Awaiting review and approval.

## 7. Provisional implementation decisions (2026-12-07, extended 2026-12-10)

These unblocked the P-04/P-05/P-06 seat and checkout work. They are **provisional**: they
describe what the implementation does today and must be replaced by the formal decision
when the owning register (`DQ-*` / `CP-*`) is approved.

| ID | Decision | Status | Notes |
|---|---|---|---|
| DQ-10 | Assigned seats, not class quotas | Provisionally decided | `coaches` hold the composition and generated `seats` are individually selectable. The quota alternative is not implemented. |
| CP-01 | Seat hold time-to-live = 10 minutes | Provisional owner decision | Applies to `bookings.holdExpiresAt` and `seatLegs.expiresAt`; the UI countdown uses the server expiry. Replace with the baselined parameter when approved. |
| Hold representation | A hold is a booking in `Held` plus its `seatLegs` | Implemented per 08 §3.12 | No separate `holds` or `reservations` collection; a second source of truth would drift. |
| Inventory scope | One inventory unit per train and travel date (`trainId` + `travelDate`) | Interim (2026-12-08) | Dated `services` and journey segments do not exist yet. A seat booked for one date remains available on other dates; the unique key is `(trainId, seatId, travelDate)`. Whole-run, per-date occupancy stands in until dated services exist. |
| Travel date semantics | UTC calendar date (`YYYY-MM-DD`), required at the seat step | Provisional (2026-12-08) | The seat page defaults to the train's scheduled departure date when today or later, otherwise today. Past dates are rejected; today is allowed. No upper booking horizon is enforced because `BR-01` is unset. The `services`/local-timezone model remains the target (`NFR-21`), so this is not the final service-date design. |
| Fare source | `trains.classFares` (one whole BDT fare per travel class); legacy `trains.fare` otherwise | Provisional (2026-12-08) | `trains.fare` remains the advertised "from" fare and is derived as the lowest class fare. This is a partial step toward the versioned `fares` schedule; versions, effective windows, and route/service scopes remain blocked on `DQ-23`, and the server computes and returns every total. |
| Public route shell | Public routes live under the `(public-route)` App Router group | Implemented | The group layout owns the header, footer, and mobile tab bar; the root layout keeps only fonts, providers, and the toaster. `/about` (P-45) is shipped provisionally and its route/fare examples are labelled illustrative. |
| Back-office booking search | `GET /api/v1/bookings` with `q` (reference or purchaser email), `state`, inclusive travel-date `from`/`to`, and `(createdAt, _id)` cursor pagination; rendered at `/dashboard/admin/bookings` and `/dashboard/operator/bookings` | Implemented (2026-12-10) | P-25 also asks for a phone search, a train filter, and a CSV export. Phone is undeliverable while phone collection is blocked on `DQ-22`, train narrowing needs no new policy but was left for a follow-up, and CSV export is not built. `serviceId` from the earlier `09` §11.2 draft is not implementable: there is no services model and bookings point at `trainId`. `/api/v1/admin/bookings` (`09` §14.1) is a duplicate of §11.2 and is not mounted. |
| Payment init timeout | `sslcz.init` is abandoned after 12 seconds; the 502 `gateway_unavailable` detail separates a slow gateway from a rejected request, and the attempt is stored as `TimedOut` carrying the gateway's own reason | Implemented (2026-12-10) | The SDK sets no timeout of its own, so an unreachable gateway held the request open for about two minutes. `describeInitFailure` records `failedreason`, `errorReason`, or `APIConnected: false`, so a credential or IP-whitelist rejection is distinguishable from a network timeout. Callback URLs read `BACKEND_PUBLIC_URL` and fall back to `BACKEND_ORIGIN`, the name `backend/.env` already uses. A failed init takes no money: no checkout page was shown and no capture can exist. |
| CP-06 refund rule | Cancelling a booking refunds **100% of the unrefunded captured amount, no deduction** | Provisional owner decision (2026-12-10) | Recorded as `CP-06/provisional-v1` on `refunds.policyVersion` and `bookings.cancellation.policyVersion`. The amount is always computed from the captured payment, never from a request. Partial refunds and deductions remain unset on `DQ-08`. |
| DQ-13 refund execution | Refunds execute through the SSLCommerz Refund API (`initiateRefund`) and store `refunds.gatewayRefundId` | Provisional (2026-12-10) | The manual-execution alternative (`refunds.manualReference`) is not implemented. A gateway failure writes `refunds.failure` and leaves the booking `Cancelled`; there is no automatic retry worker, and a `Processing` reply is stored but never polled, so the `Failed`/`Processing` rows are the manual follow-up record. `DS-13` in the security baseline still lists the exact refund flow as needing vendor confirmation, so this is unverified against official docs. |
| Staff cancellation authority | **Admin and Operator** may cancel a booking and trigger the automatic refund; there is no approval step | Provisional owner decision (2026-12-10) | Directly overrides P-26 ("refund approval only for Admin") and P-27 ("Operator sees refund state but cannot approve"). The refund queue approval flow they describe is not built; the cancellation path refunds immediately. An Operator response omits every money field, including the refund amount. |
| Cancellation eligibility | Any booking in `Held`, `PaymentPending`, `Confirmed`, `Failed`, or `Expired` may be cancelled by staff; no date window is applied | Provisional (2026-12-10) | `CP-05` is unset, so no cutoff time or date rule exists. Terminal states (`Cancelled`, `Refunded`, `PartiallyRefunded`, `Abandoned`) are refused with `422 state_not_permitted`. Cancelling also releases the dated `seatLegs`. |
| Cancellation refund failure | Booking stays `Cancelled`; the refund row is `Failed` with `failure.code`/`message`; no automatic retry | Provisional (2026-12-10) | The passenger is not left ticketed for a cancelled journey, and the failure is visible instead of swallowed. A retry mechanism (refund queue) does not exist yet. |
| Cancellation vs in-flight payment | A payment captured **after** the cancellation is not refunded automatically | Known limitation (2026-12-10) | The existing `payments.lateSuccess` record covers it for manual handling, and the late-success rule itself is open on `DQ-15`. Cancellation reads the captured payment once, before a racing IPN can write `capturedAmountMinor`; closing that window needs a refund/payment reconciliation worker, which is out of scope for this change. |
| Unverified gateway declines | A fail or cancel return with no `val_id` never changes booking or seat state | Implemented (2026-12-13) | SSLCommerz issues `val_id` only for a valid payment, so a decline cannot be checked through the Order Validation API. Trusting the posted `status` let anyone holding a booking reference derive the old `tran_id` (`PAY-<reference>-<attempt>`) and post `FAILED` to `/api/v1/fail` or `/api/v1/ipn` to fail another passenger's booking and release their seats; a genuine capture afterwards then landed in `lateSuccess` with no ticket. The attempt now stays `Pending`, the booking stays `Held` so the passenger can retry, and the hold TTL or a validated IPN decides. `tran_id` is now `PAY-<reference>-<attempt>-<8 hex>` (within SSLCommerz's 30-character limit). A decline the validation API confirms keeps the previous behaviour, and a notification for an already-recorded decline stays `declined` instead of turning back into `pending`. |
| Seat-hold creation rate limit | `POST /api/v1/holds` is throttled (10 attempts per 60 seconds, per IP), matching the `/register` policy | Implemented (2026-12-13) | Holds are free and expire quickly, so one source could otherwise reserve the whole inventory in a loop (NFR-22). The value is provisional until a policy baseline exists, the key is the client IP only (per-actor keying is not implemented), and 429 responses now carry `Retry-After` as 09 §0.5 requires. |
| PY-05 duplicate capture | A second server-validated capture for a booking that already has one is recorded on the payment's `duplicateCapture` and the surplus is refunded through the normal refund path (08 §6.4, §6.5) | Implemented (2026-12-13) | Before this change the duplicate was swallowed by the early `already_confirmed` return. The duplicate attempt is now `Captured` with `capturedAmountMinor`, `duplicateCapture` stores `detectedAt`, `gatewayTxnId`, `amountMinor` and the refund id, and the surplus is reversed through `refunds` + SSLCommerz with the 08 §6.5 ceiling guard. |
| PY-06 late success money trail | A verified success after the hold is gone sets the attempt `Captured` with its captured amount, records `lateSuccess.outcome: pending`, and writes a `payment.late_success` audit entry (amount, reference, seat state); nothing is confirmed, no ticket is issued, and no refund is issued yet | Implemented (2026-12-14), disposition blocked on DQ-15 | DQ-15 is still open, so honour vs auto-refund vs re-accommodate cannot be chosen and `pending` is the only documented `lateSuccess.outcome` value that picks none of them. The previous code left the attempt `Verified` with `outcome: not_confirmed`, which recorded neither the capture nor an alert, so a captured payment could be retained silently (05 §12.1, 08 §6.3 step 5). `bookings.paid` is also no longer repaired for a non-`Confirmed` booking, because 08 line 1145 ties it to `state: Confirmed`. Closing this item needs the DQ-15 decision, not code. |
| Startup configuration and proxy trust | Configuration is validated by one Zod module at startup and can stop the process; `TRUST_PROXY` takes a hop count or proxy addresses and never `true` | Implemented (2026-12-14) | A per-IP rate limit and a hashed audit IP are only meaningful when `req.ip` is the client, and Express does not trust `X-Forwarded-For` by default, so behind a proxy every client shared one bucket. Trusting every hop instead would let a client pick its own address, so `true` is refused and the deployment states its hop count. The same module now owns every `process.env` read, requires a 32-character session secret and a public gateway callback origin in production, and the process no longer listens before the database and its unique indexes are ready. |
| Frontend response headers | `frontend/web` sends CSP, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP` on every route, drops `x-powered-by`, and adds HSTS in production | Implemented (2026-12-14) | The API had these headers but the HTML surface did not, so framing and cross-origin script injection were unmitigated where they matter most. `poweredByHeader: false` removes the framework fingerprint. `script-src` keeps `'unsafe-inline'` because React streams the RSC payload inline and Base UI/motion write inline styles; the alternative is a nonce-based policy, which Next's guide says requires every page to be dynamically rendered and is incompatible with PPR, so it is deferred as its own decision rather than changing rendering behaviour here. `connect-src` must name the API origin until the API is called through a same-origin proxy. |
| Same-origin API proxy (AD-06) | The browser calls `/api/v1/**` on the Next.js origin; `app/api/v1/[...path]/route.ts` forwards that path to `BACKEND_URL` with cookie, `Idempotency-Key`, and client address preserved | Implemented (2026-12-14) | With a separate API host the Better Auth cookie is host-only for that host, so Next's `cookies()` is empty in production and every dashboard page redirects to sign-in; it only worked in dev because cookies ignore ports. Routing through one origin also removes the cross-site-cookie dependency and the CORS grant as the thing that carries the session, and lets the CSP use `connect-src 'self'`. The proxy forwards an allowlist of routers, rejects traversal and cross-site writes, keeps `Set-Cookie` host-only, and streams SSE instead of buffering. |
| Payment result page is server-authoritative | `/payment/result` ignores the `payment` query value the gateway adds and renders `GET /api/v1/payments/status/:reference` for the signed-in owner; 403 and 404 produce the same neutral answer | Implemented (2026-12-14) | Anyone can link to `/payment/result?payment=success`, and the page used to render that value verbatim, so the genuine domain would tell a victim a booking was confirmed. The status endpoint is owner-scoped, so the query string carries no authority. The page also has to say something true to a signed-out visitor, and it must not reveal whether an unknown reference exists. |
| Checkout redirect allowlist | Before `window.location.assign`, the checkout URL must be `https`, carry no credentials, use the default port, and be on `sslcommerz.com` or a subdomain | Implemented (2026-12-14) | The passenger types card details on that page, so an API-controlled redirect target is a card-capture primitive if it can point at `javascript:`, `data:`, an `http:` page, or a lookalike host. The gateway domain is the trust anchor both documented environments sit under (`sandbox.sslcommerz.com`, `securepay.sslcommerz.com`). |
