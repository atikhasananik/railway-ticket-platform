import { ObjectId, type WithId } from "mongodb";

import type { SessionUser } from "../../lib/require-user.ts";
import { coaches, seats, travelClassLabel } from "../coach/coach.model.ts";
import { classFareMinor } from "../train/fare.ts";
import { trains } from "../train/train.model.ts";
import {
  HOLD_TTL_MS,
  MAX_SEATS_PER_HOLD,
  attachPassengersSchema,
  bookings,
  createHoldSchema,
  generateBookingReference,
  seatLegs,
  type AttachPassengersInput,
  type BookingPassenger,
  type BookingSeat,
  type CreateHoldInput,
  type IBooking,
} from "./booking.model.ts";

export type HoldSeat = {
  seatId: string;
  seatNumber: string;
  displayLabel: string;
};

export type HoldPassenger = {
  passengerId: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  isPurchaser: boolean;
  seat: HoldSeat;
};

export type HoldSummary = {
  reference: string;
  state: string;
  trainId: string;
  trainNumber: string;
  trainName: string;
  travelDate: string;
  coachId: string;
  coachCode: string;
  classCode: string;
  classLabel: string;
  seats: HoldSeat[];
  passengers: HoldPassenger[];
  contact: { name: string; email: string } | null;
  fareMinor: number;
  totalMinor: number;
  currency: "BDT";
  expiresAt: string;
  remainingSeconds: number;
  createdAt: string;
};

export type HoldFailureCode =
  | "not_found"
  | "forbidden"
  | "conflict"
  | "expired"
  | "cancelled"
  | "state_not_permitted"
  | "fare_unavailable"
  | "seat_not_found"
  | "passenger_count_mismatch";

export type HoldResult =
  | { ok: true; hold: HoldSummary }
  | {
      ok: false;
      code: HoldFailureCode;
      detail?: string;
      seatLabels?: string[];
    };

export type ReleaseResult =
  | { ok: true; reference: string; state: "Cancelled" | "Expired" }
  | { ok: false; code: "not_found" | "forbidden" | "state_not_permitted" };

function toObjectId(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

function toHoldSeat(seat: BookingSeat): HoldSeat {
  return {
    seatId: seat.seatId.toHexString(),
    seatNumber: seat.seatNumber,
    displayLabel: seat.displayLabel,
  };
}

function toHoldPassenger(passenger: BookingPassenger): HoldPassenger {
  return {
    passengerId: passenger.passengerId.toHexString(),
    fullName: passenger.fullName,
    dateOfBirth: passenger.dateOfBirth,
    gender: passenger.gender,
    isPurchaser: passenger.isPurchaser,
    seat: toHoldSeat(passenger.seat),
  };
}

function summaryFromBooking(
  booking: WithId<IBooking>,
  now = new Date(),
): HoldSummary {
  const expiresAt = booking.holdExpiresAt ?? now;
  const remainingSeconds = Math.max(
    0,
    Math.ceil((expiresAt.getTime() - now.getTime()) / 1000),
  );

  return {
    reference: booking.reference,
    state: booking.state,
    trainId: booking.trainId.toHexString(),
    trainNumber: booking.trainNumber,
    trainName: booking.trainName,
    travelDate: booking.travelDate ?? "",
    coachId: booking.coachId.toHexString(),
    coachCode: booking.coachCode,
    classCode: booking.classCode,
    classLabel: travelClassLabel(booking.classCode),
    seats: booking.seats.map(toHoldSeat),
    passengers: booking.passengers.map(toHoldPassenger),
    contact: booking.contact
      ? { name: booking.contact.name, email: booking.contact.email }
      : null,
    fareMinor: booking.fareMinor,
    totalMinor: booking.totalMinor,
    currency: booking.currency,
    expiresAt: expiresAt.toISOString(),
    remainingSeconds,
    createdAt: booking.createdAt.toISOString(),
  };
}

function isOwner(booking: IBooking, user: SessionUser): boolean {
  return booking.purchaserId === user.id || user.role === "Admin";
}

function canRead(booking: IBooking, user: SessionUser): boolean {
  return (
    booking.purchaserId === user.id ||
    user.role === "Admin" ||
    user.role === "Operator"
  );
}

type InsertedBooking = { _id: ObjectId; reference: string };

async function insertBooking(
  document: Omit<IBooking, "_id" | "reference">,
): Promise<InsertedBooking> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateBookingReference();

    try {
      const result = await bookings().insertOne({
        ...document,
        reference,
      });
      return { _id: result.insertedId, reference };
    } catch (error) {
      if ((error as { code?: number }).code === 11000) continue;
      throw error;
    }
  }

  throw new Error("Could not allocate a unique booking reference");
}

