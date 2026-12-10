import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import { auth } from "../modules/auth/auth.service.ts";
import { sendProblem } from "./problem.ts";

/** The only two roles allowed on the back-office dashboard (FR-79). */
export const staffRoles = ["Admin", "Operator"] as const;

export type StaffRole = (typeof staffRoles)[number];

export type StaffUser = {
  id: string;
  role: StaffRole;
};

/**
 * Returns the signed-in Admin or Operator, or sends the RFC 7807 error and
 * returns null. The dashboard is a staff surface: a Passenger holds a valid
 * session but is still refused, so the check is authorization, not just
 * authentication.
 *
 * Controllers use it as: `if (!(await requireStaff(request, response))) return;`
 */
export async function requireStaff(
  request: Request,
  response: Response,
): Promise<StaffUser | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    sendProblem(response, 401, "authentication_failed", "Sign in required", {
      detail: "Sign in to open the operations dashboard.",
    });
    return null;
  }

  const role = session.user.role;
  if (role !== "Admin" && role !== "Operator") {
    sendProblem(
      response,
      403,
      "forbidden",
      "Admin or Operator access required",
      { detail: "The dashboard is limited to back-office staff." },
    );
    return null;
  }

  return { id: session.user.id, role };
}
