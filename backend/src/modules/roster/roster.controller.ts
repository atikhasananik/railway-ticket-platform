import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireStaff } from "../../lib/require-staff.ts";
import { rosterQuerySchema } from "./roster.model.ts";
import { getTrainRoster } from "./roster.service.ts";

/** Express types a route parameter as `string | string[]`. */
function param(value: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

/**
 * `GET /api/v1/trains/{id}/roster` — the dated passenger and seat roster for
 * the P-46 train detail view (09 §5.7).
 *
 * Admin and Operator may read it; the roster carries passenger names, so a
 * Passenger session is refused. Every money field beyond the public train fare
 * is omitted, which keeps the payload identical for both staff roles.
 */
export async function getRoster(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!(await requireStaff(request, response))) return;

    const parsed = rosterQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues, "query");
      return;
    }

    const result = await getTrainRoster(
      param(request.params.id),
      parsed.data.travelDate,
    );

    if (!result.ok) {
      sendProblem(response, 404, "not_found", "Train not found");
      return;
    }

    // Occupancy changes with every hold and payment, so the response must not
    // be cached by a browser or intermediary.
    response.set("Cache-Control", "no-store");
    response.status(200).json({ data: result.roster });
  } catch (error) {
    next(error);
  }
}