async function releaseSeatLegs(bookingId: ObjectId): Promise<void> {
  await seatLegs().deleteMany({ bookingId });
}

async function expireBooking(booking: WithId<IBooking>): Promise<void> {
  const now = new Date();

  await bookings().updateOne(
    { _id: booking._id, state: "Held" },
    {
      $set: {
        state: "Expired",
        holdExpiresAt: null,
        updatedAt: now,
      },
    },
  );

  await releaseSeatLegs(booking._id);
}

/**
 * Atomically claims every requested seat for one booking on one travel date.
 * The unique `(trainId, seatId, travelDate)` index decides concurrent claims;
 * expired holds are taken over with a conditional update before an insert is
 * attempted. A partial claim is always rolled back.
 */
export async function createHold(
  user: SessionUser,
  input: CreateHoldInput,
): Promise<HoldResult> {
  const parsed = createHoldSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "seat_not_found",
      detail: "The seat selection is not valid.",
    };
  }

  const trainId = toObjectId(parsed.data.trainId);
  const coachId = toObjectId(parsed.data.coachId);
  if (!trainId || !coachId) {
    return { ok: false, code: "not_found" };
  }

  const train = await trains().findOne({ _id: trainId });
  if (!train) return { ok: false, code: "not_found" };
  if (train.status !== "active") {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: "This train is not open for booking.",
    };
  }

  const coach = await coaches().findOne({
    _id: coachId,
    trainId,
    status: "active",
  });
  if (!coach) {
    return {
      ok: false,
      code: "not_found",
      detail: "That coach is not part of this train.",
    };
  }

  // The fare belongs to the coach's travel class, not to the whole train.
  const fareMinor = classFareMinor(train, coach.classCode);

  if (fareMinor === null) {
    return {
      ok: false,
      code: "fare_unavailable",
      detail: "This class has no fare configured, so seats cannot be sold.",
    };
  }

  const seatIds = parsed.data.seatIds.map((id) => new ObjectId(id));
  const seatDocuments = await seats()
    .find({
      _id: { $in: seatIds },
      trainId,
      coachId,
      status: "available",
    })
    .toArray();

  if (seatDocuments.length !== seatIds.length) {
    return {
      ok: false,
      code: "seat_not_found",
      detail: "One or more seats do not exist in this coach.",
    };
  }

  const seatById = new Map(
    seatDocuments.map((seat) => [
      (seat._id as ObjectId).toHexString(),
      seat,
    ]),
  );

  const bookingSeats: BookingSeat[] = [];
  for (const id of parsed.data.seatIds) {
    const seat = seatById.get(id);
    if (!seat) {
      return {
        ok: false,
        code: "seat_not_found",
        detail: "One or more seats do not exist in this coach.",
      };
    }

    bookingSeats.push({
      seatId: seat._id as ObjectId,
      seatNumber: seat.seatNumber,
      displayLabel: seat.displayLabel,
    });
  }

  if (bookingSeats.length > MAX_SEATS_PER_HOLD) {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: `Select at most ${MAX_SEATS_PER_HOLD} seats.`,
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + HOLD_TTL_MS);

  const inserted = await insertBooking({
    purchaserId: user.id,
    purchaserEmail: user.email,
    trainId,
    trainNumber: train.number,
    trainName: train.name,
    travelDate: parsed.data.travelDate,
    coachId,
    coachCode: coach.code,
    classCode: coach.classCode,
    seats: bookingSeats,
    passengers: [],
    contact: null,
    fareMinor,
    totalMinor: fareMinor * bookingSeats.length,
    currency: "BDT",
    holdExpiresAt: expiresAt,
    state: "Held",
    paid: false,
    paidAt: null,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  });

  for (const seat of bookingSeats) {
    // Take over an expired hold on the same seat, atomically.
    const takeover = await seatLegs().updateOne(
      {
        trainId,
        travelDate: parsed.data.travelDate,
        seatId: seat.seatId,
        state: "held",
        expiresAt: { $lte: now },
      },
      {
        $set: {
          travelDate: parsed.data.travelDate,
          coachId,
          bookingId: inserted._id,
          purchaserId: user.id,
          expiresAt,
          updatedAt: now,
        },
      },
    );

    if (takeover.matchedCount === 1) continue;

    try {
      await seatLegs().insertOne({
        trainId,
        travelDate: parsed.data.travelDate,
        coachId,
        seatId: seat.seatId,
        seatNumber: seat.seatNumber,
        displayLabel: seat.displayLabel,
        state: "held",
        bookingId: inserted._id,
        purchaserId: user.id,
        expiresAt,
        soldAt: null,
        createdAt: now,
        updatedAt: now,
      });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;

      await releaseSeatLegs(inserted._id);
      await bookings().updateOne(
        { _id: inserted._id },
        {
          $set: {
            state: "Cancelled",
            holdExpiresAt: null,
            updatedAt: new Date(),
          },
        },
      );

      return {
        ok: false,
        code: "conflict",
        detail: `${seat.displayLabel} was taken by another passenger. Choose a different seat.`,
        seatLabels: [seat.displayLabel],
      };
    }
  }

  return {
    ok: true,
    hold: summaryFromBooking({
      _id: inserted._id,
      reference: inserted.reference,
      purchaserId: user.id,
      purchaserEmail: user.email,
      trainId,
      trainNumber: train.number,
      trainName: train.name,
      travelDate: parsed.data.travelDate,
      coachId,
      coachCode: coach.code,
      classCode: coach.classCode,
      seats: bookingSeats,
      passengers: [],
      contact: null,
      fareMinor,
      totalMinor: fareMinor * bookingSeats.length,
      currency: "BDT",
      holdExpiresAt: expiresAt,
      state: "Held",
      paid: false,
      paidAt: null,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    }),
  };
}

