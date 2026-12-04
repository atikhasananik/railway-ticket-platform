import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import { auth } from "../auth/auth.service.ts";
import { assignRoleSchema, listUsersQuerySchema } from "./users.model.ts";
import usersService from "./users.service.ts";

/**
 * Resolves the session and enforces the Admin role. Writes the RFC 7807 error
 * itself so each controller branch stays flat and cannot forget the check.
 */
async function requireAdmin(
  request: Request,
  response: Response,
): Promise<boolean> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    sendProblem(response, 401, "authentication_failed", "Sign in required");
    return false;
  }

  if (session.user.role !== "Admin") {
    sendProblem(response, 403, "forbidden", "Admin access required");
    return false;
  }

  return true;
}

/**
 * `GET /api/v1/admin/users`
 *
 * Admin-only back-office user list (09 §14.6). Supports name/email search,
 * role and status filters, and cursor pagination. The response never contains
 * a password hash, a session, or a raw Mongo ObjectId.
 */
export async function listUsers(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!(await requireAdmin(request, response))) return;

    const parsed = listUsersQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendProblem(response, 400, "validation_failed", "Check the filters", {
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "query",
          message: issue.message,
        })),
      });
      return;
    }

    const cursor = parsed.data.cursor
      ? usersService.decodeUserCursor(parsed.data.cursor)
      : null;

    if (parsed.data.cursor && !cursor) {
      sendProblem(response, 400, "validation_failed", "Check the filters", {
        errors: [{ field: "cursor", message: "Cursor is not valid" }],
      });
      return;
    }

    const result = await usersService.listUsers({
      q: parsed.data.q,
      role: parsed.data.role,
      status: parsed.data.status,
      limit: parsed.data.limit,
      cursor: cursor ?? undefined,
    });

    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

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
    if (!(await requireAdmin(request, response))) return;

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
  listUsers,
};
