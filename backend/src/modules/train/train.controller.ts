import type { NextFunction, Request, Response } from "express";

import { requireAdmin } from "../../lib/require-admin.ts";
import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { createTrainSchema } from "./train.model.ts";
import trainService from "./train.service.ts";

/** `GET /api/v1/trains` — Admin train list for the catalogue (P-46). */
export async function listTrains(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!(await requireAdmin(request, response))) return;

    const trains = await trainService.listTrains();

    response.status(200).json({ data: trains });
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
      sendProblem(
        response,
        409,
        "conflict",
        "Train number already exists",
        { detail: `A train with the number ${parsed.data.number} already exists.` },
      );
      return;
    }

    response.status(201).json({ data: result.train });
  } catch (error) {
    next(error);
  }
}

export default {
  listTrains,
  createTrain,
};
