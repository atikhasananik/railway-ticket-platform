# Decision Log — Railway Ticket Booking System

**Document status:** Draft for review — version 0.3
**Date:** 2026-12-08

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

Draft for review — version 0.3. Awaiting review and approval.

## 7. Provisional implementation decisions (2026-12-07, extended 2026-12-08)

These unblocked the P-04/P-05/P-06 seat and checkout work. They are **provisional**: they
describe what the implementation does today and must be replaced by the formal decision
when the owning register (`DQ-*` / `CP-*`) is approved.

| ID | Decision | Status | Notes |
|---|---|---|---|
| DQ-10 | Assigned seats, not class quotas | Provisionally decided | `coaches` hold the composition and generated `seats` are individually selectable. The quota alternative is not implemented. |
| CP-01 | Seat hold time-to-live = 10 minutes | Provisional owner decision | Applies to `bookings.holdExpiresAt` and `seatLegs.expiresAt`; the UI countdown uses the server expiry. Replace with the baselined parameter when approved. |
| Hold representation | A hold is a booking in `Held` plus its `seatLegs` | Implemented per 08 §3.12 | No separate `holds` or `reservations` collection; a second source of truth would drift. |
| Inventory scope | One inventory unit per train run (`trains._id`) | Interim | Dated `services` and journey segments do not exist yet; whole-run occupancy stands in until they do. |
| Fare source | `trains.classFares` (one whole BDT fare per travel class); legacy `trains.fare` otherwise | Provisional (2026-12-08) | `trains.fare` remains the advertised "from" fare and is derived as the lowest class fare. This is a partial step toward the versioned `fares` schedule; versions, effective windows, and route/service scopes remain blocked on `DQ-23`, and the server computes and returns every total. |
| Public route shell | Public routes live under the `(public-route)` App Router group | Implemented | The group layout owns the header, footer, and mobile tab bar; the root layout keeps only fonts, providers, and the toaster. `/about` (P-45) is shipped provisionally and its route/fare examples are labelled illustrative. |
