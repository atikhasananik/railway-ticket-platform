
import { ObjectId } from "mongodb";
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


export const paymentsCollection = db.collection('payments')