import { ObjectId } from "mongodb";

import { seatLegs } from "../booking/booking.model.ts";
import { classFareMinor, minimumFareMinor } from "../train/fare.ts";
import { trains } from "../train/train.model.ts";
import type { IDefaultComposition, ITrain } from "../train/train.model.ts";
import {
  coaches,
  seats,
  travelClassLabel,
  type BerthType,
  type CoachConfigInput,
  type CreateCoachInput,
  type ICoach,
  type ICoachLayout,
  type ISeat,
  type SeatPosition,
  type TravelClassCode,
  type UpdateCoachInput,
} from "./coach.model.ts";

export type SeatAvailability = "available" | "held" | "booked" | "blocked";

export type CompositionSeat = {
  id: string;
  seatNumber: string;
  displayLabel: string;
  row: number;
  column: number;
  position: SeatPosition;
  berthType: BerthType;
  status: SeatAvailability;
};

export type CompositionCounts = {
  available: number;
  held: number;
  booked: number;
  blocked: number;
};

export type CompositionCoach = {
  id: string;
  code: string;
  classCode: string;
  classLabel: string;
  sequence: number;
  seatCount: number;
  layout: ICoach["layout"];
  seats: CompositionSeat[];
  counts: CompositionCounts;
};

export type CompositionClass = {
  classCode: string;
  label: string;
  seatCount: number;
  available: number;
  held: number;
  booked: number;
  fareMinor: number | null;
  currency: "BDT";
};

export type TrainComposition = {
  trainId: string;
  trainNumber: string;
  trainName: string;
  /** Calendar date the availability was computed for (`YYYY-MM-DD`). */
  travelDate: string;
  fareMinor: number | null;
  currency: "BDT";
  classes: CompositionClass[];
  coaches: CompositionCoach[];
  generatedAt: string;
};

export type CompositionResult =
  | { ok: true; composition: TrainComposition }
  | { ok: false; code: "not_found" };

export type CoachMutationResult =
  | { ok: true; coach: ICoach; seatCount: number }
  | { ok: false; code: "not_found" | "duplicate" | "invalid_layout" };

type CreateCoachServiceInput = Omit<CreateCoachInput, "layout"> & {
  layout: ICoachLayout;
};

