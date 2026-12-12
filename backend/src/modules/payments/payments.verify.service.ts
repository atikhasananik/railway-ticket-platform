import { createHash } from "node:crypto";

import type { ObjectId, WithId } from "mongodb";

import {
  bookings,
  seatLegs,
  type IBooking,
} from "../booking/booking.model.ts";
import {
  validateCheckout,
  type SslCommerzValidationResponse,
} from "./payments.gateway.ts";
import { refundCapturedPayment } from "../refunds/refunds.service.ts";
import {
  paymentsCollection,
  type IPayment,
  type IPaymentValidation,
} from "./payments.model.ts";

/**
 * What happened when we processed one gateway callback.
 *
 * `confirmed`       — validated and the booking is now Confirmed
 * `already_confirmed` — a duplicate callback; nothing changed
 * `duplicate`       — a second capture for a booking that already had one
 * `declined`        — gateway said failed/cancelled/expired
 * `pending`         — not resolved yet
 * `late_success`    — valid payment, but the hold was already gone
 * `mismatch`        — amount/currency/transaction did not match our record
 * `ignored`         — unknown transaction; acknowledge without changes
 */
export type PaymentOutcome =
  | "confirmed"
  | "already_confirmed"
  | "duplicate"
  | "declined"
  | "pending"
  | "late_success"
  | "mismatch"
  | "ignored";

export type PaymentProcessResult = {
  outcome: PaymentOutcome;
  bookingReference: string | null;
  detail: string;
  /** The IPN controller returns 5xx so SSLCommerz retries. */
  retryLater: boolean;
};

/** SSLCommerz says VALID on first validation and VALIDATED on re-checks. */
const SUCCESS_STATUSES = new Set(["VALID", "VALIDATED"]);

/** Failure states listed in the SSLCommerz documentation. */
const DECLINE_STATUSES = new Set([
  "FAILED",
  "CANCELLED",
  "CANCELED",
  "EXPIRED",
  "UNATTEMPTED",
  "INVALID_TRANSACTION",
]);

type CallbackInput = {
  tranId: string;
  valId?: string;
  gatewayStatus?: string;
  source: "return" | "ipn";
};

function normaliseStatus(value: string | undefined): string {
  return (value ?? "").trim().toUpperCase();
}

function isSuccessStatus(value: string): boolean {
  return SUCCESS_STATUSES.has(value);
}

function isDeclineStatus(value: string): boolean {
  return DECLINE_STATUSES.has(value);
}

/** "1250.00" -> 125000 poisha, or null when the gateway sent garbage. */
function parseMinorAmount(value: string | number | undefined): number | null {
  if (value === undefined || value === null || value === "") return null;

  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return null;

  return Math.round(amount * 100);
}

/** A short fingerprint of the gateway reply, stored as evidence. */
function hashJson(value: unknown): string {
  return `sha256:${createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex")}`;
}

/**
 * Main entry point for every gateway callback.
 *
 * The browser success return and the IPN webhook both call this same function,
 * so they cannot disagree. A browser return is never trusted by itself: when a
 * `val_id` is present we always ask SSLCommerz's validation API.
 */
