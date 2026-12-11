import { z } from "zod";

import { isPastTravelDate, isTravelDate } from "../../lib/travel-date.ts";

/**
 * Query accepted by `GET /api/v1/trains/{id}/roster` (09 §5.7). A roster is
 * always scoped to one calendar run, because occupancy is stored per
 * `(trainId, travelDate)`.
 */
export const rosterQuerySchema = z.strictObject({
  travelDate: z
    .string()
    .trim()
    .refine(isTravelDate, "Use a valid travel date (YYYY-MM-DD)")
    .refine(
      (value) => !isPastTravelDate(value),
      "Travel date cannot be in the past",
    ),
});

/** One passenger occupying a seat on the dated run. */
export type RosterOccupant = {
  seatNumber: string;
  displayLabel: string;
  /** Null while a hold has not had passengers attached yet. */
  passengerName: string | null;
  bookingReference: string;
  bookingState: string;
  paid: boolean;
};

/** Sold, held, and free seats for one coach. */
export type RosterCoachCounts = {
  sold: number;
  held: number;
  available: number;
  blocked: number;
};

export type RosterCoach = {
  id: string;
  code: string;
  classCode: string;
  classLabel: string;
  sequence: number;
  seatCount: number;
  counts: RosterCoachCounts;
  occupants: RosterOccupant[];
};

export type RosterClass = {
  classCode: string;
  label: string;
  seatCount: number;
  sold: number;
  held: number;
  available: number;
  /** Integer minor units for this class; null when the train has no fare. */
  fareMinor: number | null;
};

export type RosterTrainFacts = {
  id: string;
  number: string;
  name: string;
  operatorName: string;
  origin: string | null;
  destination: string | null;
  departureTime: string | null;
  arrivalTime: string | null;
  /** Lowest advertised fare in whole BDT, as stored on the train. */
  fare: number | null;
  classFares: { classCode: string; fare: number }[];
  capacity: number | null;
  status: string;
};

export type TrainRoster = {
  train: RosterTrainFacts;
  travelDate: string;
  generatedAt: string;
  counts: RosterCoachCounts & { seatCount: number };
  classes: RosterClass[];
  coaches: RosterCoach[];
};

export type RosterResult =
  | { ok: true; roster: TrainRoster }
  | { ok: false; code: "not_found" };
