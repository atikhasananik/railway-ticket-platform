import { randomBytes } from "node:crypto";

import type { ObjectId, WithId } from "mongodb";

import type { SessionUser } from "../../lib/require-user.ts";
import { bookings, type IBooking } from "../booking/booking.model.ts";
import {
  isCheckoutTimeout,
  openCheckout,
  type SslCommerzCheckoutPayload,
} from "./payments.gateway.ts";
import {
  paymentsCollection,
  type IPayment,
} from "./payments.model.ts";

/**
 * What the browser receives after a checkout starts. The MongoDB `_id` is
 * deliberately absent; the public identifiers are the booking reference and
 * our own `tranId`.
 */
export type PaymentInit = {
  bookingReference: string;
  tranId: string;
  checkoutUrl: string;
};

export type InitPaymentResult =
  | { ok: true; payment: PaymentInit }
  | {
      ok: false;
      code:
        | "not_found"
        | "forbidden"
        | "hold_expired"
        | "state_not_permitted"
        | "contact_missing"
        | "passengers_missing"
        | "amount_invalid"
        | "conflict"
        | "gateway_unavailable";
      detail?: string;
    };

/**
 * SSLCommerz needs a phone number, but the approved booking form does not
 * collect one yet. This is a clearly fake technical placeholder, not customer
 * data. Replace it when a phone field is added to the contact details.
 */
const GATEWAY_PLACEHOLDER_PHONE = "01700000000";

/** Converts integer minor units (poisha) to the major amount BDT expects. */
function minorToMajor(minor: number): number {
  return Number((minor / 100).toFixed(2));
}

/** MongoDB duplicate-key error, used by the unique payment indexes. */
function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

/**
 * The gateway must call us on a public URL. Localhost is fine for sandbox
 * experiments but must be replaced with the deployed API origin later.
 *
 * `BACKEND_ORIGIN` is the name the environment file already uses; the older
 * `BACKEND_PUBLIC_URL` is still honoured first so an existing deployment does
 * not change behaviour.
 */
function backendOrigin(): string {
  const configured =
    process.env.BACKEND_PUBLIC_URL ||
    process.env.BACKEND_ORIGIN ||
    "http://localhost:5000";

  return configured.replace(/\/$/, "");
}

/** Public status shown to the passenger; never includes a Mongo `_id`. */
export type PaymentStatus = {
  bookingReference: string;
  bookingState: string;
  paymentState: string | null;
  tranId: string | null;
  amountMinor: number;
  currency: string;
  confirmed: boolean;
  bookingPaid: boolean;
  paymentPaid: boolean;
};

export type PaymentStatusResult =
  | { ok: true; status: PaymentStatus }
  | { ok: false; code: "not_found" | "forbidden" };

/**
 * Current booking/payment state for the passenger-facing result page.
 * It reads only server data and exposes no MongoDB identifiers.
 */
export async function getPaymentStatus(
  user: SessionUser,
  bookingReference: string,
): Promise<PaymentStatusResult> {
  const booking = await bookings().findOne({ reference: bookingReference });
  if (!booking) return { ok: false, code: "not_found" };
  if (booking.purchaserId !== user.id) return { ok: false, code: "forbidden" };

  const payment = await paymentsCollection.findOne(
    { bookingId: booking._id },
    { sort: { createdAt: -1 } },
  );

  return {
    ok: true,
    status: {
      bookingReference: booking.reference,
      bookingState: booking.state,
      paymentState: payment?.state ?? null,
      tranId: payment?.tranId ?? null,
      amountMinor: payment?.amountMinor ?? booking.totalMinor,
      currency: payment?.currency ?? booking.currency,
      confirmed: booking.state === "Confirmed",
      bookingPaid: booking.paid === true,
      paymentPaid: payment?.paid === true,
    },
  };
}

/**
 * Builds the SSLCommerz request from the booking the server just loaded.
 * Nothing here comes from the browser, so a client cannot change the price.
 */
function buildCheckoutPayload(
  booking: WithId<IBooking>,
  tranId: string,
): SslCommerzCheckoutPayload {
  const backend = backendOrigin();
  const contact = booking.contact;

  // The service only calls this after checking that contact exists.
  if (!contact) {
    throw new Error("Booking contact is missing");
  }

  return {
    total_amount: minorToMajor(booking.totalMinor),
    currency: booking.currency,
    tran_id: tranId,
    // SSLCommerz sends the browser back to these backend routes. The backend
    // validates the payment first, then redirects to the passenger-facing app.
    success_url: `${backend}/api/v1/success`,
    fail_url: `${backend}/api/v1/fail`,
    cancel_url: `${backend}/api/v1/cancel`,
    ipn_url: `${backend}/api/v1/ipn`,
    shipping_method: "No",
    product_name: `${booking.trainName} (${booking.classCode}) ticket`,
    product_category: "Travel",
    product_profile: "general",
    cus_name: contact.name,
    cus_email: contact.email,
    cus_add1: "N/A",
    cus_city: "N/A",
    cus_postcode: "0000",
    cus_country: "Bangladesh",
    cus_phone: GATEWAY_PLACEHOLDER_PHONE,
    value_a: booking.reference,
  };
}

/**
 * Starts one payment attempt for a held booking.
 *
 * Steps, in order:
 * 1. Find the booking by its public reference.
 * 2. Check that the signed-in passenger owns it.
 * 3. Check that it is still `Held`, not expired, and complete.
 * 4. Create a `payments` document with the server-owned amount.
 * 5. Ask SSLCommerz for a checkout URL.
 * 6. Store the outcome and return the URL.
 */
