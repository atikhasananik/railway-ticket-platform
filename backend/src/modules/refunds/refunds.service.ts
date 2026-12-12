import { ObjectId, type WithId } from "mongodb";

import { writeAuditEntry, type AuditEntryInput } from "../../lib/audit.ts";
import type { StaffUser } from "../../lib/require-staff.ts";
import { bookings, type IBooking } from "../booking/booking.model.ts";
import { refundPayment } from "../payments/payments.gateway.ts";
import {
  paymentsCollection,
  type IPayment,
} from "../payments/payments.model.ts";
import {
  refunds,
  REFUND_DESTINATION,
  REFUND_POLICY,
  REFUND_POLICY_VERSION,
  type IRefund,
  type RefundActor,
  type RefundState,
} from "./refunds.model.ts";

/**
 * What a cancellation did with the money. The controller decides whether to
 * show `amountMinor`: an Operator must never receive money data.
 */
export type CancellationRefundSummary = {
  state: RefundState | "Skipped";
  /** Integer minor units, or `null` when no reversal was needed. */
  amountMinor: number | null;
  currency: string;
  policy: string;
  policyVersion: string;
  destination: string;
  detail: string;
};

/** MongoDB duplicate-key error, used by the unique `requestKey` index. */
function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

/** Audit actor: a 24-hex user id becomes an ObjectId, as 08 §3.19 expects. */
function toAuditActor(actor: StaffUser) {
  return {
    type: "user" as const,
    id: ObjectId.isValid(actor.id) ? new ObjectId(actor.id) : actor.id,
    role: actor.role,
  };
}

/**
 * Audit is important but must not turn a completed or failed refund into a
 * 500 that reports a different outcome. A write failure is logged instead.
 */
async function auditOrLog(entry: AuditEntryInput): Promise<void> {
  try {
    await writeAuditEntry(entry);
  } catch (error) {
    console.error("[refunds] could not write the audit entry", error);
  }
}

export function findCapturedPayment(
  bookingId: ObjectId,
): Promise<WithId<IPayment> | null> {
  return paymentsCollection.findOne(
    {
      bookingId,
      paid: true,
      capturedAmountMinor: { $gt: 0 },
    },
    { sort: { capturedAt: -1 } },
  );
}

/**
 * Starts the automatic refund for one cancelled booking.
 *
 * The rule is provisional CP-06: refund the whole unrefunded captured amount,
 * with no deduction. A booking with no captured payment is not an error — it
 * is simply cancelled without a refund (for example, a seeded dev row).
 *
 * Order of work, so a crash never hides money:
 * 1. Store a `Requested` refund (the durable record).
 * 2. Ask SSLCommerz to reverse the payment.
 * 3. Mark the refund `Completed`/`Processing`/`Failed`.
 * 4. On completion, add to `payments.refundedMinor` and move the booking to
 *    `Refunded` (08 line 1213 requires completed refunds to equal the capture).
 */
