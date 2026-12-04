import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import { auth } from "../auth/auth.service.ts";
import { assignRoleSchema } from "./users.model.ts";
import usersService from "./users.service.ts";

/**
 * `PATCH /api/v1/users/:userId/role`
 *
 * Admin-only. Enforces the three-role invariant server-side and never trusts
 * a role supplied anywhere other than this validated body.
 */
export async function assignRole(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      sendProblem(response, 401, "authentication_failed", "Sign in required");
      return;
    }

    if (session.user.role !== "Admin") {
      sendProblem(response, 403, "forbidden", "Admin access required");
      return;
    }

    const parsed = assignRoleSchema.safeParse(request.body);
    if (!parsed.success) {
      sendProblem(response, 400, "validation_failed", "Check the role", {
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          message: issue.message,
        })),
      });
      return;
    }

    const rawUserId = request.params.userId;
    const userId = Array.isArray(rawUserId) ? rawUserId[0] : rawUserId;
    const updated = await usersService.updateUserRole(userId, parsed.data.role);

    if (!updated) {
      sendProblem(response, 404, "not_found", "User not found");
      return;
    }

    response.status(200).json({
      user: { id: userId, role: parsed.data.role },
    });
  } catch (error) {
    next(error);
  }
}

export default {
  assignRole,
};
