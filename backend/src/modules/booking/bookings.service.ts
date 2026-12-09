import { travelClassLabel } from "../coach/coach.model.ts";
import { paymentsCollection } from "../payments/payments.model.ts";
import { bookings } from "./booking.model.ts";

/**
 * Read-only view of one passenger's bookings for the account dashboard.
 *
 * Every identifier the browser sees is a public one: the booking `reference`
 * and our own `tranId`. MongoDB `_id` values never leave the server.
 */
export type AccountPayment = {
  tranId: string;
  attemptNo: number;
  state: string;
  paid: boolean;
  amountMinor: number;
  currency: string;
  initiatedAt: string;
  paidAt: string | null;
  resolvedAt: string | null;
};

export type AccountBooking = {
  reference: string;
  state: string;
  paid: boolean;
  paidAt: string | null;
  trainNumber: string;
  trainName: string;
  travelDate: string;
  coachCode: string;
  classCode: string;
  classLabel: string;
  seats: { seatNumber: string; displayLabel: string }[];
  passengers: { fullName: string; gender: string; seatLabel: string }[];
  passengerCount: number;
  totalMinor: number;
  currency: string;
  createdAt: string;
  payments: AccountPayment[];
};

function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

/**
 * Lists the signed-in passenger's bookings, newest first, with every payment
 * attempt attached. One query per collection keeps this simple and avoids a
 * per-booking round trip.
 */
export async function listMyBookings(
  purchaserId: string,
): Promise<AccountBooking[]> {
  const bookingDocs = await bookings()
    .find({ purchaserId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  if (bookingDocs.length === 0) return [];

  const paymentDocs = await paymentsCollection
    .find({ bookingId: { $in: bookingDocs.map((booking) => booking._id) } })
    .sort({ createdAt: 1 })
    .toArray();

  const paymentsByBooking = new Map<string, AccountPayment[]>();

  for (const payment of paymentDocs) {
    const key = payment.bookingId.toHexString();
    const list = paymentsByBooking.get(key) ?? [];

    list.push({
      tranId: payment.tranId,
      attemptNo: payment.attemptNo,
      state: payment.state,
      paid: payment.paid === true,
      amountMinor: payment.amountMinor,
      currency: payment.currency,
      initiatedAt: payment.initiatedAt.toISOString(),
      paidAt: toIso(payment.paidAt),
      resolvedAt: toIso(payment.resolvedAt),
    });

    paymentsByBooking.set(key, list);
  }

  return bookingDocs.map((booking) => ({
    reference: booking.reference,
    state: booking.state,
    paid: booking.paid === true,
    paidAt: toIso(booking.paidAt),
    trainNumber: booking.trainNumber,
    trainName: booking.trainName,
    travelDate: booking.travelDate ?? "",
    coachCode: booking.coachCode,
    classCode: booking.classCode,
    classLabel: travelClassLabel(booking.classCode),
    seats: booking.seats.map((seat) => ({
      seatNumber: seat.seatNumber,
      displayLabel: seat.displayLabel,
    })),
    passengers: booking.passengers.map((passenger) => ({
      fullName: passenger.fullName,
      gender: passenger.gender,
      seatLabel: passenger.seat.displayLabel,
    })),
    passengerCount: booking.passengers.length,
    totalMinor: booking.totalMinor,
    currency: booking.currency,
    createdAt: booking.createdAt.toISOString(),
    payments: paymentsByBooking.get(booking._id.toHexString()) ?? [],
  }));
}
