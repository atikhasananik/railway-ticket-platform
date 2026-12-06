import { z } from "zod";
import { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";

export const trainStatuses = ["active", "retired"] as const;
export type TrainStatus = (typeof trainStatuses)[number];

export const coachOrientations = ["forward", "backward"] as const;
export type CoachOrientation = (typeof coachOrientations)[number];

export interface ICoachLayout {
  rows: number;
  columns: number;
  aisleAfter: number;
  orientation: CoachOrientation;
}

export interface IDefaultComposition {
  coachCode: string;
  classCode: string;
  seatCount: number;
  layout: ICoachLayout;
}

export interface ITrain {
  _id?: ObjectId;
  number: string;
  name: string;
  operatorName: string;
  origin?: string;
  destination?: string;
  departureTime?: string;
  arrivalTime?: string;
  fare?: number;
  capacity?: number;
  defaultComposition?: IDefaultComposition[];
  status: TrainStatus;
  createdAt: Date;
  updatedAt: Date;
  schemaVersion: number;
}

/** Input for an Admin train insert; the server assigns status and timestamps. */
export type TrainInput = {
  number: string;
  name: string;
  operatorName: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  capacity: number;
};

/** Input for an Admin train update; every field is optional (partial patch). */
export type TrainUpdate = Partial<TrainInput> & { status?: TrainStatus };

/** Body accepted by `POST /api/v1/trains` (admin create, P-46). */
const trainFieldsSchema = z.strictObject({
  number: z
    .string()
    .trim()
    .min(1, "Train number is required")
    .max(6, "Train number must be 6 characters or fewer"),
  name: z
    .string()
    .trim()
    .min(2, "Train name is required")
    .max(120, "Train name must be 120 characters or fewer"),
  operatorName: z
    .string()
    .trim()
    .min(2, "Operator name is required")
    .max(120, "Operator name must be 120 characters or fewer"),
  origin: z
    .string()
    .trim()
    .min(2, "Origin is required")
    .max(120, "Origin must be 120 characters or fewer"),
  destination: z
    .string()
    .trim()
    .min(2, "Destination is required")
    .max(120, "Destination must be 120 characters or fewer"),
  departureTime: z
    .string()
    .trim()
    .min(1, "Departure time is required")
    .max(32, "Departure time must be 32 characters or fewer"),
  arrivalTime: z
    .string()
    .trim()
    .min(1, "Arrival time is required")
    .max(32, "Arrival time must be 32 characters or fewer"),
  fare: z.number().int().min(0, "Fare must not be negative"),
  capacity: z.number().int().min(1, "Capacity must be at least 1"),
});

export const createTrainSchema = trainFieldsSchema;

/** Body accepted by `PATCH /api/v1/trains/:number` (admin update; partial). */
export const updateTrainSchema = trainFieldsSchema
  .partial()
  .extend({ status: z.enum(trainStatuses).optional() });

export const trains = () => db.collection<ITrain>("trains");
