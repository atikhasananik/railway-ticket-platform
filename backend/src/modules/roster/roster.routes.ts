import { Router } from "express";

import { getRoster } from "./roster.controller.ts";

/** Mounted at `/api/v1/trains/:id/roster`; `:id` comes from the parent. */
export const rosterRouter = Router({ mergeParams: true });

rosterRouter.get("/", getRoster);

export default rosterRouter;
