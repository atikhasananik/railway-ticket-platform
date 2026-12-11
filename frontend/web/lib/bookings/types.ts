/**
 * Mirrors the server's back-office booking projection (09 §11.2).
 *
 * There is no booking detail page yet, so a row carries only what the table,
 * the mobile card, and the cancel dialog render.
 */
export const bookingStates = [
  "Draft",
  "Held",
  "PaymentPending",
  "Confirmed",
  "Failed",
  "Expired",
  "Cancelled",
  "PartiallyRefunded",
  "Refunded",
  "Abandoned",
] as const

export type BookingState = (typeof bookingStates)[number]

/** One row of `GET /api/v1/bookings`. */
export type ListedBooking = {
  reference: string
  /** Server value; a state outside the known set still renders quietly. */
  state: string
  paid: boolean
  paidAt: string | null
  purchaser: { name: string | null; email: string }
  train: { number: string; name: string }
  travelDate: string
  coachCode: string
  classCode: string
  passengerCount: number
  seatCount: number
  createdAt: string
  updatedAt: string
  /** Integer minor units. Present for an Admin only. */
  totalMinor?: number
}

export type BookingsPage = {
  bookings: ListedBooking[]
  nextCursor: string | null
}

/** RFC 7807 data reduced to what the page renders. */
export type BookingsError = {
  status: number
  title: string
  detail: string
  code?: string
}

/**
 * UI filters. `"all"` is a client-only sentinel and never reaches the API;
 * `from`/`to` are inclusive travel dates already in `YYYY-MM-DD`.
 */
export type BookingFilters = {
  q: string
  state: BookingState | "all"
  from: string
  to: string
}

export const emptyBookingFilters: BookingFilters = {
  q: "",
  state: "all",
  from: "",
  to: "",
}

export function isBookingState(value: unknown): value is BookingState {
  return (
    typeof value === "string" && bookingStates.includes(value as BookingState)
  )
}

/** `YYYY-MM-DD`; the browser date input produces exactly this shape. */
const travelDatePattern = /^\d{4}-\d{2}-\d{2}$/

export function isTravelDate(value: unknown): value is string {
  if (typeof value !== "string" || !travelDatePattern.test(value)) return false

  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

/* -------------------------------------------------------------------------- */
/* Staff cancellation and automatic refund (09 §11.3)                         */
/* -------------------------------------------------------------------------- */

/**
 * States the backend still lets staff cancel. The list mirrors
 * `cancellableStates` in `bookings.service.ts`; the preview call stays the
 * authority, this only decides whether the row button looks available.
 */
export const cancellableBookingStates = [
  "Held",
  "PaymentPending",
  "Confirmed",
  "Failed",
  "Expired",
] as const

export function canCancelBooking(state: string): boolean {
  return (cancellableBookingStates as readonly string[]).includes(state)
}

/** The refund part of `GET /api/v1/bookings/{ref}/cancel-preview`. */
export type CancellationRefundPreview = {
  /** True when a captured payment still has money to return. */
  applicable: boolean
  /** Integer minor units. The API omits this key for an Operator. */
  amountMinor?: number
  currency: string
  policy: string
  policyVersion: string
  destination: string
  detail: string
}

export type CancellationPreview = {
  eligible: boolean
  detail: string
  refund: CancellationRefundPreview
}

export type CancellationPreviewResult = {
  booking: ListedBooking
  cancellation: CancellationPreview
}

export const refundStates = [
  "Completed",
  "Processing",
  "Failed",
  "Skipped",
] as const

export type RefundState = (typeof refundStates)[number]

/** The refund part of `POST /api/v1/bookings/{ref}/cancel`. */
export type CancellationRefundResult = {
  state: RefundState
  /** Integer minor units, `null`, or omitted for an Operator. */
  amountMinor?: number | null
  currency: string
  policy: string
  policyVersion: string
  destination: string
  detail: string
}

/** What the cancellation did with the booking and the money. */
export type CancelBookingOutcome =
  | "cancelled"
  | "cancelled_refund_failed"
  | "cancelled_refund_processing"
  | "cancelled_without_refund"

export type CancelBookingResult = {
  booking: ListedBooking
  outcome: CancelBookingOutcome
  refund: CancellationRefundResult
}
