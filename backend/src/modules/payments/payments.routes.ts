import { Router } from "express";

import paymentsController from "./payments.controller.ts";

export const paymentsRouter = Router();

paymentsRouter.post("/init", paymentsController.initPayment);
