import { randomInt } from "node:crypto";

import type { ObjectId } from "mongodb";
import { z } from "zod";

import { db } from "../../config/db.ts";
import {
  isPastTravelDate,
  isTravelDate,
} from "../../lib/travel-date.ts";

/**
 * CP-01 was Blocked with no value. On 2026-12-07 the product owner chose a
 * ten-minute hold; it is recorded as a provisional decision in the decision
 * log until the parameter is formally baselined.
 */
export const HOLD_TTL_MS = 10 * 60 * 1000;

/**
 * A technical guard for one request, matching the nine-passenger ceiling the
 * search page already uses. It is not the CP-03 policy limit, which is unset.
 */
export const MAX_SEATS_PER_HOLD = 9;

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
] as const;

export type BookingState = (typeof bookingStates)[number];

export const seatLegStates = ["held", "sold"] as const;
export type SeatLegState = (typeof seatLegStates)[number];

export const passengerGenders = ["M", "F", "O"] as const;
export type PassengerGender = (typeof passengerGenders)[number];

export type BookingSeat = {
  seatId: ObjectId;
  seatNumber: string;
  displayLabel: string;
};

export type BookingPassenger = {
  passengerId: ObjectId;
  fullName: string;
  dateOfBirth: string;
  gender: PassengerGender;
  isPurchaser: boolean;
  seat: BookingSeat;
};

export type BookingContact = {
  name: string;
  email: string;
  emailNormalized: string;
};

/**
 * The cancellation snapshot required by 08 §3.12 for a `Cancelled` booking
 * (08 line 1213: a policy version is mandatory). `refundedMinor` records how
 * much of the capture has actually been returned, so `Refunded` can be proven
 * against `payments.capturedAmountMinor`.
 */
export type BookingCancellation = {
  at: Date;
  reason: string;
  policyVersion: string;
  refundedMinor: number;
};

export interface IBooking {
  _id?: ObjectId;
  reference: string;
  /** Better Auth user id; holds always have an owner. */
  purchaserId: string;
  purchaserEmail: string;
  trainId: ObjectId;
  trainNumber: string;
  trainName: string;
  /** Calendar date the seats are held for (`YYYY-MM-DD`). */
  travelDate: string;
  coachId: ObjectId;
  coachCode: string;
  classCode: string;
  seats: BookingSeat[];
  passengers: BookingPassenger[];
  contact: BookingContact | null;
  fareMinor: number;
  totalMinor: number;
  currency: "BDT";
  /** Required while the booking is `Held`. */
  holdExpiresAt: Date | null;
  state: BookingState;
  /** Set after a server-verified payment; the state stays `Confirmed`. */
  paid: boolean;
  paidAt: Date | null;
  /** Present once a staff member cancels the booking. */
  cancellation?: BookingCancellation;
  createdAt: Date;
  updatedAt: Date;
  schemaVersion: number;
}

/**
 * One occupied seat on one dated run. `trainId` plus `travelDate` is the
 * provisional dated-run identity; the whole journey remains the inventory
 * unit until services and journey segments exist.
 */
export interface ISeatLeg {
  _id?: ObjectId;
  trainId: ObjectId;
  /** Calendar date of this occupancy (`YYYY-MM-DD`). */
  travelDate: string;
  coachId: ObjectId;
  seatId: ObjectId;
  seatNumber: string;
  displayLabel: string;
  state: SeatLegState;
  bookingId: ObjectId;
  purchaserId: string;
  expiresAt: Date | null;
  soldAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const objectIdString = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{24}$/i, "Use a valid identifier");

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

/** One calendar travel date; past dates are rejected. */
export const travelDateSchema = z
  .string()
  .trim()
  .refine(isTravelDate, "Use a valid travel date (YYYY-MM-DD)")
  .refine(
    (value) => !isPastTravelDate(value),
    "Travel date cannot be in the past",
  );

function isPastOrToday(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;

  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);
  return value <= todayIso && parsed.getUTCFullYear() >= 1900;
}

/** Body accepted by `POST /api/v1/holds`. */
export const createHoldSchema = z.strictObject({
  trainId: objectIdString,
  travelDate: travelDateSchema,
  coachId: objectIdString,
  seatIds: z
    .array(objectIdString)
    .min(1, "Select at least one seat")
    .max(MAX_SEATS_PER_HOLD, `Select at most ${MAX_SEATS_PER_HOLD} seats`)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "The same seat was selected twice",
    }),
});

export const holdPassengerSchema = z.strictObject({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter the passenger's full name")
    .max(80, "Use 80 characters or fewer"),
  dateOfBirth: z
    .string()
    .trim()
    .regex(isoDatePattern, "Use a valid date of birth")
    .refine(isPastOrToday, "Enter a real past date"),
  gender: z.enum(passengerGenders),
  isPurchaser: z.boolean().optional().default(false),
});

/** Body accepted by `PATCH /api/v1/holds/{reference}/passengers`. */
export const attachPassengersSchema = z.strictObject({
  passengers: z
    .array(holdPassengerSchema)
    .min(1, "Add at least one passenger")
    .max(MAX_SEATS_PER_HOLD),
  contact: z.strictObject({
    name: z
      .string()
      .trim()
      .min(2, "Enter a contact name")
      .max(80, "Use 80 characters or fewer"),
    email: z
      .string()
      .trim()
      .max(254)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"),
  }),
});

export type CreateHoldInput = z.infer<typeof createHoldSchema>;
export type AttachPassengersInput = z.infer<typeof attachPassengersSchema>;

/**
 * Query accepted by `GET /api/v1/bookings` (09 §11.2).
 *
 * `q` is the single back-office search box: a booking reference or the
 * purchaser's email. `from`/`to` bound the travel date inclusively, and
 * `limit` is capped so one request cannot scan the collection.
 */
export const listBookingsQuerySchema = z.strictObject({
  q: z
    .string()
    .trim()
    .min(1, "Enter a booking reference or the purchaser's email")
    .max(254)
    .optional(),
  state: z
    .enum(bookingStates, { error: "Use a known booking state" })
    .optional(),
  from: z
    .string()
    .trim()
    .refine(isTravelDate, "Use a from date (YYYY-MM-DD)")
    .optional(),
  to: z
    .string()
    .trim()
    .refine(isTravelDate, "Use a to date (YYYY-MM-DD)")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(512).optional(),
});

export type ListBookingsQuery = z.infer<typeof listBookingsQuerySchema>;

/**
 * Body accepted by `POST /api/v1/bookings/{ref}/cancel` (09 §11.3).
 *
 * A reason is mandatory because FR-65/FR-68 require the action to be
 * defensible in an audit. The bound is a technical guard, not policy.
 */
export const cancelBookingSchema = z.strictObject({
  reason: z
    .string()
    .trim()
    .min(5, "Give a reason for the cancellation")
    .max(500, "Use 500 characters or fewer"),
});

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;

const REFERENCE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** `RM-` plus six Crockford base32 characters, as required by 08 §3.12. */
export function generateBookingReference(): string {
  let suffix = "";
  for (let index = 0; index < 6; index += 1) {
    suffix += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  }

  return `RM-${suffix}`;
}

export const bookings = () => db.collection<IBooking>("bookings");
export const seatLegs = () => db.collection<ISeatLeg>("seatLegs");
