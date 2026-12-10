import type { BookingState } from "@/lib/bookings/types"

/**
 * Filter options in the order the booking lifecycle runs: an unpaid hold, then
 * payment, then the settled states. Cancelled, refunded, and abandoned states
 * sit at the end, where a staff member looking for a problem will find them.
 */
export const BOOKING_STATE_OPTIONS: { value: BookingState; label: string }[] = [
  { value: "Draft", label: "Draft" },
  { value: "Held", label: "Held" },
  { value: "PaymentPending", label: "Payment pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Failed", label: "Failed" },
  { value: "Expired", label: "Expired" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "PartiallyRefunded", label: "Partially refunded" },
  { value: "Refunded", label: "Refunded" },
  { value: "Abandoned", label: "Abandoned" },
]

export const bookingStateLabels: Record<BookingState, string> =
  Object.fromEntries(
    BOOKING_STATE_OPTIONS.map(({ value, label }) => [value, label])
  ) as Record<BookingState, string>
