import { trains } from "./train.model.ts";
import type { ITrain, TrainInput, TrainUpdate } from "./train.model.ts";

const trainsCollection = trains();

export type TrainMutationResult =
  | { ok: true; train: ITrain }
  | { ok: false; code: "duplicate" };

export type UpdateTrainResult =
  | { ok: true; train: ITrain }
  | { ok: false; code: "duplicate" | "not_found" };

/**
 * Lists trains for the Admin catalogue. Documents written before the server
 * owned timestamps may still hold string dates; they are normalised here.
 */
export async function listTrains(): Promise<ITrain[]> {
  const documents = await trainsCollection.find().sort({ number: 1 }).toArray();

  return documents.map((train) => ({
    ...train,
    createdAt: new Date(train.createdAt),
    updatedAt: new Date(train.updatedAt),
  }));
}

/**
 * Inserts a train. The unique index on `number` is the concurrency guarantee;
 * a duplicate insert is mapped to a conflict instead of a raw driver error.
 */
export async function createTrain(
  input: TrainInput,
): Promise<TrainMutationResult> {
  try {
    const result = await trainsCollection.insertOne({
      number: input.number,
      name: input.name,
      operatorName: input.operatorName,
      origin: input.origin,
      destination: input.destination,
      departureTime: input.departureTime,
      arrivalTime: input.arrivalTime,
      fare: input.fare,
      capacity: input.capacity,
      defaultComposition: [],
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    });

    const now = new Date();
    const train: ITrain = {
      _id: result.insertedId,
      number: input.number,
      name: input.name,
      operatorName: input.operatorName,
      origin: input.origin,
      destination: input.destination,
      departureTime: input.departureTime,
      arrivalTime: input.arrivalTime,
      fare: input.fare,
      capacity: input.capacity,
      defaultComposition: [],
      status: "active",
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    };

    return { ok: true, train };
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code === 11000) {
      return { ok: false, code: "duplicate" };
    }

    throw error;
  }
}

export async function updateTrain(
  currentNumber: string,
  updates: TrainUpdate,
): Promise<UpdateTrainResult> {
  const existing = await trainsCollection.findOne({ number: currentNumber });
  if (!existing) {
    return { ok: false, code: "not_found" };
  }

  // Only the fields that were sent are applied; a partial patch updates just
  // those keys. `number` may rename the train, but must stay unique.
  const changes: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) changes[key] = value;
  }

  // Nothing to change; return the current train without bumping `updatedAt`.
  if (Object.keys(changes).length === 0) {
    return { ok: true, train: existing };
  }

  // Renaming the number must not clash with another train; the unique index is
  // the concurrency guarantee, this check is just a clean conflict response.
  if (changes.number !== undefined && changes.number !== currentNumber) {
    const clash = await trainsCollection.findOne({ number: changes.number as string });
    if (clash) {
      return { ok: false, code: "duplicate" };
    }
  }

  changes.updatedAt = new Date();

  try {
    const result = await trainsCollection.findOneAndUpdate(
      { number: currentNumber },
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

export default { listTrains, createTrain, updateTrain };
