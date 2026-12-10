import { ObjectId, type Filter } from "mongodb";

import { writeAuditEntry } from "../../lib/audit.ts";
import type { StaffUser } from "../../lib/require-staff.ts";
import { travelClassLabel } from "../coach/coach.model.ts";
import {
  bookingReferencePattern,
  paymentsCollection,
} from "../payments/payments.model.ts";
import {
  REFUND_DESTINATION,
  REFUND_POLICY,
  REFUND_POLICY_VERSION,
  type RefundState,
} from "../refunds/refunds.model.ts";
import {
  findCapturedPayment,
  startCancellationRefund,
  type CancellationRefundSummary,
} from "../refunds/refunds.service.ts";
export type { CancellationRefundSummary } from "../refunds/refunds.service.ts";
import {
  bookings,
  seatLegs,
  type BookingState,
  type IBooking,
} from "./booking.model.ts";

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

/* -------------------------------------------------------------------------- */
/* Back-office booking search (09 §11.2)                                      */
/* -------------------------------------------------------------------------- */

const cursorPattern = /^[A-Za-z0-9_-]+$/;

/** Position of the last row on a page, encoded as an opaque cursor. */
export type BookingCursor = { createdAt: Date; id: ObjectId };

/** What the single search box resolved to; `null` means "not a reference or email". */
export type BookingSearchTarget = {
  kind: "reference" | "email";
  value: string;
};

export type ListBookingsInput = {
  search?: BookingSearchTarget;
  state?: BookingState;
  from?: string;
  to?: string;
  limit: number;
  cursor?: BookingCursor;
  /** Admin sees the booking total; an Operator must not receive money fields. */
  includeMoney: boolean;
};

/**
 * One row of the back-office list. Public identifiers only: the booking
 * reference, never a MongoDB `_id`, and never the purchaser's internal id.
 */
export type StaffBooking = {
  reference: string;
  state: string;
  paid: boolean;
  paidAt: string | null;
  purchaser: { name: string | null; email: string };
  train: { number: string; name: string };
  travelDate: string;
  coachCode: string;
  classCode: string;
  passengerCount: number;
  seatCount: number;
  createdAt: string;
  updatedAt: string;
  /** Integer minor units. Admin only. */
  totalMinor?: number;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Resolves the one search box. A reference is matched exactly; anything with
 * an `@` must be a full email address, so a half-typed address is rejected
 * instead of silently returning every booking.
 */
export function resolveBookingSearch(raw: string): BookingSearchTarget | null {
  const value = raw.trim();
  if (bookingReferencePattern.test(value.toUpperCase())) {
    return { kind: "reference", value: value.toUpperCase() };
  }

  if (value.includes("@") && emailPattern.test(value)) {
    return { kind: "email", value: value.toLowerCase() };
  }

  return null;
}

export function encodeBookingCursor(createdAt: Date, id: ObjectId): string {
  return Buffer.from(
    JSON.stringify({ createdAt: createdAt.toISOString(), id: id.toHexString() }),
    "utf8",
  ).toString("base64url");
}

/**
 * Decodes a cursor produced by `encodeBookingCursor`. Returns null for anything
 * malformed so the controller can answer a field-level `validation_failed`
 * instead of throwing a 500.
 */
export function decodeBookingCursor(raw: string): BookingCursor | null {
  if (!cursorPattern.test(raw)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as unknown;

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("createdAt" in parsed) ||
      !("id" in parsed)
    ) {
      return null;
    }

    const { createdAt, id } = parsed as { createdAt: unknown; id: unknown };
    if (typeof createdAt !== "string" || typeof id !== "string") return null;
    if (!ObjectId.isValid(id)) return null;

    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return null;

    return { createdAt: date, id: new ObjectId(id) };
  } catch {
    return null;
  }
}

/**
 * Combines the filters into one query. The email comparison is case-insensitive
 * on `purchaserEmail`; because it runs through `$toLower` it cannot use a plain
 * index, so it is a search aid rather than a bulk export path.
 */
function buildBookingFilter(input: ListBookingsInput): Filter<IBooking> {
  const conditions: Filter<IBooking>[] = [];

  if (input.search?.kind === "reference") {
    conditions.push({ reference: input.search.value });
  }

  if (input.search?.kind === "email") {
    conditions.push({
      $expr: { $eq: [{ $toLower: "$purchaserEmail" }, input.search.value] },
    });
  }

  if (input.state) conditions.push({ state: input.state });

  if (input.from || input.to) {
    const travelDate: { $gte?: string; $lte?: string } = {};
    if (input.from) travelDate.$gte = input.from;
    if (input.to) travelDate.$lte = input.to;
    conditions.push({ travelDate });
  }

  if (input.cursor) {
    conditions.push({
      $or: [
        { createdAt: { $lt: input.cursor.createdAt } },
        { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } },
      ],
    });
  }

  return conditions.length > 0 ? { $and: conditions } : {};
}

/** The purchaser's name: the contact, else the passenger marked as purchaser. */
function purchaserName(booking: IBooking): string | null {
  if (booking.contact?.name) return booking.contact.name;

  const purchaser = booking.passengers?.find((passenger) => passenger.isPurchaser);
  return purchaser?.fullName ?? null;
}

