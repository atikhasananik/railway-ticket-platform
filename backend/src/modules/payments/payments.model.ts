
import { ObjectId } from "mongodb";
import { z } from "zod";

import { db } from "../../config/db.ts";

export type PaymentProvider = "sslcommerz";

export type PaymentState =
  | "Initiated"
  | "Redirected"
  | "Pending"
  | "Verified"
  | "Captured"
  | "Declined"
  | "TimedOut"
  | "Reconciled";

export interface IPaymentValidation {
  status: string;
  amountMinor: number;
  currency: string;
  gatewayTxnId?: string;
  checkedAt: Date;
  responseHash: string;
}

export interface IPaymentFailure {
  code: string;
  message: string;
  source: string;
}

export interface IPaymentLateSuccess {
  detectedAt: Date;
  rule: string;
  outcome: string;
  decidedBy: string;
}

export interface IPaymentDuplicateCapture {
  detectedAt: Date;
  gatewayTxnId: string;
  amountMinor: number;
  refundId?: ObjectId;
}

export interface IPayment {
  _id?: ObjectId;
  bookingId: ObjectId;
  attemptNo: number;
  provider: PaymentProvider;


  tranId: string;
  gatewayTxnId?: string;
  validationId?: string;

  amountMinor: number;
  currency: string;

  state: PaymentState;
  active: boolean;

  initiatedAt: Date;
  redirectedAt?: Date;
  verifiedAt?: Date;
  capturedAt?: Date;
  resolvedAt?: Date;

  validation?: IPaymentValidation | null;
  failure?: IPaymentFailure | null;
  lateSuccess?: IPaymentLateSuccess | null;
  duplicateCapture?: IPaymentDuplicateCapture | null;

  refundedMinor: number;
  capturedAmountMinor?: number;

  createdAt: Date;
  updatedAt: Date;
}


/**
 * Booking references look like `RM-ABC123`: the letters use Crockford base32,
 * so I, L, O and U never appear. The pattern keeps an obvious typo out before
 * we query MongoDB.
 */
export const bookingReferencePattern = /^RM-[0-9A-HJKMNP-TV-Z]{6}$/;

/**
 * Body accepted by `POST /api/v1/payments/init`.
 *
 * The browser sends the public booking reference, never the MongoDB `_id`.
 * The server then reads the booking itself, so the client cannot change the
 * amount or the booking state.
 */
export const initPaymentSchema = z.strictObject({
  bookingReference: z
    .string()
    .trim()
    .min(1, "Send the booking reference")
    .regex(bookingReferencePattern, "Use a booking reference like RM-ABC123"),
});

export const paymentsCollection = db.collection<IPayment>("payments");
