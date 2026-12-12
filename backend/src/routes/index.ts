import { Router } from "express";

import availabilityRouter from "../modules/availability/availability.routes.ts";
import { authRouter } from "../modules/auth/auth.routes.ts";
import { bookingsRouter } from "../modules/booking/bookings.routes.ts";
import { holdsRouter } from "../modules/booking/hold.routes.ts";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.ts";
import {
  paymentCallbacksRouter,
  paymentsRouter,
} from "../modules/payments/payments.routes.ts";
import { trainRouter } from "../modules/train/train.routes.ts";
import {
  adminUsersRouter,
  usersRouter,
} from "../modules/users/users.routes.ts";
import { chatsRouter } from "../modules/chats/chats.routes.ts";

export const router = Router();

router.use("/trains", trainRouter);
router.use("/holds", holdsRouter);
router.use("/bookings", bookingsRouter);
router.use("/availability", availabilityRouter);
router.use("/payments", paymentsRouter);
router.use(paymentCallbacksRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/admin/users", adminUsersRouter);
router.use("/dashboard", dashboardRouter);
router.use("/chats",chatsRouter)