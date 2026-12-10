import { Router } from "express";

import {
  cancelBookingHandler,
  previewCancellationHandler,
  searchBookings,
} from "./bookings.controller.ts";

/** Back-office booking search and cancellation (09 §11.2–11.3). Mounted at `/api/v1/bookings`. */
export const bookingsRouter = Router();

bookingsRouter.get("/", searchBookings);
bookingsRouter.get("/:reference/cancel-preview", previewCancellationHandler);
bookingsRouter.post("/:reference/cancel", cancelBookingHandler);
