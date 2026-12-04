import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import { auth } from "../modules/auth/auth.service.ts";
import { sendProblem } from "./problem.ts";

export type AdminUser = {
  id: string;
  role: string;
};

/**
 * Returns the signed-in Admin, or sends the RFC 7807 error and returns null.
 * Controllers use it as: `if (!(await requireAdmin(request, response))) return;`
 */
export async function requireAdmin(
  request: Request,
  response: Response,
): Promise<AdminUser | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    sendProblem(response, 401, "authentication_failed", "Sign in required");
    return null;
  }

  if (session.user.role !== "Admin") {
    sendProblem(response, 403, "forbidden", "Admin access required");
    return null;
  }

  return { id: session.user.id, role: session.user.role };
}
