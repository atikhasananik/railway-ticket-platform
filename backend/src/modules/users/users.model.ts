import { z } from "zod";
import { db } from "../../config/db.ts";

/** The only three role holders permitted by the product (FR-79). */
export const userRoles = ["Passenger", "Operator", "Admin"] as const;

export type UserRole = (typeof userRoles)[number];

/** Account states defined by the `users` model (08 §3.1). */
export const userStatuses = [
  "pendingVerification",
  "active",
  "locked",
  "disabled",
] as const;

export type UserStatus = (typeof userStatuses)[number];

/** Body accepted by `PATCH /api/v1/users/:userId/role`. */
export const assignRoleSchema = z.strictObject({
  role: z.enum(userRoles),
});

/**
 * Query accepted by `GET /api/v1/admin/users` (09 §14.6). `q` is the
 * name-or-email search required by screen P-39; `limit` is capped so one
 * request cannot scan the whole collection.
 */
export const listUsersQuerySchema = z.strictObject({
  q: z.string().trim().min(1).max(254).optional(),
  role: z.enum(userRoles).optional(),
  status: z.enum(userStatuses).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(512).optional(),
});

export const users = () => db.collection("users");
