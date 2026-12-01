import { Router } from "express";
import { trainRouter } from "../modules/train/train.routes.ts";
import availabilityRouter from "../modules/availability/availability.routes.ts";
import { paymentsRouter } from "../modules/payments/payments.routes.ts";


export const router = Router()

router.use('/train',trainRouter)
router.use('/availability',availabilityRouter)
router.use('/payments',paymentsRouter)