export async function processPaymentResult(
  input: CallbackInput,
): Promise<PaymentProcessResult> {
  const payment = await paymentsCollection.findOne({ tranId: input.tranId });

  if (!payment) {
    return {
      outcome: "ignored",
      bookingReference: null,
      detail: "Unknown transaction id.",
      retryLater: false,
    };
  }

  const booking = await bookings().findOne({ _id: payment.bookingId });

  if (!booking) {
    return {
      outcome: "ignored",
      bookingReference: null,
      detail: "The payment has no booking.",
      retryLater: false,
    };
  }

  // A duplicate IPN or a second browser return for an already captured
  // payment must be harmless.
  if (payment.state === "Captured") {
    // Older documents may predate the paid flag, so repair them on a replay.
    await markPaid(payment._id, booking._id);

    return {
      outcome: "already_confirmed",
      bookingReference: booking.reference,
      detail: "Payment was already confirmed.",
      retryLater: false,
    };
  }

  // A duplicate notification for a decline that is already recorded must stay
  // declined; it must not turn back into pending.
  if (payment.state === "Declined") {
    return {
      outcome: "declined",
      bookingReference: booking.reference,
      detail:
        payment.failure?.message ??
        "The payment was declined by the gateway.",
      retryLater: false,
    };
  }

  const gatewayStatus = normaliseStatus(input.gatewayStatus);
  const valId = input.valId?.trim();

  // Only a server-validated result may change state (10 §11, FR-30). A fail or
  // cancel return arrives without a `val_id`, so it is not proof that the
  // payment failed: anyone who knows the `tran_id` could otherwise post
  // `status=FAILED` and release another passenger's seats. Without proof the
  // attempt stays pending and the hold expires on its own TTL; the passenger
  // keeps a live booking, so they can simply retry the payment.
  if (!valId) {
    await markPending(payment);

    return {
      outcome: "pending",
      bookingReference: booking.reference,
      detail: isDeclineStatus(gatewayStatus)
        ? "The gateway reported a failure without a validation id, so it cannot be verified. The hold expires on its own, and payment can be retried."
        : isSuccessStatus(gatewayStatus)
          ? "Success callback did not include a validation id."
          : "Waiting for server-side validation.",
      // A decline never carries a `val_id`, so a gateway retry cannot make it
      // verifiable; only an unproven success claim is worth retrying.
      retryLater: isSuccessStatus(gatewayStatus),
    };
  }

  let validation: SslCommerzValidationResponse;
  try {
    validation = await validateCheckout(valId);
  } catch (error) {
    console.error("[payments] SSLCommerz validation failed", error);
    await markPending(payment);
    return {
      outcome: "pending",
      bookingReference: booking.reference,
      detail: "Could not reach SSLCommerz validation. The gateway should retry.",
      retryLater: true,
    };
  }

  const status = normaliseStatus(validation.status);

  if (isSuccessStatus(status)) {
    return confirmPayment(payment, booking, validation, valId);
  }

  if (isDeclineStatus(status)) {
    return declinePayment(payment, booking, validation, valId);
  }

  await markPending(payment);
  return {
    outcome: "pending",
    bookingReference: booking.reference,
    detail: `SSLCommerz returned ${status || "an unknown status"}.`,
    retryLater: false,
  };
}

/** Verified success: check the evidence, then confirm the booking. */
async function confirmPayment(
  payment: WithId<IPayment>,
  booking: WithId<IBooking>,
  validation: SslCommerzValidationResponse,
  valId: string,
): Promise<PaymentProcessResult> {
  const now = new Date();
  const status = normaliseStatus(validation.status);

  const gatewayTranId = (validation.tran_id ?? "").trim();
  if (gatewayTranId && gatewayTranId !== payment.tranId) {
    return recordMismatch(
      payment,
      booking,
      "transaction_mismatch",
      "The gateway transaction id does not match our payment.",
    );
  }

  const amountMinor = parseMinorAmount(validation.amount);
  if (amountMinor === null || amountMinor !== payment.amountMinor) {
    return recordMismatch(
      payment,
      booking,
      "amount_mismatch",
      "The gateway amount does not match the booking total.",
    );
  }

  const currency = (validation.currency ?? "").trim().toUpperCase();
  if (currency && currency !== payment.currency.toUpperCase()) {
    return recordMismatch(
      payment,
      booking,
      "currency_mismatch",
      "The gateway currency does not match the booking currency.",
    );
  }

  // The approved rule says a high-risk payment is held for review, not
  // confirmed automatically. We do not have the review screen yet, so fail
  // closed and leave it pending.
  if (validation.risk_level === "1") {
    await markPending(payment);
    return {
      outcome: "pending",
      bookingReference: booking.reference,
      detail: "Payment is held for risk review.",
      retryLater: false,
    };
  }

  const evidence: IPaymentValidation = {
    status,
    amountMinor,
    currency: payment.currency,
    gatewayTxnId: validation.bank_tran_id,
    checkedAt: now,
    responseHash: hashJson(validation),
  };

  // PY-05: the booking already has its one ticket, so this capture never
  // produces a second one.
  if (booking.state === "Confirmed") {
    return recordDuplicateCapture(payment, booking, validation, valId);
  }

  // Save the proof first. If confirmation fails, a retried IPN can continue
  // from this `Verified` state without asking the passenger to pay again.
  await paymentsCollection.updateOne(
    { _id: payment._id },
    {
      $set: {
        state: "Verified",
        validationId: valId,
        gatewayTxnId: validation.bank_tran_id,
        verifiedAt: now,
        validation: evidence,
        failure: null,
        updatedAt: now,
      },
    },
  );

  const confirmation = await confirmBooking(booking);

  if (confirmation === "late_success") {
    await paymentsCollection.updateOne(
      { _id: payment._id },
      {
        $set: {
          state: "Verified",
          active: false,
          resolvedAt: now,
          lateSuccess: {
            detectedAt: now,
            rule: "PY-06",
            outcome: "not_confirmed",
            decidedBy: "system",
          },
          updatedAt: now,
        },
      },
    );

    return {
      outcome: "late_success",
      bookingReference: booking.reference,
      detail: "Payment was valid, but the seat hold was no longer active.",
      retryLater: false,
    };
  }

  if (confirmation === "seat_state_invalid") {
    await paymentsCollection.updateOne(
      { _id: payment._id },
      {
        $set: {
          state: "Verified",
          failure: {
            code: "seat_state_invalid",
            message: "The booking seats no longer match the held seats.",
            source: "booking",
          },
          updatedAt: now,
        },
      },
    );

    return {
      outcome: "pending",
      bookingReference: booking.reference,
      detail: "Payment was valid, but the seats need manual review.",
      retryLater: false,
    };
  }

  await paymentsCollection.updateOne(
    { _id: payment._id },
    {
      $set: {
        state: "Captured",
        active: false,
        paid: true,
        paidAt: now,
        capturedAt: now,
        capturedAmountMinor: payment.amountMinor,
        resolvedAt: now,
        updatedAt: now,
      },
    },
  );

  if (confirmation === "already_confirmed") {
    return recordDuplicateCapture(payment, booking, validation, valId);
  }

  return {
    outcome: "confirmed",
    bookingReference: booking.reference,
    detail: "Payment verified and booking confirmed.",
    retryLater: false,
  };
}

