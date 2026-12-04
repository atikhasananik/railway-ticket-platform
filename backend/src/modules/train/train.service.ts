import { trains } from "./train.model.ts";
import type { ITrain, TrainInput } from "./train.model.ts";

const trainsCollection = trains();

export type TrainMutationResult =
  | { ok: true; train: ITrain }
  | { ok: false; code: "duplicate" };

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

export default { listTrains, createTrain };
