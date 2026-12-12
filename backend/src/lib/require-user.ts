import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import { auth } from "../modules/auth/auth.service.ts";
import { sendProblem } from "./problem.ts";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

/**
 * Returns the signed-in user, or sends the RFC 7807 error and returns null.
 * `detail` lets a caller describe its own action without changing the
 * default copy used by the hold endpoints.
 */
export async function requireUser(
  request: Request,
  response: Response,
  detail = "Sign in to select and hold seats.",
): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    sendProblem(response, 401, "authentication_failed", "Sign in required", {
      detail,
    });
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    role: session.user.role ?? "Passenger",
  };
}
