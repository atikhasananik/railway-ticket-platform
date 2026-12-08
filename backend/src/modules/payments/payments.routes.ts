import { Router } from "express";

import paymentsController from "./payments.controller.ts";

/** Public payment API: start a checkout and read its status. */
export const paymentsRouter = Router();

paymentsRouter.post("/init", paymentsController.initPayment);
paymentsRouter.get("/status/:bookingReference", paymentsController.getStatus);

/**
 * Gateway callbacks. These are mounted at `/api/v1` (not under `/payments`)
 * because SSLCommerz uses the exact URLs configured in the checkout request.
 */
export const paymentCallbacksRouter = Router();

paymentCallbacksRouter.post("/success", paymentsController.handleSuccess);
paymentCallbacksRouter.post("/fail", paymentsController.handleFail);
paymentCallbacksRouter.post("/cancel", paymentsController.handleCancel);
paymentCallbacksRouter.post("/ipn", paymentsController.handleIpn);
