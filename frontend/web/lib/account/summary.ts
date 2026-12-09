import type { AccountBooking, AccountPayment } from "./types"

export type PaymentWithBooking = AccountPayment & { bookingReference: string }

/** Every payment attempt across the passenger's bookings, newest first. */
export function listAllPayments(
  bookings: AccountBooking[]
): PaymentWithBooking[] {
  return bookings
    .flatMap((booking) =>
      booking.payments.map((payment) => ({
        ...payment,
        bookingReference: booking.reference,
      }))
    )
    .sort(
      (left, right) =>
        new Date(right.initiatedAt).getTime() -
        new Date(left.initiatedAt).getTime()
    )
}

/** Booking states that still hold a live seat or a completed ticket. */
const liveStates = new Set([
  "Held",
  "PaymentPending",
  "Confirmed",
  "PartiallyRefunded",
])

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Confirmed bookings for a travel date that has not passed. */
export function listUpcomingBookings(
  bookings: AccountBooking[]
): AccountBooking[] {
  const today = todayIso()
  return bookings
    .filter(
      (booking) => liveStates.has(booking.state) && booking.travelDate >= today
    )
    .sort((left, right) => left.travelDate.localeCompare(right.travelDate))
}

/** Bookings presented as tickets: confirmed after a verified payment. */
export function listTickets(bookings: AccountBooking[]): AccountBooking[] {
  return bookings.filter((booking) => booking.state === "Confirmed")
}

/** Sum of money the gateway actually captured. */
export function paidTotalMinor(bookings: AccountBooking[]): number {
  return listAllPayments(bookings)
    .filter((payment) => payment.paid)
    .reduce((total, payment) => total + payment.amountMinor, 0)
}

/** Attempts that are still waiting for the gateway or a validation. */
export function pendingPaymentCount(bookings: AccountBooking[]): number {
  const pending = new Set(["Initiated", "Redirected", "Pending", "Verified"])
  return listAllPayments(bookings).filter((payment) =>
    pending.has(payment.state)
  ).length
}
