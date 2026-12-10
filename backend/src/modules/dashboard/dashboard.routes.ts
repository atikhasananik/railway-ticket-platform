import { Router } from "express";

import { getOverview } from "./dashboard.controller.ts";

/** Back-office dashboard figures (P-24). Mounted at `/api/v1/dashboard`. */
export const dashboardRouter = Router();

dashboardRouter.get("/overview", getOverview);
