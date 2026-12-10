/**
 * Mirrors the server's back-office booking projection (09 §11.2).
 *
 * The list is read-only: there is no detail page yet, so a row carries only
 * what the table and the mobile card render.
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
