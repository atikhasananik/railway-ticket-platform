import { Router } from "express";
import { trainRouter } from "../modules/train/train.routes.ts";
import availabilityRouter from "../modules/availability/availability.route.ts";


export const router = Router()

router.use('/train',trainRouter)
router.use('/availability',availabilityRouter)