/** Reads a hold, expiring it on read if its TTL has passed. */
export async function getHold(
  user: SessionUser,
  reference: string,
): Promise<HoldResult> {
  const booking = await bookings().findOne({ reference });
  if (!booking) return { ok: false, code: "not_found" };

  if (!canRead(booking, user)) return { ok: false, code: "forbidden" };

  if (booking.state === "Held") {
    if (!booking.holdExpiresAt || booking.holdExpiresAt <= new Date()) {
      await expireBooking(booking);
      return {
        ok: false,
        code: "expired",
        detail: "The seat hold expired and the seats were released.",
      };
    }

    return { ok: true, hold: summaryFromBooking(booking) };
  }

  if (booking.state === "Expired") {
    return {
      ok: false,
      code: "expired",
      detail: "The seat hold expired and the seats were released.",
    };
  }

  if (booking.state === "Cancelled") {
    return {
      ok: false,
      code: "cancelled",
      detail: "This hold was cancelled.",
    };
  }

  return { ok: true, hold: summaryFromBooking(booking) };
}

/** Attaches the passenger records to an active hold, one seat per passenger. */
export async function attachPassengers(
  user: SessionUser,
  reference: string,
  input: AttachPassengersInput,
): Promise<HoldResult> {
  const parsed = attachPassengersSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "passenger_count_mismatch",
      detail: "Check the passenger details.",
    };
  }

  const booking = await bookings().findOne({ reference });
  if (!booking) return { ok: false, code: "not_found" };
  if (!isOwner(booking, user)) return { ok: false, code: "forbidden" };

  if (booking.state === "Held") {
    if (!booking.holdExpiresAt || booking.holdExpiresAt <= new Date()) {
      await expireBooking(booking);
      return {
        ok: false,
        code: "expired",
        detail: "The seat hold expired before the details were saved.",
      };
    }
  } else {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: "This hold is no longer active.",
    };
  }

  if (parsed.data.passengers.length !== booking.seats.length) {
    return {
      ok: false,
      code: "passenger_count_mismatch",
      detail: `Enter details for exactly ${booking.seats.length} passenger${
        booking.seats.length === 1 ? "" : "s"
      }.`,
    };
  }

  const passengers: BookingPassenger[] = parsed.data.passengers.map(
    (passenger, index) => ({
      passengerId: new ObjectId(),
      fullName: passenger.fullName,
      dateOfBirth: passenger.dateOfBirth,
      gender: passenger.gender,
      isPurchaser: passenger.isPurchaser ?? false,
      seat: booking.seats[index],
    }),
  );

  const now = new Date();
  const contact = {
    name: parsed.data.contact.name,
    email: parsed.data.contact.email,
    emailNormalized: parsed.data.contact.email.toLowerCase(),
  };

  const updated = await bookings().findOneAndUpdate(
    { _id: booking._id, state: "Held" },
    {
      $set: {
        passengers,
        contact,
        updatedAt: now,
      },
    },
    { returnDocument: "after" },
  );

  if (!updated) {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: "This hold is no longer active.",
    };
  }

  return { ok: true, hold: summaryFromBooking(updated) };
}

