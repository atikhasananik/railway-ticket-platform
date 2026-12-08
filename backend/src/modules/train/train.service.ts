import { ObjectId, type ClientSession, type Filter } from "mongodb";

import { client } from "../../config/db.ts";
import { buildCompositionDocuments } from "../coach/coach.service.ts";
import { coaches, seats } from "../coach/coach.model.ts";
import { trains } from "./train.model.ts";
import type {
  CreateTrainInput,
  ITrain,
  TrainSearchQuery,
  TrainUpdate,
} from "./train.model.ts";

const trainsCollection = trains();

export type TrainMutationResult =
  | {
      ok: true;
      train: ITrain;
      coachCount: number;
      seatCount: number;
    }
  | { ok: false; code: "duplicate" | "invalid_fare" };

export type UpdateTrainResult =
  | { ok: true; train: ITrain }
  | { ok: false; code: "duplicate" | "not_found" | "invalid_fare" };

export type DeleteTrainResult =
  | { ok: true }
  | { ok: false; code: "not_found" };

/**
 * Documents written before the server owned timestamps may still hold string
 * dates; they are normalised here so every read returns real `Date`s.
 */
function normaliseTrain(train: ITrain): ITrain {
  return {
    ...train,
    createdAt: new Date(train.createdAt),
    updatedAt: new Date(train.updatedAt),
  };
}

/** Lists trains for the Admin catalogue, ordered by train number. */
export async function listTrains(): Promise<ITrain[]> {
  const documents = await trainsCollection.find().sort({ number: 1 }).toArray();

  return documents.map(normaliseTrain);
}

/** Escapes user input so it is matched literally inside a Mongo `$regex`. */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Public search. Filtering happens in MongoDB so availability and matching are
 * server-authoritative: origin/destination are case-insensitive partial
 * matches, and `passengers` only admits trains with enough capacity.
 */
export async function searchTrains(
  filters: TrainSearchQuery = {},
): Promise<ITrain[]> {
  const query: Filter<ITrain> = {};

  const from = filters.from?.trim();
  const to = filters.to?.trim();

  if (from) {
    query.origin = { $regex: escapeRegex(from), $options: "i" };
  }

  if (to) {
    query.destination = { $regex: escapeRegex(to), $options: "i" };
  }

  // A single passenger fits every train; only narrow when more are travelling.
  if (filters.passengers && filters.passengers > 1) {
    query.capacity = { $gte: filters.passengers };
  }

  const documents = await trainsCollection
    .find(query)
    .sort({ number: 1 })
    .toArray();

  return documents.map(normaliseTrain);
}

/**
 * MongoDB only supports multi-document transactions on a replica set or
 * mongos. A local standalone server reports one of these codes/messages, and
 * the caller then uses the compensating-cleanup path instead.
 */
function transactionsUnsupported(error: unknown): boolean {
  const code = (error as { code?: number }).code;
  const message = error instanceof Error ? error.message : "";

  return (
    code === 20 ||
    code === 263 ||
    /transaction numbers are only allowed|transactions are not supported/i.test(
      message,
    )
  );
}

async function insertComposition(
  train: ITrain,
  coachDocuments: ReturnType<typeof buildCompositionDocuments>["coaches"],
  seatDocuments: ReturnType<typeof buildCompositionDocuments>["seats"],
  session?: ClientSession,
): Promise<void> {
  await trainsCollection.insertOne(train, { session });

  if (coachDocuments.length > 0) {
    await coaches().insertMany(coachDocuments, { session, ordered: true });
  }

  if (seatDocuments.length > 0) {
    await seats().insertMany(seatDocuments, { session, ordered: true });
  }
}

/** Best-effort cleanup used only when the server cannot run a transaction. */
async function rollbackComposition(trainId: ObjectId): Promise<void> {
  await Promise.allSettled([
    seats().deleteMany({ trainId }),
    coaches().deleteMany({ trainId }),
    trainsCollection.deleteOne({ _id: trainId }),
  ]);
}

/**
 * Writes the train, coaches, and seats atomically. On Atlas (a replica set)
 * `withTransaction` rolls everything back on failure. A standalone server
 * without transactions falls back to a compensating cleanup so a failed
 * multi-insert never leaves a train with partial inventory.
 */
async function writeComposition(
  train: ITrain,
  coachDocuments: ReturnType<typeof buildCompositionDocuments>["coaches"],
  seatDocuments: ReturnType<typeof buildCompositionDocuments>["seats"],
): Promise<void> {
  const trainId = train._id as ObjectId;
  const session = client.startSession();
  let usedTransaction = false;

  try {
    try {
      await session.withTransaction(async () => {
        await insertComposition(
          train,
          coachDocuments,
          seatDocuments,
          session,
        );
      });
      usedTransaction = true;
    } catch (error) {
      if (!transactionsUnsupported(error)) throw error;
    }
  } finally {
    await session.endSession();
  }

  if (usedTransaction) return;

  try {
    await insertComposition(train, coachDocuments, seatDocuments);
  } catch (error) {
    await rollbackComposition(trainId);
    throw error;
  }
}