function toObjectId(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

function emptyCounts(): CompositionCounts {
  return { available: 0, held: 0, booked: 0, blocked: 0 };
}

/** Column position inside a coach row. */
function seatPosition(
  column: number,
  columns: number,
  aisleAfter: number,
): SeatPosition {
  if (column === 1 || column === columns) return "window";
  if (column === aisleAfter || column === aisleAfter + 1) return "aisle";
  return "middle";
}

function berthType(classCode: string, row: number): BerthType {
  if (classCode !== "AC_BERTH") return "seat";

  return row % 2 === 1 ? "lower" : "upper";
}

/**
 * Builds the seat documents for one coach. Seat numbers are `1..seatCount`
 * unless the admin supplied an explicit list; the layout only decides how the
 * seats are arranged for display.
 */
export function buildSeatDocuments(
  trainId: ObjectId,
  coach: ICoach,
  seatNumbers?: string[],
): ISeat[] {
  const now = new Date();
  const { rows, columns, aisleAfter } = coach.layout;
  const numbers =
    seatNumbers ??
    Array.from({ length: coach.seatCount }, (_, index) => String(index + 1));

  if (numbers.length !== coach.seatCount) {
    throw new Error(
      `Coach ${coach.code} expects ${coach.seatCount} seats but ${numbers.length} seat numbers were supplied`,
    );
  }

  const documents: ISeat[] = [];

  for (let index = 0; index < numbers.length; index += 1) {
    const row = Math.floor(index / columns) + 1;
    const column = (index % columns) + 1;
    const seatNumber = numbers[index] as string;

    documents.push({
      _id: new ObjectId(),
      trainId,
      coachId: coach._id as ObjectId,
      seatNumber,
      displayLabel: `${coach.code}-${seatNumber}`,
      row: Math.min(row, rows),
      column: Math.min(column, columns),
      position: seatPosition(column, columns, aisleAfter),
      berthType: berthType(coach.classCode, row),
      status: "available",
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });
  }

  return documents;
}

/**
 * The seat map is a presentation grid; four seats across with an aisle after
 * the second column is the default used for admin-configured coaches.
 */
export function defaultCoachLayout(
  seatCount: number,
  sequence: number,
): ICoachLayout {
  const columns = 4;

  return {
    rows: Math.ceil(seatCount / columns),
    columns,
    aisleAfter: 2,
    orientation: sequence % 2 === 0 ? "backward" : "forward",
  };
}

export type BuiltComposition = {
  coaches: ICoach[];
  seats: ISeat[];
  composition: IDefaultComposition[];
};

/**
 * Turns the validated coach configuration from the Add Train form into the
 * documents written for a new train. Nothing is persisted here, so the caller
 * can insert all three collections in one transaction.
 */
export function buildCompositionDocuments(
  trainId: ObjectId,
  inputs: CoachConfigInput[],
  now = new Date(),
): BuiltComposition {
  const coachDocuments: ICoach[] = [];
  const seatDocuments: ISeat[] = [];
  const composition: IDefaultComposition[] = [];

  inputs.forEach((input, index) => {
    const sequence = index + 1;
    const layout = defaultCoachLayout(input.seatCount, sequence);
    const coach: ICoach = {
      _id: new ObjectId(),
      trainId,
      code: input.code,
      classCode: input.classCode,
      sequence,
      seatCount: input.seatCount,
      layout,
      status: "active",
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    };

    coachDocuments.push(coach);
    seatDocuments.push(
      ...buildSeatDocuments(trainId, coach, input.seatNumbers),
    );
    composition.push({
      coachCode: coach.code,
      classCode: coach.classCode,
      seatCount: coach.seatCount,
      layout,
    });
  });

  return { coaches: coachDocuments, seats: seatDocuments, composition };
}

/**
 * Creates a coach and its seat inventory. The unique `(trainId, code)` index
 * is the concurrency guarantee; a duplicate becomes a clean conflict.
 */
export async function createCoachForTrain(
  trainId: string,
  input: CreateCoachServiceInput,
): Promise<CoachMutationResult> {
  const _trainId = toObjectId(trainId);
  if (!_trainId) return { ok: false, code: "not_found" };

  const train = await trains().findOne({ _id: _trainId });
  if (!train) return { ok: false, code: "not_found" };

  if (input.seatCount > input.layout.rows * input.layout.columns) {
    return { ok: false, code: "invalid_layout" };
  }

  const code = input.code.toUpperCase();
  const sequence =
    input.sequence ??
    ((await coaches()
      .find({ trainId: _trainId })
      .sort({ sequence: -1 })
      .limit(1)
      .next())?.sequence ?? 0) + 1;

  const now = new Date();
  const coach: ICoach = {
    trainId: _trainId,
    code,
    classCode: input.classCode,
    sequence,
    seatCount: input.seatCount,
    layout: input.layout,
    status: "active",
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };

  let coachId: ObjectId;
  try {
    const result = await coaches().insertOne(coach);
    coachId = result.insertedId;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return { ok: false, code: "duplicate" };
    }
    throw error;
  }

  coach._id = coachId;

  try {
    await seats().insertMany(buildSeatDocuments(_trainId, coach), {
      ordered: true,
    });
  } catch (error) {
    // A partial seat insert must not leave a coach without a full inventory.
    await seats().deleteMany({ coachId });
    await coaches().deleteOne({ _id: coachId });

    if ((error as { code?: number }).code === 11000) {
      return { ok: false, code: "duplicate" };
    }
    throw error;
  }

  return { ok: true, coach, seatCount: coach.seatCount };
}

/** Admin update of class or status; composition changes are not destructive. */
export async function updateCoachForTrain(
  trainId: string,
  coachId: string,
  input: UpdateCoachInput,
): Promise<
  | { ok: true; coach: ICoach }
  | { ok: false; code: "not_found" | "conflict" }
> {
  const _trainId = toObjectId(trainId);
  const _coachId = toObjectId(coachId);
  if (!_trainId || !_coachId) return { ok: false, code: "not_found" };

  const coach = await coaches().findOne({
    _id: _coachId,
    trainId: _trainId,
  });
  if (!coach) return { ok: false, code: "not_found" };

  if (input.status === "removed") {
    const liveLegs = await seatLegs().findOne({
      coachId: _coachId,
      $or: [
        { state: "sold" },
        { state: "held", expiresAt: { $gt: new Date() } },
      ],
    });

    if (liveLegs) return { ok: false, code: "conflict" };
  }

  const changes: Record<string, unknown> = {};
  if (input.classCode !== undefined) changes.classCode = input.classCode;
  if (input.status !== undefined) changes.status = input.status;

  if (Object.keys(changes).length === 0) {
    return { ok: true, coach };
  }

  changes.updatedAt = new Date();

  const updated = await coaches().findOneAndUpdate(
    { _id: _coachId },
    { $set: changes },
    { returnDocument: "after" },
  );

  return updated
    ? { ok: true, coach: updated }
    : { ok: false, code: "not_found" };
}