export async function startCancellationRefund(input: {
  booking: WithId<IBooking>;
  actor: StaffUser;
  reason: string;
}): Promise<CancellationRefundSummary> {
  const payment = await findCapturedPayment(input.booking._id);

  const capturedMinor = payment?.capturedAmountMinor ?? 0;
  const refundedMinor = payment?.refundedMinor ?? 0;
  const refundableMinor = Math.max(0, capturedMinor - refundedMinor);

  if (!payment || refundableMinor <= 0) {
    return {
      state: "Skipped",
      amountMinor: null,
      currency: payment?.currency ?? input.booking.currency,
      policy: REFUND_POLICY,
      policyVersion: REFUND_POLICY_VERSION,
      destination: REFUND_DESTINATION,
      detail: payment
        ? "The captured amount has already been refunded."
        : "No captured payment to refund.",
    };
  }

  const now = new Date();
  const requestKey = `cancel:${input.booking._id.toHexString()}`;

  const refund: IRefund = {
    paymentId: payment._id,
    bookingId: input.booking._id,
    amountMinor: refundableMinor,
    currency: payment.currency,
    state: "Requested",
    reasonCode: "passenger_cancel",
    reasonText: input.reason,
    requestedBy: { actorType: "user", actorId: input.actor.id },
    approvedBy: null,
    manualReference: null,
    policyVersion: REFUND_POLICY_VERSION,
    requestKey,
    failure: null,
    createdAt: now,
    updatedAt: now,
  };

  let refundId: ObjectId;
  try {
    refundId = (await refunds().insertOne(refund)).insertedId;
  } catch (error) {
    // A duplicate request key means this booking already has a refund. Report
    // the existing row instead of creating a second reversal.
    if (!isDuplicateKeyError(error)) throw error;

    const existing = await refunds().findOne({ requestKey });
    if (!existing) throw error;

    return {
      state: existing.state,
      amountMinor: existing.amountMinor,
      currency: existing.currency,
      policy: REFUND_POLICY,
      policyVersion: existing.policyVersion,
      destination: REFUND_DESTINATION,
      detail:
        "A refund for this booking already exists; no second refund was created.",
    };
  }

  // A captured payment should always carry the gateway transaction id. If it
  // does not, the reversal cannot be sent, so record that instead of guessing.
  if (!payment.gatewayTxnId) {
    return failRefund(
      refundId,
      input,
      refundableMinor,
      payment.currency,
      "gateway_txn_missing",
      "The captured payment has no gateway transaction id, so it cannot be refunded automatically.",
    );
  }

  const result = await refundPayment({
    bankTranId: payment.gatewayTxnId,
    amountMinor: refundableMinor,
    remarks: input.reason,
    reference: `cancel-${input.booking.reference}`,
  });

  if (!result.ok) {
    return failRefund(
      refundId,
      input,
      refundableMinor,
      payment.currency,
      "gateway_refund_failed",
      result.detail,
    );
  }

  const updatedAt = new Date();
  const completed = result.state === "Completed";

  await refunds().updateOne(
    { _id: refundId },
    {
      $set: {
        state: result.state,
        gatewayRefundId: result.gatewayRefundId,
        updatedAt,
        ...(completed ? { completedAt: updatedAt } : {}),
      },
    },
  );

  if (completed) {
    // The refund ceiling guard from 08 §6.5: the counter may only grow while
    // it stays at or below the captured amount. A replay therefore cannot
    // double-count, and a payment without `refundedMinor` still matches.
    const ledger = await paymentsCollection.updateOne(
      {
        _id: payment._id,
        $expr: {
          $lte: [
            { $add: [{ $ifNull: ["$refundedMinor", 0] }, refundableMinor] },
            "$capturedAmountMinor",
          ],
        },
      },
      {
        $inc: { refundedMinor: refundableMinor },
        $set: { updatedAt },
      },
    );

    if (ledger.matchedCount === 0) {
      const fresh = await paymentsCollection.findOne({ _id: payment._id });
      const fullyRefunded =
        (fresh?.refundedMinor ?? 0) >= (fresh?.capturedAmountMinor ?? 0);

      if (!fullyRefunded) {
        console.error(
          "[refunds] refund completed at the gateway but the payment counter could not be incremented",
          {
            paymentId: payment._id.toHexString(),
            refundId: refundId.toHexString(),
          },
        );
      }
    }

    const cancellation = input.booking.cancellation;
    await bookings().updateOne(
      { _id: input.booking._id, state: "Cancelled" },
      {
        $set: {
          state: "Refunded",
          updatedAt,
          ...(cancellation
            ? {
                cancellation: {
                  ...cancellation,
                  refundedMinor: refundableMinor,
                },
              }
            : {}),
        },
      },
    );

    await auditOrLog({
      actor: toAuditActor(input.actor),
      action: "refund.completed",
      entityType: "refund",
      entityId: refundId,
      after: { state: "Completed" },
      reason: input.reason,
    });
  }

  return {
    state: result.state,
    amountMinor: refundableMinor,
    currency: payment.currency,
    policy: REFUND_POLICY,
    policyVersion: REFUND_POLICY_VERSION,
    destination: REFUND_DESTINATION,
    detail: completed
      ? "The refund completed and the booking is now Refunded."
      : "SSLCommerz accepted the refund and is still processing it.",
  };
}