/** Releases a hold and its seats; repeated calls are idempotent. */
export async function releaseHold(
  user: SessionUser,
  reference: string,
): Promise<ReleaseResult> {
  const booking = await bookings().findOne({ reference });
  if (!booking) return { ok: false, code: "not_found" };
  if (!isOwner(booking, user)) return { ok: false, code: "forbidden" };

  if (booking.state === "Held") {
    const now = new Date();
    await bookings().updateOne(
      { _id: booking._id, state: "Held" },
      {
        $set: {
          state: "Cancelled",
          holdExpiresAt: null,
          updatedAt: now,
        },
      },
    );
    await releaseSeatLegs(booking._id);

    return { ok: true, reference: booking.reference, state: "Cancelled" };
  }

  if (booking.state === "Expired" || booking.state === "Cancelled") {
    await releaseSeatLegs(booking._id);
    return {
      ok: true,
      reference: booking.reference,
      state: booking.state === "Expired" ? "Expired" : "Cancelled",
    };
  }

  return { ok: false, code: "state_not_permitted" };
}

/**
 * Expires stale holds even when nobody is using the application. It marks the
 * booking terminal and deletes its legs; the TTL index is only a backup.
 */
export async function sweepExpiredHolds(): Promise<number> {
  const now = new Date();
  const stale = await bookings()
    .find({ state: "Held", holdExpiresAt: { $lte: now } })
    .project<{ _id: ObjectId }>({ _id: 1 })
    .limit(500)
    .toArray();

  for (const booking of stale) {
    await bookings().updateOne(
      { _id: booking._id, state: "Held" },
      {
        $set: {
          state: "Expired",
          holdExpiresAt: null,
          updatedAt: now,
        },
      },
    );
    await releaseSeatLegs(booking._id);
  }

  // Clean up any orphaned expired legs whose booking update did not run.
  await seatLegs().deleteMany({
    state: "held",
    expiresAt: { $lte: now },
  });

  return stale.length;
}

/** Starts the periodic sweeper. The timer never keeps the process alive. */
export function startHoldSweeper(intervalMs = 30_000): NodeJS.Timeout {
  const timer = setInterval(() => {
    sweepExpiredHolds().catch((error) => {
      console.error("[holds] expiry sweep failed", error);
    });
  }, intervalMs);

  timer.unref();
  return timer;
}

/** Drops pre-date indexes before the date-scoped ones replace them. */
async function dropLegacyIndexes(): Promise<void> {
  const legacy = [
    {
      collection: seatLegs(),
      names: ["ux_seatlegs_occupancy", "ix_seatlegs_availability"],
    },
    { collection: bookings(), names: ["ix_bookings_train_state"] },
  ];

  for (const { collection, names } of legacy) {
    for (const name of names) {
      try {
        await collection.dropIndex(name);
      } catch (error) {
        if ((error as { codeName?: string }).codeName !== "IndexNotFound") {
          throw error;
        }
      }
    }
  }
}

/** Creates the booking/occupancy indexes that enforce the guarantees. */
export async function ensureBookingIndexes(): Promise<void> {
  await dropLegacyIndexes();

  await Promise.all([
    // Occupancy is unique per train, seat, and travel date. This is the
    // concurrency guarantee for a dated run.
    seatLegs().createIndex(
      { trainId: 1, seatId: 1, travelDate: 1 },
      { unique: true, name: "ux_seatlegs_occupancy_by_date" },
    ),
    seatLegs().createIndex(
      { trainId: 1, travelDate: 1, state: 1, expiresAt: 1 },
      { name: "ix_seatlegs_availability_by_date" },
    ),
    seatLegs().createIndex(
      { bookingId: 1, state: 1 },
      { name: "ix_seatlegs_booking" },
    ),
    seatLegs().createIndex(
      { expiresAt: 1 },
      {
        name: "ttl_seatlegs_holds",
        expireAfterSeconds: 0,
        partialFilterExpression: { state: "held" },
      },
    ),
    bookings().createIndex(
      { reference: 1 },
      { unique: true, name: "ux_bookings_reference" },
    ),
    bookings().createIndex(
      { purchaserId: 1, createdAt: -1 },
      { name: "ix_bookings_purchaser" },
    ),
    // Back-office list: newest first, and the same order under a state filter.
    bookings().createIndex(
      { createdAt: -1, _id: -1 },
      { name: "ix_bookings_created" },
    ),
    bookings().createIndex(
      { state: 1, createdAt: -1, _id: -1 },
      { name: "ix_bookings_state_created" },
    ),
    bookings().createIndex(
      { state: 1, holdExpiresAt: 1 },
      {
        name: "ix_bookings_state_hold",
        partialFilterExpression: { state: "Held" },
      },
    ),
    bookings().createIndex(
      { trainId: 1, travelDate: 1, state: 1 },
      { name: "ix_bookings_train_date_state" },
    ),
  ]);
}

export default {
  createHold,
  getHold,
  attachPassengers,
  releaseHold,
  sweepExpiredHolds,
  startHoldSweeper,
  ensureBookingIndexes,
};
