import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type TrainStatus = "active" | "retired";

export type CoachOrientation = "forward" | "backward";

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
  createdAt: string;
  updatedAt: string;
  schemaVersion: number;
}

export const trainCollaction = db.collection<ITrain>("trains");
