import { Router } from "express";

import { searchBookings } from "./bookings.controller.ts";

/** Back-office booking search (09 §11.2). Mounted at `/api/v1/bookings`. */
export const bookingsRouter = Router();

bookingsRouter.get("/", searchBookings);
