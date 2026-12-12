import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireUser } from "../../lib/require-user.ts";
import {
  initPaymentSchema,
  paymentCallbackSchema,
  type PaymentCallbackInput,
} from "./payments.model.ts";
import paymentsService from "./payments.service.ts";
import paymentsVerifyService, {
  type PaymentProcessResult,
} from "./payments.verify.service.ts";

/** Shared error mapping so the init route stays short and predictable. */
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

/** Reads and validates the form/JSON body sent by SSLCommerz. */
function readCallback(
  request: Request,
  response: Response,
): PaymentCallbackInput | null {
  const parsed = paymentCallbackSchema.safeParse(request.body);
  if (!parsed.success) {
    sendValidationProblem(response, parsed.error.issues);
    return null;
  }
  return parsed.data;
}

/** Maps our internal outcome to a short query value for the frontend. */
function outcomeQuery(outcome: PaymentProcessResult["outcome"]): string {
  switch (outcome) {
    case "confirmed":
    case "already_confirmed":
    case "duplicate":
      return "success";
    case "declined":
      return "failed";
    case "late_success":
      return "late";
    case "mismatch":
      return "mismatch";
    case "pending":
      return "pending";
    default:
      return "unknown";
  }
}

/**
 * The browser return is a POST. A 303 redirect turns it into a normal GET so
 * the passenger lands on a page instead of seeing a JSON body.
 */
function redirectToResult(
  response: Response,
  result: PaymentProcessResult,
): void {
  const origin = (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const query = new URLSearchParams({ payment: outcomeQuery(result.outcome) });

  if (result.bookingReference) {
    query.set("booking", result.bookingReference);
  }

  response.redirect(
    303,
    `${origin}/payment/result?${query.toString()}`,
  );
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

/** `GET /api/v1/payments/status/:bookingReference` */
export async function getStatus(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const rawReference = request.params.bookingReference;
    const reference = Array.isArray(rawReference)
      ? (rawReference[0] ?? "")
      : rawReference;

    const result = await paymentsService.getPaymentStatus(user, reference);

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Booking not found");
        return;
      }
      sendProblem(
        response,
        403,
        "forbidden",
        "This booking belongs to another user",
      );
      return;
    }

    response.status(200).json({ data: result.status });
  } catch (error) {
    next(error);
  }
}

/**
 * `POST /api/v1/success`
 *
 * SSLCommerz sends the passenger here after a successful payment. We never
 * trust this POST by itself: the service calls the validation API first.
 */
export async function handleSuccess(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = readCallback(request, response);
    if (!body) return;

    const result = await paymentsVerifyService.processPaymentResult({
      tranId: body.tran_id,
      valId: body.val_id,
      gatewayStatus: body.status,
      source: "return",
    });

    redirectToResult(response, result);
  } catch (error) {
    next(error);
  }
}

/** `POST /api/v1/fail` — the passenger returned after a failed payment. */
export async function handleFail(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = readCallback(request, response);
    if (!body) return;

    const result = await paymentsVerifyService.processPaymentResult({
      tranId: body.tran_id,
      valId: body.val_id,
      gatewayStatus: "FAILED",
      source: "return",
    });

    redirectToResult(response, result);
  } catch (error) {
    next(error);
  }
}

/** `POST /api/v1/cancel` — the passenger cancelled on the gateway page. */
export async function handleCancel(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = readCallback(request, response);
    if (!body) return;

    const result = await paymentsVerifyService.processPaymentResult({
      tranId: body.tran_id,
      valId: body.val_id,
      gatewayStatus: "CANCELLED",
      source: "return",
    });

    redirectToResult(response, result);
  } catch (error) {
    next(error);
  }
}

/**
 * `POST /api/v1/ipn` — the SSLCommerz webhook.
 *
 * This endpoint returns JSON and never redirects. If validation is temporarily
 * unavailable we return 502 so SSLCommerz retries the notification.
 */
export async function handleIpn(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = readCallback(request, response);
    if (!body) return;

    const result = await paymentsVerifyService.processPaymentResult({
      tranId: body.tran_id,
      valId: body.val_id,
      gatewayStatus: body.status,
      source: "ipn",
    });

    if (result.retryLater) {
      response.status(502).json({
        status: "retry",
        detail: result.detail,
      });
      return;
    }

    response.status(200).json({
      status: result.outcome,
      bookingReference: result.bookingReference,
    });
  } catch (error) {
    next(error);
  }
}

export default {
  initPayment,
  getStatus,
  handleSuccess,
  handleFail,
  handleCancel,
  handleIpn,
};
