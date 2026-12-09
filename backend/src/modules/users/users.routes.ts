import { Router } from "express";

import { listBookings } from "../booking/bookings.controller.ts";
import { assignRole, assignStatus, listUsers } from "./users.controller.ts";

export const usersRouter = Router();

usersRouter.get("/me/bookings", listBookings);
usersRouter.patch("/:userId/role", assignRole);
usersRouter.patch("/:userId/status", assignStatus);

/**
 * Documented back-office users surface (09 §14.6). Mutations live beside the
 * list they act on; the legacy `/users` paths above remain for compatibility.
 */
export const adminUsersRouter = Router();

adminUsersRouter.get("/", listUsers);
adminUsersRouter.patch("/:userId/role", assignRole);
adminUsersRouter.patch("/:userId/status", assignStatus);