/**
 * Records a refund that could not be completed. The booking deliberately
 * stays `Cancelled` — the passenger is not kept ticketed for a cancelled
 * journey — and the reason is kept so staff can see why and retry it by hand.
 * No automatic retry worker exists.
 */
async function failRefund(
  refundId: ObjectId,
  input: { booking: WithId<IBooking>; actor: StaffUser; reason: string },
  amountMinor: number,
  currency: string,
  code: string,
  detail: string,
): Promise<CancellationRefundSummary> {
  await refunds().updateOne(
    { _id: refundId },
    {
      $set: {
        state: "Failed",
        failure: {
          code,
          message: detail,
          source: code === "gateway_txn_missing" ? "payment" : "sslcommerz",
        },
        updatedAt: new Date(),
      },
    },
  );

  await auditOrLog({
    actor: toAuditActor(input.actor),
    action: "refund.failed",
    entityType: "refund",
    entityId: refundId,
    after: { state: "Failed" },
    reason: input.reason,
  });

  console.error("[refunds] refund failed", detail);

  return {
    state: "Failed",
    amountMinor,
    currency,
    policy: REFUND_POLICY,
    policyVersion: REFUND_POLICY_VERSION,
    destination: REFUND_DESTINATION,
    detail: `The booking is cancelled, but the refund failed: ${detail}`,
  };
}

/** Summary of an existing refund row, used when the request key is already taken. */
function refundSummaryFromRow(
  existing: WithId<IRefund>,
): CancellationRefundSummary {
  return {
    state: existing.state,
    amountMinor: existing.amountMinor,
    currency: existing.currency,
    policy: REFUND_POLICY,
    policyVersion: existing.policyVersion,
    destination: REFUND_DESTINATION,
    detail: "A refund for this request already exists; no second refund was created.",
  };
}

type CapturedPaymentRefundInput = {
  payment: WithId<IPayment>;
  /** The amount to reverse; must be <= capturedAmountMinor. */
  amountMinor: number;
  requestKey: string;
  actor: RefundActor;
  reason: string;
};

export type CapturedPaymentRefundResult = {
  summary: CancellationRefundSummary;
  refundId: ObjectId | null;
};

/** Marks a refund row Failed (used when the reversal cannot be sent). */
async function capturedRefundFailed(
  refundId: ObjectId,
  input: { payment: WithId<IPayment>; amountMinor: number; reason: string },
  code: string,
  detail: string,
): Promise<CancellationRefundSummary> {
  await refunds().updateOne(
    { _id: refundId },
    {
      $set: {
        state: "Failed",
        failure: {
          code,
          message: detail,
          source: code === "gateway_txn_missing" ? "payment" : "sslcommerz",
        },
        updatedAt: new Date(),
      },
    },
  );

  await auditOrLog({
    actor: { type: "system" },
    action: "refund.failed",
    entityType: "refund",
    entityId: refundId,
    after: { state: "Failed" },
    reason: input.reason,
  });

  console.error("[refunds] refund failed", detail);

  return {
    state: "Failed",
    amountMinor: input.amountMinor,
    currency: input.payment.currency,
    policy: REFUND_POLICY,
    policyVersion: REFUND_POLICY_VERSION,
    destination: REFUND_DESTINATION,
    detail: `The refund failed: ${detail}`,
  };
}

/**
 * Refunds an already-captured payment, up to its `capturedAmountMinor`
 * ceiling (08 §6.5). Used for duplicate captures (PY-05): the booking keeps
 * its one ticket, and the surplus captured with the duplicate is reversed.
 */
