import type { NextFunction, Request, Response } from "express";

import { requireAdmin } from "../../lib/require-admin.ts";
import { requireStaff } from "../../lib/require-staff.ts";
import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import {
  createTrainSchema,
  searchTrainsQuerySchema,
  updateTrainSchema,
} from "./train.model.ts";
import trainService from "./train.service.ts";

/** Express types a route parameter as `string | string[]`. */
function param(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

/**
 * `GET /api/v1/trains` — train list for the Admin catalogue and the read-only
 * Operator trains list (P-46). Mutations below stay Admin-only.
 */
export async function listTrains(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!(await requireStaff(request, response))) return;

    const trains = await trainService.listTrains();

    response.status(200).json({ data: trains });
  } catch (error) {
    next(error);
  }
}

/**
 * `GET /api/v1/trains/search` — public train search. Filters (`from`, `to`,
 * `passengers`) are validated here and applied by the service in MongoDB.
 */
export async function listTrainsPublic(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = searchTrainsQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const trains = await trainService.searchTrains(parsed.data);

    response.status(200).json({ data: trains });
  } catch (error) {
    next(error);
  }
}

/**
 * `GET /api/v1/trains/:id` — public train details for the seat page (P-04).
 * Returns the catalogue facts only; it does not imply seat availability.
 */
export async function getTrainPublic(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const train = await trainService.getTrainById(param(request.params.id));

    if (!train) {
      sendProblem(response, 404, "not_found", "Train not found");
      return;
    }

    response.status(200).json({ data: train });
  } catch (error) {
    next(error);
  }
}

/** `POST /api/v1/trains` — Admin inserts a new train (P-46). */
export async function createTrain(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = createTrainSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await trainService.createTrain(parsed.data);

    if (!result.ok) {
      if (result.code === "invalid_fare") {
        sendProblem(
          response,
          400,
          "validation_failed",
          "Fare configuration is invalid",
          { detail: "Each travel class needs exactly one whole-BDT fare." },
        );
        return;
      }

      sendProblem(
        response,
        409,
        "conflict",
        "Train number already exists",
        { detail: `A train with the number ${parsed.data.number} already exists.` },
      );
      return;
    }

    response.status(201).json({
      data: result.train,
      meta: { coachCount: result.coachCount, seatCount: result.seatCount },
    });
  } catch (error) {
    next(error);
  }
}

/** `PATCH /api/v1/trains/:id` — Admin updates a train by `_id` (P-46 edit form). */
export async function updateTrain(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = updateTrainSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await trainService.updateTrain(
      param(request.params.id),
      parsed.data,
    );

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Train not found");
        return;
      }

      if (result.code === "invalid_fare") {
        sendProblem(
          response,
          400,
          "validation_failed",
          "Fare configuration is invalid",
          { detail: "Send one fare for every class the train offers." },
        );
        return;
      }

      sendProblem(response, 409, "conflict", "Train number already exists", {
        detail: "A train with that number already exists.",
      });
      return;
    }

    response.status(200).json({ data: result.train });
  } catch (error) {
    next(error);
  }
}

/** `DELETE /api/v1/trains/:id` — Admin removes a train by `_id` (P-46). */
export async function deleteTrain(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const result = await trainService.deleteTrain(param(request.params.id));

    if (!result.ok) {
      sendProblem(response, 404, "not_found", "Train not found");
      return;
    }

    response.status(204).end();
  } catch (error) {
    next(error);
  }
}

export default {
  listTrains,
  listTrainsPublic,
  getTrainPublic,
  createTrain,
  updateTrain,
  deleteTrain,
};
