import { Router } from "express";

import {
  attachPassengers,
  createHold,
  getHold,
  releaseHold,
} from "./hold.controller.ts";

export const holdsRouter = Router();

holdsRouter.post("/", createHold);
holdsRouter.get("/:reference", getHold);
holdsRouter.patch("/:reference/passengers", attachPassengers);
holdsRouter.delete("/:reference", releaseHold);

export default holdsRouter;
