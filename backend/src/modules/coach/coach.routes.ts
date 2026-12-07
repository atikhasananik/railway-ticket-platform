import { Router } from "express";

import {
  createCoach,
  getComposition,
  updateCoach,
} from "./coach.controller.ts";

/** Mounted at `/api/v1/trains/:id/coaches`; `:id` comes from the parent. */
export const coachRouter = Router({ mergeParams: true });

coachRouter.get("/", getComposition);
coachRouter.post("/", createCoach);
coachRouter.patch("/:coachId", updateCoach);

export default coachRouter;
