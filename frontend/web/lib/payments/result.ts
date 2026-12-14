import type { PaymentStatus } from "./server"

/**
 * Pure payment-result logic: no React, no `next/headers`, no network. The page
 * renders these outcomes; keeping the mapping separate means the state table
 * can be exercised directly instead of only through a rendered page.
 */

/**
 * What the result page may say. Everything except `missing`, `signed_out`, and
 * `unavailable` is derived from server state.
 */
export type PaymentOutcome =
  | "confirmed"
  | "cancelled"
  | "late_capture"
  | "declined"
  | "pending"
  | "no_payment"
  | "missing"
  | "signed_out"
  | "unavailable"

/** `08` §3.12: `RM-` plus six Crockford base32 characters. */
export const bookingReferencePattern = /^RM-[0-9A-HJKMNP-TV-Z]{6}$/

const CANCELLED_BOOKING_STATES = new Set([
  "Cancelled",
  "Refunded",
  "PartiallyRefunded",
])

/** Money left the passenger's account for this booking. */
const CAPTURED_PAYMENT_STATES = new Set(["Captured", "Reconciled"])

const DECLINED_PAYMENT_STATES = new Set(["Declined", "TimedOut"])

/**
 * Derives the outcome from server state only.
 *
 * Order matters:
 * - a refunded or cancelled booking was confirmed earlier, so it is reported as
 *   `cancelled` rather than as unconfirmed money;
 * - a captured payment on a booking that is not confirmed is a `late_capture`,
 *   even when the booking itself ended `Failed`;
 * - a booking that never had a payment attempt is `no_payment`, not `pending`.
 */
export function outcomeFor(status: PaymentStatus): PaymentOutcome {
  if (status.confirmed) return "confirmed"
  if (CANCELLED_BOOKING_STATES.has(status.bookingState)) return "cancelled"

  if (status.paymentState && CAPTURED_PAYMENT_STATES.has(status.paymentState)) {
    return "late_capture"
  }

  if (status.bookingState === "Failed") return "declined"
  if (status.paymentState && DECLINED_PAYMENT_STATES.has(status.paymentState)) {
    return "declined"
  }

  if (status.paymentState === null) return "no_payment"

  // Initiated, Redirected, Pending, or Verified: the gateway owes us an answer.
  return "pending"
}

/**
 * Only an `RM-` reference of the documented shape is passed to the API. Anything
 * else is treated as an unknown payment, so junk cannot be used to probe the
 * status endpoint.
 */
export function normalizeReference(
  value: string | string[] | undefined
): string | null {
  const raw = Array.isArray(value) ? value[0] : value
  const reference = raw?.trim().toUpperCase()

  return reference && bookingReferencePattern.test(reference) ? reference : null
}

/** The page to come back to, built from the validated reference. */
export function resultHref(reference: string | null): string {
  return reference
    ? `/payment/result?booking=${encodeURIComponent(reference)}`
    : "/payment/result"
}
