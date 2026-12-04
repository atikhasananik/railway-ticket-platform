import { Router } from "express";

import { assignRole } from "./users.controller.ts";

export const usersRouter = Router();

usersRouter.patch("/:userId/role", assignRole);