/**
 * Inserts a train together with its coaches and seat inventory. The unique
 * index on `number` is the concurrency guarantee; a duplicate insert is mapped
 * to a conflict instead of a raw driver error.
 */
export async function createTrain(
  input: CreateTrainInput,
): Promise<TrainMutationResult> {
  // A clean early answer; the unique index still decides a concurrent insert.
  const existing = await trainsCollection.findOne({ number: input.number });
  if (existing) {
    return { ok: false, code: "duplicate" };
  }
  
  const now = new Date();
  const trainId = new ObjectId();
  const composition = buildCompositionDocuments(trainId, input.coaches, now);
  const seatCount = composition.coaches.reduce(
    (total, coach) => total + coach.seatCount,
    0,
  );

  // Every class has a fare; the advertised `fare` is the lowest of them.
  const fare =
    input.classFares && input.classFares.length > 0
      ? Math.min(...input.classFares.map((classFare) => classFare.fare))
      : input.fare;

  if (fare === undefined) {
    return { ok: false, code: "invalid_fare" };
  }

  const train: ITrain = {
    _id: trainId,
    number: input.number,
    name: input.name,
    operatorName: input.operatorName,
    origin: input.origin,
    destination: input.destination,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    fare,
    ...(input.classFares && input.classFares.length > 0
      ? { classFares: input.classFares }
      : {}),
    // Inventory is server-authoritative: the configured seats define capacity.
    capacity: seatCount,
    defaultComposition: composition.composition,
    status: "active",
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };

  try {
    await writeComposition(train, composition.coaches, composition.seats);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return { ok: false, code: "duplicate" };
    }

    throw error;
  }

  return {
    ok: true,
    train,
    coachCount: composition.coaches.length,
    seatCount,
  };
}

/** Returns a valid ObjectId, or null so callers can answer `not_found`. */
function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

/**
 * Public single-train read for the seat page (P-04). An unknown or malformed
 * id is `null` so the caller can answer `404 not_found`.
 */
export async function getTrainById(id: string): Promise<ITrain | null> {
  const _id = toObjectId(id);
  if (!_id) {
    return null;
  }

  const train = await trainsCollection.findOne({ _id });

  return train ? normaliseTrain(train) : null;
}

export async function updateTrain(
  id: string,
  updates: TrainUpdate,
): Promise<UpdateTrainResult> {
  const _id = toObjectId(id);
  if (!_id) {
    return { ok: false, code: "not_found" };
  }

  const existing = await trainsCollection.findOne({ _id });
  if (!existing) {
    return { ok: false, code: "not_found" };
  }

  // Only the fields that were sent are applied; a partial patch updates just
  // those keys. `number` may rename the train, but must stay unique.
  const changes: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) changes[key] = value;
  }

  // Class fares replace the whole set, so every class the train offers must be
  // covered. The advertised `fare` is always derived from the lowest class fare.
  if (updates.classFares !== undefined) {
    const compositionClasses = new Set(
      (existing.defaultComposition ?? [])
        .map((coach) => coach.classCode)
        .filter(Boolean),
    );
    const fareClasses = new Set<string>(
      updates.classFares.map((classFare) => classFare.classCode),
    );

    if (
      compositionClasses.size > 0 &&
      (fareClasses.size !== compositionClasses.size ||
        [...compositionClasses].some((code) => !fareClasses.has(code)))
    ) {
      return { ok: false, code: "invalid_fare" };
    }

    changes.fare = Math.min(
      ...updates.classFares.map((classFare) => classFare.fare),
    );
  } else if (
    updates.fare !== undefined &&
    existing.classFares !== undefined &&
    existing.classFares.length > 0
  ) {
    // A class-priced train cannot be repriced through the legacy single fare.
    return { ok: false, code: "invalid_fare" };
  }

  // Nothing to change; return the current train without bumping `updatedAt`.
  if (Object.keys(changes).length === 0) {
    return { ok: true, train: existing };
  }

  // Renaming the number must not clash with another train; the unique index is
  // the concurrency guarantee, this check is just a clean conflict response.
  if (changes.number !== undefined && changes.number !== existing.number) {
    const clash = await trainsCollection.findOne({
      number: changes.number as string,
      _id: { $ne: _id },
    });
    if (clash) {
      return { ok: false, code: "duplicate" };
    }
  }

  changes.updatedAt = new Date();

  try {
    const result = await trainsCollection.findOneAndUpdate(
      { _id },
      { $set: changes },
      { returnDocument: "after" },
    );

    if (!result) {
      return { ok: false, code: "not_found" };
    }

    return { ok: true, train: result };
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code === 11000) {
      return { ok: false, code: "duplicate" };
    }

    throw error;
  }
}

/** Removes a train by its Mongo `_id`. */
export async function deleteTrain(id: string): Promise<DeleteTrainResult> {
  const _id = toObjectId(id);
  if (!_id) {
    return { ok: false, code: "not_found" };
  }

  const result = await trainsCollection.deleteOne({ _id });

  if (result.deletedCount === 0) {
    return { ok: false, code: "not_found" };
  }

  return { ok: true };
}

export default {
  listTrains,
  searchTrains,
  getTrainById,
  createTrain,
  updateTrain,
  deleteTrain,
};
