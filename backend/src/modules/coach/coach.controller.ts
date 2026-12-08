import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

import { requireAdmin } from "../../lib/require-admin.ts";
import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { isPastTravelDate, isTravelDate } from "../../lib/travel-date.ts";
import { createCoachSchema, updateCoachSchema } from "./coach.model.ts";
import coachService from "./coach.service.ts";

function param(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

/** `GET /trains/:id/coaches` requires one calendar travel date. */
const compositionQuerySchema = z.object({
  travelDate: z
    .string()
    .trim()
    .refine(isTravelDate, "Use a valid travel date (YYYY-MM-DD)")
    .refine(
      (value) => !isPastTravelDate(value),
      "Travel date cannot be in the past",
    ),
});

/**
 * `GET /api/v1/trains/:id/coaches` — class, coach, seat, and live availability
 * data for the P-04 seat map. Public because the seat map is public.
 */
export async function getComposition(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = compositionQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues, "query");
      return;
    }

    const result = await coachService.getTrainComposition(
      param(request.params.id),
      parsed.data.travelDate,
    );

    if (!result.ok) {
      sendProblem(response, 404, "not_found", "Train not found");
      return;
    }

    response.status(200).json({ data: result.composition });
  } catch (error) {
    next(error);
  }
}

/** `POST /api/v1/trains/:id/coaches` — Admin adds a coach and its seats. */
export async function createCoach(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = createCoachSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await coachService.createCoachForTrain(
      param(request.params.id),
      parsed.data,
    );

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Train not found");
        return;
      }

      if (result.code === "invalid_layout") {
        sendProblem(
          response,
          400,
          "validation_failed",
          "Seat count does not fit the layout",
        );
        return;
      }

      sendProblem(response, 409, "conflict", "Coach code already exists", {
        detail: `Coach ${parsed.data.code} already exists on this train.`,
      });
      return;
    }

    response.status(201).json({
      data: { coach: result.coach, seatCount: result.seatCount },
    });
  } catch (error) {
    next(error);
  }
}

/** `PATCH /api/v1/trains/:id/coaches/:coachId` — Admin class/status change. */
export async function updateCoach(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = updateCoachSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await coachService.updateCoachForTrain(
      param(request.params.id),
      param(request.params.coachId),
      parsed.data,
    );

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Coach not found");
        return;
      }

      sendProblem(
        response,
        409,
        "conflict",
        "Coach has active seat reservations",
        {
          detail:
            "Release held seats or wait for held or sold seats to clear before removing this coach.",
        },
      );
      return;
    }

    response.status(200).json({ data: result.coach });
  } catch (error) {
    next(error);
  }
}

export default {
  getComposition,
  createCoach,
  updateCoach,
};
