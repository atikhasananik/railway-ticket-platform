import { ObjectId } from "mongodb";

import { bookings, seatLegs } from "../booking/booking.model.ts";
import { getTrainComposition } from "../coach/coach.service.ts";
import { getTrainById } from "../train/train.service.ts";
import type {
  RosterClass,
  RosterCoach,
  RosterCoachCounts,
  RosterOccupant,
  RosterResult,
  TrainRoster,
} from "./roster.model.ts";

/** Seat labels sort naturally: A1, A2, A10 rather than A1, A10, A2. */
const seatCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

/**
 * Builds the dated passenger roster for one train (09 §5.7).
 *
 * Occupancy is read from `seatLegs`, the same authority the public seat map
 * uses, so the two views cannot disagree. Only `sold` legs and holds that have
 * not expired are occupied; a released leg (cancelled or refunded booking) is
 * gone, so that passenger disappears from the roster. Each leg is matched to
 * its booking and to the passenger whose `seat.seatId` equals the leg.
 */
export async function getTrainRoster(
  trainId: string,
  travelDate: string,
): Promise<RosterResult> {
  const [train, compositionResult] = await Promise.all([
    getTrainById(trainId),
    getTrainComposition(trainId, travelDate),
  ]);

  if (!train || !compositionResult.ok) {
    return { ok: false, code: "not_found" };
  }

  const trainObjectId = train._id;
  if (!trainObjectId) {
    return { ok: false, code: "not_found" };
  }

  const composition = compositionResult.composition;
  const now = new Date();

  const legs = await seatLegs()
    .find(
      {
        trainId: trainObjectId,
        travelDate,
        $or: [{ state: "sold" }, { state: "held", expiresAt: { $gt: now } }],
      },
      {
        projection: {
          seatId: 1,
          coachId: 1,
          seatNumber: 1,
          displayLabel: 1,
          bookingId: 1,
        },
      },
    )
    .toArray();

  // One round trip for every booking represented by a leg on this run.
  const bookingIds = [
    ...new Set(legs.map((leg) => leg.bookingId.toHexString())),
  ].map((id) => new ObjectId(id));

  const bookingDocuments =
    bookingIds.length > 0
      ? await bookings()
          // Constrain the join to this run as well: a stale or repaired leg
          // must never surface another train's or date's passenger.
          .find({
            _id: { $in: bookingIds },
            trainId: trainObjectId,
            travelDate,
          })
          .toArray()
      : [];

  const bookingById = new Map(
    bookingDocuments.map((booking) => [
      (booking._id as ObjectId).toHexString(),
      booking,
    ]),
  );

  const coachesById = new Map(
    composition.coaches.map((coach) => [coach.id, coach]),
  );
  const occupantsByCoach = new Map<string, RosterOccupant[]>();

  for (const leg of legs) {
    const coach = coachesById.get(leg.coachId.toHexString());
    const booking = bookingById.get(leg.bookingId.toHexString());
    if (!coach || !booking) continue;

    const passenger = booking.passengers?.find((entry) =>
      entry.seat?.seatId?.equals(leg.seatId),
    );

    const list = occupantsByCoach.get(coach.id) ?? [];
    list.push({
      seatNumber: leg.seatNumber,
      displayLabel:
        leg.displayLabel || passenger?.seat.displayLabel || leg.seatNumber,
      passengerName: passenger?.fullName ?? null,
      bookingReference: booking.reference,
      bookingState: booking.state,
      paid: booking.paid === true,
    });
    occupantsByCoach.set(coach.id, list);
  }

  const coaches: RosterCoach[] = composition.coaches.map((coach) => ({
    id: coach.id,
    code: coach.code,
    classCode: coach.classCode,
    classLabel: coach.classLabel,
    sequence: coach.sequence,
    seatCount: coach.seatCount,
    counts: {
      sold: coach.counts.booked,
      held: coach.counts.held,
      available: coach.counts.available,
      blocked: coach.counts.blocked,
    },
    occupants: (occupantsByCoach.get(coach.id) ?? []).sort(
      (left, right) =>
        seatCollator.compare(left.seatNumber, right.seatNumber) ||
        seatCollator.compare(left.displayLabel, right.displayLabel),
    ),
  }));

  const counts: RosterCoachCounts & { seatCount: number } = {
    seatCount: 0,
    sold: 0,
    held: 0,
    available: 0,
    blocked: 0,
  };

  for (const coach of coaches) {
    counts.seatCount += coach.seatCount;
    counts.sold += coach.counts.sold;
    counts.held += coach.counts.held;
    counts.available += coach.counts.available;
    counts.blocked += coach.counts.blocked;
  }

  const classes: RosterClass[] = composition.classes.map((entry) => ({
    classCode: entry.classCode,
    label: entry.label,
    seatCount: entry.seatCount,
    sold: entry.booked,
    held: entry.held,
    available: entry.available,
    fareMinor: entry.fareMinor,
  }));

  const roster: TrainRoster = {
    train: {
      id: trainObjectId.toHexString(),
      number: train.number,
      name: train.name,
      operatorName: train.operatorName,
      origin: train.origin ?? null,
      destination: train.destination ?? null,
      departureTime: train.departureTime ?? null,
      arrivalTime: train.arrivalTime ?? null,
      fare: train.fare ?? null,
      classFares: (train.classFares ?? []).map((classFare) => ({
        classCode: classFare.classCode,
        fare: classFare.fare,
      })),
      capacity: train.capacity ?? null,
      status: train.status,
    },
    travelDate,
    generatedAt: composition.generatedAt,
    counts,
    classes,
    coaches,
  };

  return { ok: true, roster };
}
