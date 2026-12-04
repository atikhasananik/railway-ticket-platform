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

/**
 * Statuses an Admin may set directly. `pendingVerification` is assigned by the
 * system at registration, so it is filterable but not an account action.
 */
export const assignableUserStatuses = [
  "active",
  "locked",
  "disabled",
] as const;

export type AssignableUserStatus = (typeof assignableUserStatuses)[number];

/** Every role or status change is audited, so a reason is mandatory (08 §3.19). */
const changeReason = z
  .string()
  .trim()
  .min(3, "Give a short reason for the change")
  .max(500, "Reason must be 500 characters or fewer");

/** Body accepted by `PATCH /api/v1/admin/users/:userId/role`. */
export const assignRoleSchema = z.strictObject({
  role: z.enum(userRoles),
  reason: changeReason,
});

/** Body accepted by `PATCH /api/v1/admin/users/:userId/status`. */
export const assignStatusSchema = z.strictObject({
  status: z.enum(assignableUserStatuses),
  reason: changeReason,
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
