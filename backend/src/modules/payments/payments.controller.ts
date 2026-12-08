import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireUser } from "../../lib/require-user.ts";
import { initPaymentSchema } from "./payments.model.ts";
import paymentsService from "./payments.service.ts";

/** Shared error mapping so the route stays short and predictable. */
function sendPaymentFailure(
  response: Response,
  result: {
    code: string;
    detail?: string;
  },
): void {
  switch (result.code) {
    case "not_found":
      sendProblem(response, 404, "not_found", "Booking not found", {
        detail: result.detail,
      });
      return;
    case "forbidden":
      sendProblem(
        response,
        403,
        "forbidden",
        "This booking belongs to another user",
      );
      return;
    case "hold_expired":
      sendProblem(response, 410, "hold_expired", "Seat hold expired", {
        detail: result.detail,
      });
      return;
    case "state_not_permitted":
      sendProblem(
        response,
        409,
        "state_not_permitted",
        "Booking cannot be paid",
        { detail: result.detail },
      );
      return;
    case "contact_missing":
    case "passengers_missing":
      sendProblem(
        response,
        422,
        "resource_unavailable",
        "Booking details are incomplete",
        { detail: result.detail },
      );
      return;
    case "amount_invalid":
      sendProblem(
        response,
        422,
        "resource_unavailable",
        "Booking total is invalid",
        { detail: result.detail },
      );
      return;
    case "conflict":
      sendProblem(response, 409, "conflict", "Payment already starting", {
        detail: result.detail,
      });
      return;
    case "gateway_unavailable":
      sendProblem(
        response,
        502,
        "gateway_unavailable",
        "Payment gateway unavailable",
        { detail: result.detail },
      );
      return;
    default:
      sendProblem(response, 500, "internal_error", "Internal server error");
  }
}

/**
 * `POST /api/v1/payments/init`
 *
 * The browser sends `{ "bookingReference": "RM-ABC123" }`. We sign the user
 * in, validate that one field, and let the service load the booking and build
 * the gateway request. The amount never comes from the request body.
 */
export async function initPayment(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const parsed = initPaymentSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await paymentsService.initPayment(
      user,
      parsed.data.bookingReference,
    );

    if (!result.ok) {
      sendPaymentFailure(response, result);
      return;
    }

    response.status(201).json({ data: result.payment });
  } catch (error) {
    next(error);
  }
}

export default {
  initPayment,
};