function toStaffBooking(
  booking: IBooking,
  includeMoney: boolean,
): StaffBooking {
  return {
    reference: booking.reference,
    state: booking.state,
    paid: booking.paid === true,
    paidAt: toIso(booking.paidAt),
    purchaser: {
      name: purchaserName(booking),
      email: booking.purchaserEmail,
    },
    train: { number: booking.trainNumber, name: booking.trainName },
    travelDate: booking.travelDate ?? "",
    coachCode: booking.coachCode,
    classCode: booking.classCode,
    passengerCount: booking.passengers?.length ?? 0,
    seatCount: booking.seats?.length ?? 0,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    ...(includeMoney ? { totalMinor: booking.totalMinor } : {}),
  };
}

/**
 * Lists any booking for an Admin or Operator, newest first.
 *
 * Cursor pagination is keyed on `(createdAt, _id)` so bookings created in the
 * same millisecond cannot be skipped or repeated between pages.
 */
export async function listBookingsForStaff(
  input: ListBookingsInput,
): Promise<{ bookings: StaffBooking[]; nextCursor: string | null }> {
  const documents = await bookings()
    .find(buildBookingFilter(input), {
      projection: {
        reference: 1,
        state: 1,
        paid: 1,
        paidAt: 1,
        purchaserEmail: 1,
        contact: 1,
        passengers: 1,
        seats: 1,
        trainNumber: 1,
        trainName: 1,
        travelDate: 1,
        coachCode: 1,
        classCode: 1,
        totalMinor: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    })
    .sort({ createdAt: -1, _id: -1 })
    .limit(input.limit + 1)
    .toArray();

  const hasMore = documents.length > input.limit;
  const page = hasMore ? documents.slice(0, input.limit) : documents;
  const last = page.at(-1);

  const nextCursor =
    hasMore && last?._id instanceof ObjectId && last.createdAt instanceof Date
      ? encodeBookingCursor(last.createdAt, last._id)
      : null;

  return {
    bookings: page.map((booking) => toStaffBooking(booking, input.includeMoney)),
    nextCursor,
  };
}

/* -------------------------------------------------------------------------- */
/* Staff cancellation and automatic refund (09 §11.3)                         */
/* -------------------------------------------------------------------------- */

/**
 * Booking states a staff member may cancel.
 *
 * The provisional policy (recorded in the decision log) is that any live
 * booking can be cancelled; terminal states (`Cancelled`, `Refunded`,
 * `PartiallyRefunded`, `Abandoned`) are already closed, and `Draft` never
 * reached a passenger. CP-05 is unset, so no date window is applied.
 */
const cancellableStates: readonly BookingState[] = [
  "Held",
  "PaymentPending",
  "Confirmed",
  "Failed",
  "Expired",
];

function isCancellable(state: BookingState): boolean {
  return cancellableStates.includes(state);
}

/** What a cancellation did with the booking and the money. */
export type CancelBookingOutcome =
  | "cancelled"
  | "cancelled_refund_failed"
  | "cancelled_refund_processing"
  | "cancelled_without_refund";

/** The refund part of a cancellation preview. */
export type CancellationRefundPreview = {
  /** True when a captured payment still has money to return. */
  applicable: boolean;
  /** Integer minor units; omitted entirely for an Operator. */
  amountMinor?: number;
  currency: string;
  policy: string;
  policyVersion: string;
  destination: string;
  detail: string;
};

export type CancellationPreview = {
  eligible: boolean;
  detail: string;
  refund: CancellationRefundPreview;
};

export type PreviewCancellationResult =
  | { ok: true; booking: StaffBooking; cancellation: CancellationPreview }
  | { ok: false; code: "not_found" };

/**
 * Booking rows and the cancellation outcome, kept together so the controller
 * can shape one response without re-reading the database.
 */
export type CancelBookingResult =
  | {
      ok: true;
      outcome: CancelBookingOutcome;
      booking: StaffBooking;
      refund: CancellationRefundSummary;
    }
  | {
      ok: false;
      code: "not_found" | "state_not_permitted";
      detail: string;
    };

function refundOutcome(state: RefundState | "Skipped"): CancelBookingOutcome {
  if (state === "Skipped") return "cancelled_without_refund";
  if (state === "Completed") return "cancelled";
  if (state === "Processing") return "cancelled_refund_processing";
  return "cancelled_refund_failed";
}

/** Reads the captured payment and reports what a cancellation would refund. */
async function buildRefundPreview(
  booking: IBooking & { _id: ObjectId },
  includeMoney: boolean,
): Promise<CancellationRefundPreview> {
  const payment = await findCapturedPayment(booking._id);

  const capturedMinor = payment?.capturedAmountMinor ?? 0;
  const refundedMinor = payment?.refundedMinor ?? 0;
  const refundableMinor = Math.max(0, capturedMinor - refundedMinor);
  const applicable = refundableMinor > 0;

  return {
    applicable,
    // An Operator must never receive money data, so the key is absent rather
    // than zero for that role.
    ...(includeMoney ? { amountMinor: applicable ? refundableMinor : 0 } : {}),
    currency: payment?.currency ?? booking.currency,
    policy: REFUND_POLICY,
    policyVersion: REFUND_POLICY_VERSION,
    destination: REFUND_DESTINATION,
    detail: applicable
      ? "The full unrefunded amount will be returned automatically after cancellation."
      : "There is no captured payment to refund.",
  };
}

/**
 * Shows what cancelling one booking would do before staff confirm. FR-46/47
 * require the rule and the amount to be visible *before* confirmation, so this
 * is a separate read rather than a "are you sure?" dialog.
 */
export async function previewCancellation(
  reference: string,
  includeMoney: boolean,
): Promise<PreviewCancellationResult> {
  const booking = await bookings().findOne({ reference });
  if (!booking) return { ok: false, code: "not_found" };

  const eligible = isCancellable(booking.state);
  const refund = eligible
    ? await buildRefundPreview(booking, includeMoney)
    : {
        applicable: false,
        ...(includeMoney ? { amountMinor: 0 } : {}),
        currency: booking.currency,
        policy: REFUND_POLICY,
        policyVersion: REFUND_POLICY_VERSION,
        destination: REFUND_DESTINATION,
        detail: "Nothing will be refunded because the booking cannot be cancelled.",
      };

  return {
    ok: true,
    booking: toStaffBooking(booking, includeMoney),
    cancellation: {
      eligible,
      detail: eligible
        ? "This booking can be cancelled by back-office staff."
        : `A booking in state ${booking.state} cannot be cancelled.`,
      refund,
    },
  };
}

/**
 * Cancels a booking for Admin or Operator and starts the automatic refund.
 *
 * The state change is a single conditional update, so two staff members (or a
 * payment callback racing the cancellation) cannot both claim it. Seats are
 * freed for the dated run, the action is audited, and the refund runs through
 * `startCancellationRefund`. A failed refund leaves the booking `Cancelled`
 * with the reason stored on the refund row, never silently unrefunded.
 */
export async function cancelBooking(input: {
  reference: string;
  reason: string;
  actor: StaffUser;
  includeMoney: boolean;
}): Promise<CancelBookingResult> {
  const booking = await bookings().findOne({ reference: input.reference });
  if (!booking) {
    return {
      ok: false,
      code: "not_found",
      detail: "No booking matches that reference.",
    };
  }

  if (!isCancellable(booking.state)) {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: `A booking in state ${booking.state} cannot be cancelled.`,
    };
  }

  const now = new Date();
  const claimed = await bookings().findOneAndUpdate(
    { _id: booking._id, state: { $in: [...cancellableStates] } },
    {
      $set: {
        state: "Cancelled",
        holdExpiresAt: null,
        updatedAt: now,
        cancellation: {
          at: now,
          reason: input.reason,
          policyVersion: REFUND_POLICY_VERSION,
          refundedMinor: 0,
        },
      },
    },
    { returnDocument: "after" },
  );

  if (!claimed) {
    return {
      ok: false,
      code: "state_not_permitted",
      detail:
        "The booking changed while the cancellation was being applied. Reload and try again.",
    };
  }

  // A cancelled booking must not keep its seats occupied on that travel date.
  await seatLegs().deleteMany({ bookingId: booking._id });

  try {
    await writeAuditEntry({
      actor: {
        type: "user",
        id: ObjectId.isValid(input.actor.id)
          ? new ObjectId(input.actor.id)
          : input.actor.id,
        role: input.actor.role,
      },
      action: "booking.cancel",
      entityType: "booking",
      entityId: booking._id,
      before: { state: booking.state },
      after: { state: "Cancelled" },
      reason: input.reason,
    });
  } catch (error) {
    // The cancellation is already committed. A missing audit line must not
    // turn a real cancellation into a 500 that the caller would retry.
    console.error("[bookings] could not write the cancellation audit entry", error);
  }

  let refund: CancellationRefundSummary;
  try {
    refund = await startCancellationRefund({
      booking: claimed,
      actor: input.actor,
      reason: input.reason,
    });
  } catch (error) {
    // The booking is cancelled, so report that outcome honestly instead of a
    // 500 that cannot be repeated (the state is no longer cancellable).
    console.error("[bookings] the cancellation refund could not start", error);
    refund = {
      state: "Failed",
      amountMinor: null,
      currency: claimed.currency,
      policy: REFUND_POLICY,
      policyVersion: REFUND_POLICY_VERSION,
      destination: REFUND_DESTINATION,
      detail:
        error instanceof Error
          ? `The booking is cancelled, but the refund could not be started: ${error.message}`
          : "The booking is cancelled, but the refund could not be started.",
    };
  }

  // A completed refund moves the booking to `Refunded`, so read it back.
  const latest = (await bookings().findOne({ _id: booking._id })) ?? claimed;

  return {
    ok: true,
    outcome: refundOutcome(refund.state),
    booking: toStaffBooking(latest, input.includeMoney),
    refund,
  };
}
