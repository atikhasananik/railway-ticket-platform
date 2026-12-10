import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireStaff } from "../../lib/require-staff.ts";
import { requireUser } from "../../lib/require-user.ts";
import { listBookingsQuerySchema } from "./booking.model.ts";
import {
  decodeBookingCursor,
  listBookingsForStaff,
  listMyBookings,
  resolveBookingSearch,
} from "./bookings.service.ts";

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
