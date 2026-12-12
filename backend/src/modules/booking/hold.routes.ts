import { Router } from "express";

import {
  attachPassengers,
  createHold,
  getHold,
  releaseHold,
} from "./hold.controller.ts";
import { holdCreateRateLimit } from "../../middleware/rate-limit.ts";

export const holdsRouter = Router();

// Seat-hold creation is throttled: holds are free and expire quickly, so
// without a limit one source could reserve the whole inventory in a loop.
holdsRouter.post("/", holdCreateRateLimit, createHold);
holdsRouter.get("/:reference", getHold);
holdsRouter.patch("/:reference/passengers", attachPassengers);
holdsRouter.delete("/:reference", releaseHold);

export default holdsRouter;
