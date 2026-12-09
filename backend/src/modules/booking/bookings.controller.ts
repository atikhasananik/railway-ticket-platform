import type { NextFunction, Request, Response } from "express";

import { requireUser } from "../../lib/require-user.ts";
import { listMyBookings } from "./bookings.service.ts";

/**
 * `GET /api/v1/users/me/bookings` — the signed-in passenger's own bookings,
 * each with its payment attempts. Mounted on the users router to match the
 * approved endpoint in 09 §3.3.
 */
export async function listBookings(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(request, response);
    if (!user) return;

    const bookings = await listMyBookings(user.id);
    response.status(200).json({ data: { bookings } });
  } catch (error) {
    next(error);
  }
}
