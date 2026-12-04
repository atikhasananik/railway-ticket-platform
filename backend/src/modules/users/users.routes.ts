import { Router } from "express";

import { assignRole, listUsers } from "./users.controller.ts";

export const usersRouter = Router();

usersRouter.patch("/:userId/role", assignRole);

/**
 * Documented back-office users surface (09 §14.6). Mounted at
 * `/api/v1/admin/users`; the role update above remains on the users module
 * path already consumed by the current API.
 */
export const adminUsersRouter = Router();

adminUsersRouter.get("/", listUsers);
