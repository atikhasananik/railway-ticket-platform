import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireStaff } from "../../lib/require-staff.ts";
import { requireUser } from "../../lib/require-user.ts";
import {
  cancelBookingSchema,
  listBookingsQuerySchema,
} from "./booking.model.ts";
import {
  cancelBooking,
  decodeBookingCursor,
  listBookingsForStaff,
  listMyBookings,
  previewCancellation,
  resolveBookingSearch,
  type CancellationRefundSummary,
} from "./bookings.service.ts";

/** Express path parameters can be `string | string[]`; take the first. */
function param(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

/**
 * Strips the money field for an Operator. The rule is server-side: the
 * response must not even carry a zero, so the key is removed, not blanked.
 */
function publicRefund(
  refund: CancellationRefundSummary,
  includeMoney: boolean,
): Omit<CancellationRefundSummary, "amountMinor"> & {
  amountMinor?: number | null;
} {
  const { amountMinor, ...rest } = refund;
  return includeMoney ? { ...rest, amountMinor } : rest;
}

/**
 * `GET /api/v1/users/me/bookings` — the signed-in passenger's own bookings,
 * each with its payment attempts. Mounted on the users router to match the
 * approved endpoint in 09 §3.3.
 */
export async function listBookings(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const bookings = await listMyBookings(user.id);
    response.status(200).json({ data: { bookings } });
  } catch (error) {
    next(error);
  }
}

/**
 * `GET /api/v1/bookings` — back-office search for Admin and Operator (09 §11.2).
 *
 * The role comes from the verified session, never from the request. An
 * Operator response omits every money field and the purchaser's internal id.
 */
export async function searchBookings(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const staff = await requireStaff(request, response);
    if (!staff) return;

    const parsed = listBookingsQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues, "query");
      return;
    }

    const { q, state, from, to, limit, cursor: rawCursor } = parsed.data;

    const search = q ? resolveBookingSearch(q) : undefined;
    if (q && !search) {
      sendProblem(response, 400, "validation_failed", "Check the filters", {
        errors: [
          {
            field: "q",
            message:
              "Enter a booking reference like RM-ABC123 or the purchaser's email",
          },
        ],
      });
      return;
    }

    if (from && to && from > to) {
      sendProblem(response, 400, "validation_failed", "Check the filters", {
        errors: [
          { field: "to", message: "Use a to date on or after the from date" },
        ],
      });
      return;
    }

    const cursor = rawCursor ? decodeBookingCursor(rawCursor) : null;
    if (rawCursor && !cursor) {
      sendProblem(response, 400, "validation_failed", "Check the filters", {
        errors: [{ field: "cursor", message: "Cursor is not valid" }],
      });
      return;
    }

    const result = await listBookingsForStaff({
      search: search ?? undefined,
      state,
      from,
      to,
      limit,
      cursor: cursor ?? undefined,
      includeMoney: staff.role === "Admin",
    });

    // The list changes with every booking, so a cached page would show stale rows.
    response.set("Cache-Control", "no-store");
    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * `GET /api/v1/bookings/{reference}/cancel-preview` — what cancelling would do
 * (09 §11.3). FR-46/FR-47 require the rule and the computed refund to be shown
 * before staff confirm, so this is a read the dialog can call first.
 *
 * An ineligible booking is a normal answer (`eligible: false`), not an error,
 * so the CTA can explain why it is disabled. Only an unknown reference is 404.
 */
export async function previewCancellationHandler(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const staff = await requireStaff(request, response);
    if (!staff) return;

    const reference = param(request.params.reference).trim().toUpperCase();
    const result = await previewCancellation(reference, staff.role === "Admin");

    if (!result.ok) {
      sendProblem(response, 404, "not_found", "Booking not found", {
        detail: "No booking matches that reference.",
      });
      return;
    }

    response.set("Cache-Control", "no-store");
    response.status(200).json({
      data: {
        booking: result.booking,
        cancellation: result.cancellation,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * `POST /api/v1/bookings/{reference}/cancel` — cancel and refund (09 §11.3).
 *
 * Both Admin and Operator may cancel: the product owner asked for that on
 * 2026-12-10, overriding P-26/P-27's "refund approval only for Admin". The
 * decision is recorded in `docs/agile/decision-log.md`.
 *
 * The response is 200 when the booking was cancelled, even if the refund then
 * failed: the cancellation is a real domain result, and `outcome` plus the
 * refund `detail` report the money honestly instead of hiding it.
 */
export async function cancelBookingHandler(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const staff = await requireStaff(request, response);
    if (!staff) return;

    const parsed = cancelBookingSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues, "body");
      return;
    }

    const reference = param(request.params.reference).trim().toUpperCase();
    const includeMoney = staff.role === "Admin";

    const result = await cancelBooking({
      reference,
      reason: parsed.data.reason,
      actor: staff,
      includeMoney,
    });

    if (!result.ok) {
      if (result.code === "not_found") {
        sendProblem(response, 404, "not_found", "Booking not found", {
          detail: result.detail,
        });
        return;
      }

      sendProblem(
        response,
        422,
        "state_not_permitted",
        "Booking cannot be cancelled",
        { detail: result.detail },
      );
      return;
    }

    response.set("Cache-Control", "no-store");
    response.status(200).json({
      data: {
        booking: result.booking,
        outcome: result.outcome,
        refund: publicRefund(result.refund, includeMoney),
      },
    });
  } catch (error) {
    next(error);
  }
}