export async function refundCapturedPayment(
  input: CapturedPaymentRefundInput,
): Promise<CapturedPaymentRefundResult> {
  const amountMinor = input.amountMinor;
  const capturedAmountMinor = input.payment.capturedAmountMinor ?? 0;

  if (
    !Number.isInteger(amountMinor) ||
    amountMinor <= 0 ||
    amountMinor > capturedAmountMinor
  ) {
    return {
      summary: {
        state: "Skipped",
        amountMinor: null,
        currency: input.payment.currency,
        policy: REFUND_POLICY,
        policyVersion: REFUND_POLICY_VERSION,
        destination: REFUND_DESTINATION,
        detail: "Nothing to refund.",
      },
      refundId: null,
    };
  }

  const now = new Date();
  const refund: IRefund = {
    paymentId: input.payment._id,
    bookingId: input.payment.bookingId,
    amountMinor,
    currency: input.payment.currency,
    state: "Requested",
    reasonCode: "duplicate_capture",
    reasonText: input.reason,
    requestedBy: input.actor,
    approvedBy: null,
    manualReference: null,
    policyVersion: REFUND_POLICY_VERSION,
    requestKey: input.requestKey,
    failure: null,
    createdAt: now,
    updatedAt: now,
  };

  let refundId: ObjectId;
  try {
    refundId = (await refunds().insertOne(refund)).insertedId;
  } catch (error) {
    // A duplicate request key means this reversal was already started.
    if (!isDuplicateKeyError(error)) throw error;

    const existing = await refunds().findOne({ requestKey: input.requestKey });
    if (!existing) throw error;

    return {
      summary: refundSummaryFromRow(existing),
      refundId: existing._id ?? null,
    };
  }

  // A captured payment should always carry the gateway transaction id. If it
  // does not, the reversal cannot be sent, so record that instead of guessing.
  if (!input.payment.gatewayTxnId) {
    return {
      summary: await capturedRefundFailed(
        refundId,
        input,
        "gateway_txn_missing",
        "The captured payment has no gateway transaction id, so it cannot be refunded automatically.",
      ),
      refundId,
    };
  }

  const result = await refundPayment({
    bankTranId: input.payment.gatewayTxnId,
    amountMinor,
    remarks: input.reason,
    reference: `duplicate-${input.payment.tranId}`,
  });

  if (!result.ok) {
    return {
      summary: await capturedRefundFailed(
        refundId,
        input,
        "gateway_refund_failed",
        result.detail,
      ),
      refundId,
    };
  }

  const updatedAt = new Date();
  await refunds().updateOne(
    { _id: refundId },
    {
      $set: {
        state: result.state,
        gatewayRefundId: result.gatewayRefundId,
        updatedAt,
        ...(result.state === "Completed" ? { completedAt: updatedAt } : {}),
      },
    },
  );

  if (result.state === "Completed") {
    // The refund ceiling guard from 08 §6.5: the counter may only grow while
    // it stays at or below the captured amount.
    const ledger = await paymentsCollection.updateOne(
      {
        _id: input.payment._id,
        $expr: {
          $lte: [
            { $add: [{ $ifNull: ["$refundedMinor", 0] }, amountMinor] },
            "$capturedAmountMinor",
          ],
        },
      },
      {
        $inc: { refundedMinor: amountMinor },
        $set: { updatedAt },
      },
    );

    if (ledger.matchedCount === 0) {
      const fresh = await paymentsCollection.findOne({
        _id: input.payment._id,
      });
      const fullyRefunded =
        (fresh?.refundedMinor ?? 0) >= (fresh?.capturedAmountMinor ?? 0);

      if (!fullyRefunded) {
        console.error(
          "[refunds] duplicate-capture refund completed but the payment counter could not be incremented",
          {
            paymentId: input.payment._id.toHexString(),
            refundId: refundId.toHexString(),
          },
        );
      }
    }
  }

  return {
    summary: {
      state: result.state,
      amountMinor,
      currency: input.payment.currency,
      policy: REFUND_POLICY,
      policyVersion: REFUND_POLICY_VERSION,
      destination: REFUND_DESTINATION,
      detail:
        result.state === "Completed"
          ? "The duplicate capture was refunded."
          : "The duplicate capture refund is still processing.",
    },
    refundId,
  };
}
