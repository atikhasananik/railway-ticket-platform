import type { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";

/**
 * The refund lifecycle from docs/database/08 §3.15.
 *
 * A refund starts as `Requested`, may pass through `Approved`/`Processing`,
 * and ends `Completed` or `Failed`. It is never deleted: a failed refund keeps
 * its reason so staff can see why the money did not go back.
 */
export const refundStates = [
  "Requested",
  "Approved",
  "Processing",
  "Completed",
  "Failed",
] as const;

export type RefundState = (typeof refundStates)[number];

/**
 * CP-06 is unset in the approved baseline. On 2026-12-10 the product owner
 * asked for an automatic full refund when staff cancel a booking, and that
 * rule is recorded as a provisional decision in the decision log. Replace this
 * version string when CP-06 is formally baselined.
 */
export const REFUND_POLICY_VERSION = "CP-06/provisional-v1";

/** Human-readable CP-06 rule the implementation currently applies. */
export const REFUND_POLICY =
  "Refund 100% of the unrefunded captured amount, with no deduction.";

/** Where the money goes. SSLCommerz reverses to the original instrument. */
export const REFUND_DESTINATION =
  "Returned to the original payment method through SSLCommerz.";

/** Who asked for the refund. The role is read from `users`, never stored here. */
export type RefundActor = {
  actorType: "user" | "system" | "guest";
  actorId: string;
};

/** The stored reason when a refund ends `Failed`. */
export type RefundFailure = {
  code: string;
  message: string;
  source: string;
};

export interface IRefund {
  _id?: ObjectId;
  paymentId: ObjectId;
  bookingId: ObjectId;
  /** Positive integer minor units; never above the unrefunded capture. */
  amountMinor: number;
  currency: string;
  state: RefundState;
  reasonCode: string;
  reasonText: string | null;
  requestedBy: RefundActor;
  /** Required only when FR-77 approval applies; staff cancellation does not. */
  approvedBy: RefundActor | null;
  /**
   * Omitted, never `null`, because it backs a sparse unique index
   * (08 §0.4). Absent until the gateway returns a refund reference.
   */
  gatewayRefundId?: string;
  manualReference: string | null;
  policyVersion: string;
  /** Unique per request; the idempotency guard for a repeated action. */
  requestKey: string;
  failure?: RefundFailure | null;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export const refunds = () => db.collection<IRefund>("refunds");

/** Creates the four indexes described in docs/database/08 §3.15. */
export async function ensureRefundIndexes(): Promise<void> {
  await Promise.all([
    refunds().createIndex(
      { requestKey: 1 },
      { unique: true, name: "ux_refunds_request" },
    ),
    refunds().createIndex(
      { gatewayRefundId: 1 },
      { unique: true, sparse: true, name: "ux_refunds_gateway" },
    ),
    refunds().createIndex(
      { paymentId: 1, createdAt: 1 },
      { name: "ix_refunds_payment" },
    ),
    refunds().createIndex(
      { state: 1, createdAt: 1 },
      { name: "ix_refunds_state" },
    ),
  ]);
}
