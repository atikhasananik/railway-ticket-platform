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
};

/** Body accepted by `POST /api/v1/trains` (admin create, P-46). */
export const createTrainSchema = z.strictObject({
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
});

export const trains = () => db.collection<ITrain>("trains");