/**
 * PY-05: a second server-validated capture for a booking that already has
 * its one ticket.
 *
 * The attempt is recorded as Captured (the gateway did capture the
 * transaction), `duplicateCapture` records the surplus, and the surplus is
 * refunded through the normal refund path.
 */
async function recordDuplicateCapture(
  payment: WithId<IPayment>,
  booking: WithId<IBooking>,
  validation: SslCommerzValidationResponse,
  valId: string,
): Promise<PaymentProcessResult> {
  const now = new Date();
  const amountMinor = payment.amountMinor;
  const gatewayTxnId = (validation.bank_tran_id ?? valId).trim();

  // The attempt was server-verified as a capture: it is Captured, but the
  // booking keeps only the first ticket.
  await paymentsCollection.updateOne(
    { _id: payment._id, state: { $ne: "Captured" } },
    {
      $set: {
        state: "Captured",
        active: false,
        resolvedAt: now,
        paid: true,
        paidAt: now,
        capturedAt: now,
        verifiedAt: now,
        capturedAmountMinor: amountMinor,
        validationId: valId,
        gatewayTxnId: validation.bank_tran_id,
        validation: {
          status: normaliseStatus(validation.status),
          amountMinor,
          currency: payment.currency,
          gatewayTxnId: validation.bank_tran_id,
          checkedAt: now,
          responseHash: hashJson(validation),
        },
        updatedAt: now,
      },
    },
  );

  // Refund the surplus through the normal refund path.
  let refundId: ObjectId | null = null;
  const paymentDoc = await paymentsCollection.findOne({ _id: payment._id });
  if (paymentDoc) {
    const result = await refundCapturedPayment({
      payment: paymentDoc,
      amountMinor,
      requestKey: `duplicate:${payment.tranId}`,
      actor: { actorType: "system", actorId: "system" },
      reason: `Duplicate capture of ${amountMinor} minor units for booking ${booking.reference}`,
    });
    if (result.refundId) refundId = result.refundId;
  }

  // Record the duplicate once, with the refund id once known.
  const duplicateCapture: NonNullable<IPayment["duplicateCapture"]> = {
    detectedAt: now,
    gatewayTxnId,
    amountMinor,
    ...(refundId ? { refundId } : {}),
  };

  await paymentsCollection.updateOne(
    { _id: payment._id, duplicateCapture: { $exists: false } },
    { $set: { duplicateCapture } },
  );

  return {
    outcome: "duplicate",
    bookingReference: booking.reference,
    detail:
      "A second capture was recorded for a booking that already had one ticket; the surplus was refunded.",
    retryLater: false,
  };
}

/**
 * Sets the paid flags on both documents. The filter makes a replay harmless:
 * the first successful write wins and the timestamp is never rewritten.
 */
async function markPaid(
  paymentId: ObjectId,
  bookingId: ObjectId,
): Promise<void> {
  const now = new Date();

  await Promise.all([
    paymentsCollection.updateOne(
      { _id: paymentId, paid: { $ne: true } },
      { $set: { paid: true, paidAt: now } },
    ),
    bookings().updateOne(
      { _id: bookingId, paid: { $ne: true } },
      { $set: { paid: true, paidAt: now } },
    ),
  ]);
}

/**
 * Moves the booking to Confirmed and changes its held seat legs to sold.
 *
 * The seat legs are changed first. If the booking update then fails, a retried
 * IPN can finish the job; the sold legs still belong to this booking.
 */
