import { z } from "zod";
import { db } from "../../config/db.ts";

/** The only three role holders permitted by the product (FR-79). */
export const userRoles = ["Passenger", "Operator", "Admin"] as const;

export type UserRole = (typeof userRoles)[number];

/** Body accepted by `PATCH /api/v1/users/:userId/role`. */
export const assignRoleSchema = z.strictObject({
  role: z.enum(userRoles),
});

export const users = () => db.collection("users");