export async function initPayment(
  user: SessionUser,
  bookingReference: string,
): Promise<InitPaymentResult> {
  const booking = await bookings().findOne({ reference: bookingReference });
  if (!booking) {
    return { ok: false, code: "not_found" };
  }

  // Only the passenger who owns the hold may start its payment. The amount
  // still comes from the booking, never from the request body.
  if (booking.purchaserId !== user.id) {
    return { ok: false, code: "forbidden" };
  }

  if (booking.state !== "Held") {
    return {
      ok: false,
      code: "state_not_permitted",
      detail: "This booking is not waiting for payment.",
    };
  }

  if (!booking.holdExpiresAt || booking.holdExpiresAt <= new Date()) {
    return {
      ok: false,
      code: "hold_expired",
      detail: "The seat hold expired before payment started.",
    };
  }

  if (!booking.contact) {
    return {
      ok: false,
      code: "contact_missing",
      detail: "Add contact details before paying.",
    };
  }

  if (
    booking.passengers.length === 0 ||
    booking.passengers.length !== booking.seats.length
  ) {
    return {
      ok: false,
      code: "passengers_missing",
      detail: "Add a passenger for every seat before paying.",
    };
  }

  if (
    !Number.isInteger(booking.totalMinor) ||
    booking.totalMinor <= 0 ||
    booking.currency !== "BDT"
  ) {
    return {
      ok: false,
      code: "amount_invalid",
      detail: "The booking total is not payable.",
    };
  }

  const now = new Date();

  // The database allows only one active attempt per booking. A repeated click
  // closes the older attempt first, then starts a fresh one.
  await paymentsCollection.updateMany(
    { bookingId: booking._id, active: true },
    {
      $set: {
        active: false,
        state: "TimedOut",
        resolvedAt: now,
        updatedAt: now,
      },
    },
  );

  const previousAttempts = await paymentsCollection.countDocuments({
    bookingId: booking._id,
  });
  const attemptNo = previousAttempts + 1;
  // The random tail is a security control, not decoration: a `tran_id` built
  // only from the booking reference and the attempt number is derivable from
  // the reference, and the gateway callbacks accept it without a session.
  // Eight random hex characters keep the value inside SSLCommerz's 30-character
  // limit while making it unguessable.
  const tranId = `PAY-${booking.reference}-${attemptNo}-${randomBytes(4).toString("hex")}`;

  const payment: IPayment = {
    bookingId: booking._id,
    attemptNo,
    provider: "sslcommerz",
    tranId,
    amountMinor: booking.totalMinor,
    currency: booking.currency,
    state: "Initiated",
    active: true,
    paid: false,
    paidAt: null,
    initiatedAt: now,
    validation: null,
    failure: null,
    lateSuccess: null,
    duplicateCapture: null,
    refundedMinor: 0,
    createdAt: now,
    updatedAt: now,
  };

  let paymentId: ObjectId;
  try {
    const inserted = await paymentsCollection.insertOne(payment);
    paymentId = inserted.insertedId;
  } catch (error) {
    // Two clicks at the same moment can compute the same attempt number. The
    // unique `tranId` index rejects the second one instead of double-charging.
    if (isDuplicateKeyError(error)) {
      return {
        ok: false,
        code: "conflict",
        detail: "A payment attempt is already starting. Try again.",
      };
    }
    throw error;
  }

  try {
    const checkoutUrl = await openCheckout(buildCheckoutPayload(booking, tranId));
    const redirectedAt = new Date();

    await paymentsCollection.updateOne(
      { _id: paymentId },
      {
        $set: {
          state: "Redirected",
          redirectedAt,
          updatedAt: redirectedAt,
        },
      },
    );

    return {
      ok: true,
      payment: {
        bookingReference: booking.reference,
        tranId,
        checkoutUrl,
      },
    };
  } catch (error) {
    const failedAt = new Date();

    // The attempt stays in the database so support can see what happened, but
    // it is no longer active. A later retry is allowed to create attempt N+1.
    await paymentsCollection.updateOne(
      { _id: paymentId },
      {
        $set: {
          state: "TimedOut",
          active: false,
          resolvedAt: failedAt,
          updatedAt: failedAt,
          failure: {
            code: "gateway_init_failed",
            message:
              error instanceof Error ? error.message : "Unknown gateway error",
            source: "sslcommerz",
          },
        },
      },
    );

    console.error("[payments] SSLCommerz init failed", error);
    return {
      ok: false,
      code: "gateway_unavailable",
      detail: isCheckoutTimeout(error)
        ? "The payment gateway did not respond in time. No money was taken — try again."
        : "The payment gateway is unavailable. No money was taken — try again.",
    };
  }
}

/** Creates the payment indexes described in docs/database/08 §3.13. */
export async function ensurePaymentIndexes(): Promise<void> {
  await Promise.all([
    paymentsCollection.createIndex(
      { tranId: 1 },
      { unique: true, name: "ux_payments_tran" },
    ),
    paymentsCollection.createIndex(
      { gatewayTxnId: 1 },
      { unique: true, sparse: true, name: "ux_payments_gateway_txn" },
    ),
    paymentsCollection.createIndex(
      { bookingId: 1 },
      {
        unique: true,
        partialFilterExpression: { active: true },
        name: "ux_payments_active",
      },
    ),
    paymentsCollection.createIndex(
      { bookingId: 1, createdAt: -1 },
      { name: "ix_payments_booking" },
    ),
    paymentsCollection.createIndex(
      { state: 1, createdAt: 1 },
      { name: "ix_payments_reconcile" },
    ),
  ]);
}

export default {
  initPayment,
  getPaymentStatus,
  ensurePaymentIndexes,
};