async function confirmBooking(
  booking: WithId<IBooking>,
): Promise<
  "confirmed" | "already_confirmed" | "late_success" | "seat_state_invalid"
> {
  if (booking.state === "Confirmed") return "already_confirmed";

  if (booking.state !== "Held" && booking.state !== "PaymentPending") {
    return "late_success";
  }

  const now = new Date();
  if (!booking.holdExpiresAt || booking.holdExpiresAt <= now) {
    return "late_success";
  }

  const legs = await seatLegs().find({ bookingId: booking._id }).toArray();
  if (legs.length !== booking.seats.length) {
    return "seat_state_invalid";
  }

  await seatLegs().updateMany(
    { bookingId: booking._id, state: "held" },
    {
      $set: {
        state: "sold",
        soldAt: now,
        expiresAt: null,
        updatedAt: now,
      },
    },
  );

  const updated = await bookings().findOneAndUpdate(
    { _id: booking._id, state: { $in: ["Held", "PaymentPending"] } },
    {
      $set: {
        state: "Confirmed",
        paid: true,
        paidAt: now,
        holdExpiresAt: null,
        updatedAt: now,
      },
    },
    { returnDocument: "after" },
  );

  if (updated) return "confirmed";

  const latest = await bookings().findOne({ _id: booking._id });
  return latest?.state === "Confirmed" ? "already_confirmed" : "late_success";
}

/**
 * Invalid/declined payment confirmed by the gateway: close the attempt and
 * release the seats.
 *
 * `validation` and `valId` are required parameters on purpose: an unvalidated
 * decline must not be able to reach the seat release below.
 */
async function declinePayment(
  payment: WithId<IPayment>,
  booking: WithId<IBooking>,
  validation: SslCommerzValidationResponse,
  valId: string,
): Promise<PaymentProcessResult> {
  if (payment.state === "Captured") {
    return {
      outcome: "already_confirmed",
      bookingReference: booking.reference,
      detail: "Payment was already captured.",
      retryLater: false,
    };
  }

  const status = normaliseStatus(validation.status) || "FAILED";
  const now = new Date();
  const code = status.toLowerCase() || "failed";

  await paymentsCollection.updateOne(
    { _id: payment._id, state: { $ne: "Captured" } },
    {
      $set: {
        state: "Declined",
        active: false,
        resolvedAt: now,
        failure: {
          code,
          message: `SSLCommerz returned ${status}.`,
          source: "sslcommerz",
        },
        validationId: valId,
        gatewayTxnId: validation.bank_tran_id,
        validation: {
          status,
          amountMinor: parseMinorAmount(validation.amount) ?? 0,
          currency: validation.currency ?? payment.currency,
          gatewayTxnId: validation.bank_tran_id,
          checkedAt: now,
          responseHash: hashJson(validation),
        } satisfies IPaymentValidation,
        updatedAt: now,
      },
    },
  );

  // Only release seats while the booking is still in a cancellable state.
  if (booking.state === "Held" || booking.state === "PaymentPending") {
    const updated = await bookings().findOneAndUpdate(
      { _id: booking._id, state: { $in: ["Held", "PaymentPending"] } },
      {
        $set: {
          state: "Failed",
          holdExpiresAt: null,
          updatedAt: now,
        },
      },
      { returnDocument: "after" },
    );

    if (updated) {
      await seatLegs().deleteMany({ bookingId: booking._id, state: "held" });
    }
  }

  return {
    outcome: "declined",
    bookingReference: booking.reference,
    detail: `Payment ${code}.`,
    retryLater: false,
  };
}

/** Amount/currency/transaction mismatch: never confirm, flag for review. */
async function recordMismatch(
  payment: WithId<IPayment>,
  booking: WithId<IBooking>,
  code: string,
  detail: string,
): Promise<PaymentProcessResult> {
  const now = new Date();

  await paymentsCollection.updateOne(
    {
      _id: payment._id,
      state: { $in: ["Initiated", "Redirected", "Pending"] },
    },
    {
      $set: {
        state: "Pending",
        failure: { code, message: detail, source: "sslcommerz" },
        updatedAt: now,
      },
    },
  );

  return {
    outcome: "mismatch",
    bookingReference: booking.reference,
    detail,
    retryLater: false,
  };
}

/** Keeps an unresolved attempt active so the IPN/reconciler can finish it. */
async function markPending(payment: WithId<IPayment>): Promise<void> {
  await paymentsCollection.updateOne(
    {
      _id: payment._id,
      state: { $in: ["Initiated", "Redirected", "Pending"] },
    },
    { $set: { state: "Pending", updatedAt: new Date() } },
  );
}

export default {
  processPaymentResult,
};
