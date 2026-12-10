import type { NextFunction, Request, Response } from "express";

import { sendValidationProblem } from "../../lib/problem.ts";
import { requireStaff } from "../../lib/require-staff.ts";
import { dashboardOverviewQuerySchema } from "./dashboard.model.ts";
import dashboardService from "./dashboard.service.ts";

/**
 * `GET /api/v1/dashboard/overview` — P-24 real figures for Admin and Operator.
 *
 * The role comes from the verified session, never from the request, and the
 * service returns only the keys that role may see.
 */
export async function getOverview(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const staff = await requireStaff(request, response);
    if (!staff) return;

    const parsed = dashboardOverviewQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues, "query");
      return;
    }

    const overview = await dashboardService.getOverview(
      staff.role,
      parsed.data.range,
    );

    // Figures are per-session and change with every booking, so never cache.
    response.set("Cache-Control", "no-store");
    response.json({ data: overview });
  } catch (error) {
    next(error);
  }
}
