import type { ObjectId } from "mongodb";
import { z } from "zod";

import { db } from "../../config/db.ts";

/** Travel classes supported by the coach configuration. */
export const travelClassCodes = [
  "AC_BERTH",
  "AC_SEAT",
  "SNIGDHA",
  "SHOVON_CHAIR",
] as const;

export type TravelClassCode = (typeof travelClassCodes)[number];

const travelClassLabels: Record<TravelClassCode, string> = {
  AC_BERTH: "AC Berth",
  AC_SEAT: "AC Seat",
  SNIGDHA: "Snigdha",
  SHOVON_CHAIR: "Shovon Chair",
};

/** Display label for a stored class code; unknown codes are title-cased. */
export function travelClassLabel(code: string): string {
  if (code in travelClassLabels) {
    return travelClassLabels[code as TravelClassCode];
  }

  return code
    .replace(/[_-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word.toLowerCase() === "ac"
        ? "AC"
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join(" ");
}

export const coachOrientations = ["forward", "backward"] as const;
export type CoachOrientation = (typeof coachOrientations)[number];

export const coachStatuses = ["active", "removed"] as const;
export type CoachStatus = (typeof coachStatuses)[number];

export const seatStatuses = ["available", "blocked", "removed"] as const;
export type SeatStatus = (typeof seatStatuses)[number];

export const seatPositions = ["window", "aisle", "middle"] as const;
export type SeatPosition = (typeof seatPositions)[number];

export const berthTypes = ["lower", "upper", "side", "seat"] as const;
export type BerthType = (typeof berthTypes)[number];

export interface ICoachLayout {
  rows: number;
  columns: number;
  aisleAfter: number;
  orientation: CoachOrientation;
}

export interface ICoach {
  _id?: ObjectId;
  trainId: ObjectId;
  code: string;
  classCode: string;
  sequence: number;
  seatCount: number;
  layout: ICoachLayout;
  status: CoachStatus;
  createdAt: Date;
  updatedAt: Date;
  schemaVersion: number;
}

export interface ISeat {
  _id?: ObjectId;
  trainId: ObjectId;
  coachId: ObjectId;
  seatNumber: string;
  displayLabel: string;
  row: number;
  column: number;
  position: SeatPosition;
  berthType: BerthType;
  status: SeatStatus;
  createdAt: Date;
  updatedAt: Date;
  schemaVersion: number;
}

export const coachLayoutSchema = z
  .strictObject({
    rows: z.number().int().min(1).max(40),
    columns: z.number().int().min(1).max(8),
    aisleAfter: z.number().int().min(0).max(7),
    orientation: z.enum(coachOrientations).default("forward"),
  })
  .refine((layout) => layout.aisleAfter < layout.columns, {
    message: "Aisle position must be inside the coach",
    path: ["aisleAfter"],
  });

/** Body accepted by `POST /api/v1/trains/:id/coaches` (Admin). */
export const createCoachSchema = z
  .strictObject({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z][0-9]{1,2}$/, "Coach code looks like A1 or B12"),
    classCode: z.enum(travelClassCodes),
    seatCount: z.number().int().min(1).max(120),
    layout: coachLayoutSchema,
    sequence: z.number().int().min(1).max(60).optional(),
  })
  .refine(
    (coach) => coach.seatCount <= coach.layout.rows * coach.layout.columns,
    {
      message: "Seat count does not fit the layout",
      path: ["seatCount"],
    },
  );

/** Body accepted by `PATCH /api/v1/trains/:id/coaches/:coachId` (Admin). */
export const updateCoachSchema = z.strictObject({
  classCode: z.enum(travelClassCodes).optional(),
  status: z.enum(coachStatuses).optional(),
});

export type CreateCoachInput = z.infer<typeof createCoachSchema>;
export type UpdateCoachInput = z.infer<typeof updateCoachSchema>;

export const coaches = () => db.collection<ICoach>("coaches");
export const seats = () => db.collection<ISeat>("seats");
