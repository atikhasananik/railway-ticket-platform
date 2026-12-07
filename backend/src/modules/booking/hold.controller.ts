import type { NextFunction, Request, Response } from "express";

import { requireUser } from "../../lib/require-user.ts";
import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import {
  attachPassengersSchema,
  createHoldSchema,
} from "./booking.model.ts";
import holdService from "./hold.service.ts";

function param(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

function sendHoldFailure(
  response: Response,
  result: {
    code: string;
    detail?: string;
    seatLabels?: string[];
  },
): void {
  switch (result.code) {
    case "not_found":
      sendProblem(response, 404, "not_found", "Hold not found", {
        detail: result.detail,
      });
      return;
    case "forbidden":
      sendProblem(response, 403, "forbidden", "This hold belongs to another user");
      return;
    case "expired":
      sendProblem(response, 410, "hold_expired", "Seat hold expired", {
        detail: result.detail,
      });
      return;
    case "cancelled":
      sendProblem(response, 409, "state_not_permitted", "Hold cancelled", {
        detail: result.detail,
      });
      return;
    case "conflict":
      sendProblem(
        response,
        409,
        "resource_unavailable",
        "Seats no longer available",
        {
          detail: result.detail,
          errors: (result.seatLabels ?? []).map((label) => ({
            field: "seats",
            message: `${label} was just taken`,
          })),
        },
      );
      return;
    case "fare_unavailable":
      sendProblem(response, 422, "fare_unavailable", "Fare not configured", {
        detail: result.detail,
      });
      return;
    case "seat_not_found":
      sendProblem(response, 400, "validation_failed", "Check the seat selection", {
        detail: result.detail,
      });
      return;
    case "passenger_count_mismatch":
      sendProblem(response, 400, "validation_failed", "Check the passenger details", {
        detail: result.detail,
      });
      return;
    default:
      sendProblem(response, 409, "state_not_permitted", "Hold is not active", {
        detail: result.detail,
      });
  }
}

/** `POST /api/v1/holds` — claim seats for the signed-in passenger. */
export async function createHold(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const parsed = createHoldSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await holdService.createHold(user, parsed.data);

    if (!result.ok) {
      sendHoldFailure(response, result);
      return;
    }

    response.status(201).json({ data: result.hold });
  } catch (error) {
    next(error);
  }
}

/** `GET /api/v1/holds/:reference` — the current hold and its seats. */
export async function getHold(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const result = await holdService.getHold(
      user,
      param(request.params.reference),
    );

    if (!result.ok) {
      sendHoldFailure(response, result);
      return;
    }

    response.status(200).json({ data: result.hold });
  } catch (error) {
    next(error);
  }
}

/** `PATCH /api/v1/holds/:reference/passengers` — attach traveller details. */
export async function attachPassengers(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const parsed = attachPassengersSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await holdService.attachPassengers(
      user,
      param(request.params.reference),
      parsed.data,
    );

    if (!result.ok) {
      sendHoldFailure(response, result);
      return;
    }

    response.status(200).json({ data: result.hold });
  } catch (error) {
    next(error);
  }
}

/** `DELETE /api/v1/holds/:reference` — release the seats immediately. */
export async function releaseHold(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const result = await holdService.releaseHold(
      user,
      param(request.params.reference),
    );

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Hold not found");
        return;
      }
      if (result.code === "forbidden") {
        sendProblem(
          response,
          403,
          "forbidden",
          "This hold belongs to another user",
        );
        return;
      }
      sendProblem(response, 409, "state_not_permitted", "Hold is not active");
      return;
    }

    response.status(200).json({
      data: { reference: result.reference, state: result.state },
    });
  } catch (error) {
    next(error);
  }
}

export default {
  createHold,
  getHold,
  attachPassengers,
  releaseHold,
};