/**
 * Composition plus live availability for one train on one travel date.
 * Occupancy is derived from seat legs scoped to that date: sold seats are
 * booked, unexpired held seats are held, and expired holds are treated as free
 * even before the sweeper removes them.
 */
export async function getTrainComposition(
  trainId: string,
  travelDate: string,
): Promise<CompositionResult> {
  const _trainId = toObjectId(trainId);
  if (!_trainId) return { ok: false, code: "not_found" };

  const train = await trains().findOne({ _id: _trainId });
  if (!train) return { ok: false, code: "not_found" };

  const now = new Date();
  const [coachDocuments, seatDocuments, legs] = await Promise.all([
    coaches()
      .find({ trainId: _trainId, status: "active" })
      .sort({ sequence: 1 })
      .toArray(),
    seats()
      .find({ trainId: _trainId, status: { $ne: "removed" } })
      .sort({ coachId: 1, row: 1, column: 1 })
      .toArray(),
    seatLegs()
      .find({
        trainId: _trainId,
        travelDate,
        $or: [
          { state: "sold" },
          { state: "held", expiresAt: { $gt: now } },
        ],
      })
      .project<{ seatId: ObjectId; state: "held" | "sold" }>({
        seatId: 1,
        state: 1,
      })
      .toArray(),
  ]);

  const legStateBySeat = new Map(
    legs.map((leg) => [leg.seatId.toHexString(), leg.state]),
  );

  const seatsByCoach = new Map<string, CompositionSeat[]>();
  for (const seat of seatDocuments) {
    const coachKey = seat.coachId.toHexString();
    const legState = legStateBySeat.get((seat._id as ObjectId).toHexString());
    const status: SeatAvailability =
      seat.status !== "available"
        ? "blocked"
        : legState === "sold"
          ? "booked"
          : legState === "held"
            ? "held"
            : "available";

    const list = seatsByCoach.get(coachKey) ?? [];
    list.push({
      id: (seat._id as ObjectId).toHexString(),
      seatNumber: seat.seatNumber,
      displayLabel: seat.displayLabel,
      row: seat.row,
      column: seat.column,
      position: seat.position,
      berthType: seat.berthType,
      status,
    });
    seatsByCoach.set(coachKey, list);
  }

  const compositionCoaches: CompositionCoach[] = coachDocuments.map(
    (coach) => {
      const coachSeats = seatsByCoach.get((coach._id as ObjectId).toHexString()) ?? [];
      const counts = emptyCounts();

      for (const seat of coachSeats) {
        counts[seat.status === "blocked" ? "blocked" : seat.status] += 1;
      }

      return {
        id: (coach._id as ObjectId).toHexString(),
        code: coach.code,
        classCode: coach.classCode,
        classLabel: travelClassLabel(coach.classCode),
        sequence: coach.sequence,
        seatCount: coach.seatCount,
        layout: coach.layout,
        seats: coachSeats,
        counts,
      };
    },
  );

  const fareMinor = minimumFareMinor(train);

  const classesByCode = new Map<string, CompositionClass>();
  for (const coach of compositionCoaches) {
    const entry = classesByCode.get(coach.classCode) ?? {
      classCode: coach.classCode,
      label: coach.classLabel,
      seatCount: 0,
      available: 0,
      held: 0,
      booked: 0,
      fareMinor: classFareMinor(train, coach.classCode),
      currency: "BDT" as const,
    };

    entry.seatCount += coach.seatCount;
    entry.available += coach.counts.available;
    entry.held += coach.counts.held;
    entry.booked += coach.counts.booked;
    classesByCode.set(coach.classCode, entry);
  }

  return {
    ok: true,
    composition: {
      trainId: _trainId.toHexString(),
      trainNumber: train.number,
      trainName: train.name,
      travelDate,
      fareMinor,
      currency: "BDT",
      classes: [...classesByCode.values()],
      coaches: compositionCoaches,
      generatedAt: now.toISOString(),
    },
  };
}

