import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";
import type { ZodIssue } from "zod";

import { sendProblem } from "../../lib/problem.ts";
import { auth } from "../auth/auth.service.ts";
import {
  assignRoleSchema,
  assignStatusSchema,
  listUsersQuerySchema,
} from "./users.model.ts";
import usersService from "./users.service.ts";

type AdminSession = {
  userId: string;
  role: string;
};

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function sendValidationProblem(
  response: Response,
  issues: ZodIssue[],
  fallbackField = "body",
): void {
  sendProblem(response, 400, "validation_failed", "Check the request", {
    errors: issues.map((issue) => ({
      field: issue.path.join(".") || fallbackField,
      message: issue.message,
    })),
  });
}

function sendMutationFailure(
  response: Response,
  code: "not_found" | "last_admin",
): void {
  if (code === "last_admin") {
    sendProblem(
      response,
      409,
      "conflict",
      "Cannot remove the last Admin",
      {
        detail:
          "Give another account the Admin role before changing this one.",
      },
    );
    return;
  }

  sendProblem(response, 404, "not_found", "User not found");
}

/**
 * Resolves the session and enforces the Admin role. Writes the RFC 7807 error
 * itself so each controller branch stays flat and cannot forget the check.
 */
async function requireAdmin(
  request: Request,
  response: Response,
): Promise<AdminSession | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    sendProblem(response, 401, "authentication_failed", "Sign in required");
    return null;
  }

  const role =
    typeof session.user.role === "string" ? session.user.role : "Passenger";

  if (role !== "Admin") {
    sendProblem(response, 403, "forbidden", "Admin access required");
    return null;
  }

  return { userId: session.user.id, role };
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
      sendValidationProblem(response, parsed.error.issues, "query");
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
 * `PATCH /api/v1/admin/users/:userId/role`
 *
 * Admin-only. Enforces the three-role invariant server-side and never trusts
 * a role supplied anywhere other than this validated body (FR-76, FR-79).
 */
export async function assignRole(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = assignRoleSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await usersService.updateUserRole(
      firstParam(request.params.userId),
      parsed.data.role,
      { id: admin.userId, role: admin.role },
      parsed.data.reason,
    );

    if (!result.ok) {
      sendMutationFailure(response, result.code);
      return;
    }

    response.status(200).json({ user: result.user });
  } catch (error) {
    next(error);
  }
}

/**
 * `PATCH /api/v1/admin/users/:userId/status`
 *
 * Admin-only. Locked and disabled accounts are signed out immediately. The
 * acting Admin, previous status, new status, and reason are audited.
 */
export async function assignStatus(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await requireAdmin(request, response);
    if (!admin) return;

    const parsed = assignStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    const result = await usersService.updateUserStatus(
      firstParam(request.params.userId),
      parsed.data.status,
      { id: admin.userId, role: admin.role },
      parsed.data.reason,
    );

    if (!result.ok) {
      sendMutationFailure(response, result.code);
      return;
    }

    response.status(200).json({ user: result.user });
  } catch (error) {
    next(error);
  }
}

export default {
  assignRole,
  assignStatus,
  listUsers,
};