function planComposition(
  capacity: number,
): { classCode: TravelClassCode; seatCount: number }[] {
  const safeCapacity = Math.max(1, capacity);

  if (safeCapacity <= 60) {
    return [{ classCode: "SHOVON_CHAIR", seatCount: safeCapacity }];
  }

  if (safeCapacity <= 100) {
    const snigdha = Math.min(48, Math.max(24, Math.round(safeCapacity * 0.5)));
    return [
      { classCode: "SNIGDHA", seatCount: snigdha },
      { classCode: "SHOVON_CHAIR", seatCount: safeCapacity - snigdha },
    ];
  }

  if (safeCapacity <= 150) {
    const acSeat = Math.min(40, Math.max(24, Math.round(safeCapacity * 0.3)));
    const snigdha = Math.min(
      48,
      Math.max(24, Math.round(safeCapacity * 0.35)),
    );
    return [
      { classCode: "AC_SEAT", seatCount: acSeat },
      { classCode: "SNIGDHA", seatCount: snigdha },
      {
        classCode: "SHOVON_CHAIR",
        seatCount: safeCapacity - acSeat - snigdha,
      },
    ];
  }

  const acBerth = Math.min(40, Math.round(safeCapacity * 0.25));
  const acSeat = Math.min(40, Math.round(safeCapacity * 0.25));
  const snigdha = Math.min(48, Math.round(safeCapacity * 0.3));
  return [
    { classCode: "AC_BERTH", seatCount: acBerth },
    { classCode: "AC_SEAT", seatCount: acSeat },
    { classCode: "SNIGDHA", seatCount: snigdha },
    {
      classCode: "SHOVON_CHAIR",
      seatCount: safeCapacity - acBerth - acSeat - snigdha,
    },
  ];
}

const classPrefixes: Record<TravelClassCode, string> = {
  AC_BERTH: "A",
  AC_SEAT: "B",
  SNIGDHA: "C",
  SHOVON_CHAIR: "D",
};

/**
 * Development provisioning for a train created before composition existed.
 * It writes real coach and seat documents; it never fabricates availability.
 * Admin-created coaches take precedence, and a train with coaches is skipped.
 */
export async function seedCompositionForTrain(train: ITrain): Promise<number> {
  const trainId = train._id as ObjectId;
  const existing = await coaches().countDocuments({ trainId });
  if (existing > 0) return 0;

  const capacity = train.capacity ?? 0;
  const plan = planComposition(capacity);
  const composition: {
    coachCode: string;
    classCode: string;
    seatCount: number;
    layout: ICoachLayout;
  }[] = [];

  let sequence = 1;
  const classCounters: Record<string, number> = {};

  for (const entry of plan) {
    if (entry.seatCount < 1) continue;

    classCounters[entry.classCode] = (classCounters[entry.classCode] ?? 0) + 1;
    const columns = 4;
    const rows = Math.ceil(entry.seatCount / columns);
    const result = await createCoachForTrain(trainId.toHexString(), {
      code: `${classPrefixes[entry.classCode]}${classCounters[entry.classCode]}`,
      classCode: entry.classCode,
      seatCount: entry.seatCount,
      layout: {
        rows,
        columns,
        aisleAfter: 2,
        orientation: sequence % 2 === 0 ? "backward" : "forward",
      },
      sequence,
    });

    if (!result.ok) {
      throw new Error(`Could not seed coach ${sequence} for train ${train.number}`);
    }

    composition.push({
      coachCode: result.coach.code,
      classCode: result.coach.classCode,
      seatCount: result.coach.seatCount,
      layout: result.coach.layout,
    });
    sequence += 1;
  }

  if (composition.length > 0) {
    await trains().updateOne(
      { _id: trainId },
      { $set: { defaultComposition: composition, updatedAt: new Date() } },
    );
  }

  return composition.length;
}

/** Creates every index the coach/seat inventory relies on. */
export async function ensureCoachIndexes(): Promise<void> {
  await Promise.all([
    coaches().createIndex(
      { trainId: 1, code: 1 },
      { unique: true, name: "ux_coaches_train_code" },
    ),
    coaches().createIndex(
      { trainId: 1, classCode: 1, status: 1 },
      { name: "ix_coaches_train_class" },
    ),
    coaches().createIndex(
      { trainId: 1, sequence: 1 },
      { name: "ix_coaches_train_seq" },
    ),
    seats().createIndex(
      { coachId: 1, seatNumber: 1 },
      { unique: true, name: "ux_seats_coach_number" },
    ),
    seats().createIndex(
      { trainId: 1, coachId: 1, status: 1 },
      { name: "ix_seats_train_coach" },
    ),
  ]);
}

export default {
  getTrainComposition,
  createCoachForTrain,
  updateCoachForTrain,
  seedCompositionForTrain,
  ensureCoachIndexes,
};
