/**
 * The only file that talks to the SSLCommerz SDK.
 *
 * Two jobs live here:
 * 1. `openCheckout` starts a hosted checkout page.
 * 2. `validateCheckout` asks SSLCommerz whether a payment is really valid.
 *
 * The rest of the backend only sees plain functions and plain objects.
 */
// @ts-expect-error sslcommerz-lts does not ship TypeScript declarations.
import SSLCommerzPayment from "sslcommerz-lts";
import { env } from "../../config/env.ts";

/**
 * The fields we send when starting a checkout. Their names use snake_case
 * because that is what the gateway expects; our own code keeps camelCase.
 */
export type SslCommerzCheckoutPayload = {
  total_amount: number;
  currency: string;
  tran_id: string;
  success_url: string;
  fail_url: string;
  cancel_url: string;
  ipn_url: string;
  shipping_method: string;
  product_name: string;
  product_category: string;
  product_profile: string;
  cus_name: string;
  cus_email: string;
  cus_add1: string;
  cus_city: string;
  cus_postcode: string;
  cus_country: string;
  cus_phone: string;
  value_a: string;
};

/** The parts of the checkout reply that we actually read. */
type SslCommerzInitResponse = {
  GatewayPageURL?: string;
  status?: string;
  failedreason?: string;
  /** The SDK sets this to `false` when it never reached the gateway. */
  APIConnected?: boolean;
  errorReason?: string;
};

/**
 * How long we wait for the gateway before giving up.
 *
 * The SDK has no timeout of its own: when the gateway is unreachable it keeps
 * its socket open until the operating system gives up, which took about two
 * minutes here. A passenger should not stare at a spinner that long, and the
 * booking hold can expire in the meantime, so we cut the wait short and fail
 * with an honest message.
 */
const CHECKOUT_TIMEOUT_MS = 12_000;

/** Marks a wait we gave up on, so the message can say so. */
class GatewayTimeoutError extends Error {
  constructor(ms: number) {
    super(`SSLCommerz did not answer within ${ms / 1000} seconds.`);
    this.name = "GatewayTimeoutError";
  }
}

/** Resolves like `promise`, or rejects once `ms` have passed. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;

  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new GatewayTimeoutError(ms)), ms);
    // Do not keep the process alive just for this timer.
    timer.unref?.();
  });

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

/**
 * Explains why the gateway returned no checkout page. The SDK fills different
 * fields depending on the failure: a rejected request carries `failedreason`,
 * while an unreachable gateway sets `APIConnected: false` with `errorReason`.
 */
function describeInitFailure(reply: SslCommerzInitResponse | null): string {
  const reason = reply?.failedreason ?? reply?.errorReason;
  if (reason) return ` SSLCommerz said: ${reason}.`;

  if (reply?.APIConnected === false) {
    return " SSLCommerz could not be reached from this server.";
  }

  if (reply?.status && reply.status !== "SUCCESS") {
    return ` SSLCommerz replied with status ${reply.status}.`;
  }

  return "";
}

/**
 * The Order Validation API reply. SSLCommerz sends many more fields, but these
 * are the ones we compare with our own payment record.
 */
export type SslCommerzValidationResponse = {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string | number;
  currency?: string;
  bank_tran_id?: string;
  risk_level?: string;
  risk_title?: string;
  error?: string;
};

/**
 * The Refund API reply. SSLCommerz returns many more fields; these are the
 * ones that decide whether the money went back.
 *
 * `status` is `success` on a completed reversal, `processing` (or `pending`)
 * while the gateway is still working, and `failed` with `errorReason` when it
 * refuses. The SDK does not type the reply, so nothing here is guaranteed.
 */
export type SslCommerzRefundResponse = {
  status?: string;
  refund_ref_id?: string;
  errorReason?: string;
  failedreason?: string;
  APIConnected?: boolean;
};

/** The three SDK methods this backend uses. */
type SslCommerzClient = {
  init(payload: SslCommerzCheckoutPayload): Promise<unknown>;
  validate(payload: { val_id: string }, url?: string): Promise<unknown>;
  initiateRefund(payload: {
    bank_tran_id: string;
    refund_amount: number;
    refund_remarks: string;
    refe_id: string;
  }): Promise<unknown>;
};

/** Reads the gateway credentials once, so both calls use the same rules. */
function createClient(): SslCommerzClient {
  const storeId = env.SSLCOMMERZ_STORE_ID;
  const storePassword = env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new Error(
      "SSLCommerz is not configured. Set SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD.",
    );
  }

  // Sandbox and live use different gateways. Only the exact string "true"
  // switches to live, so a typo cannot accidentally charge real money.
  const isLive = env.SSLCOMMERZ_STORE_IS_LIVE === "true";
  return new SSLCommerzPayment(storeId, storePassword, isLive);
}

/**
 * Starts a hosted checkout and returns the page the browser should open.
 *
 * Throws when credentials are missing, SSLCommerz rejects the request, or the
 * gateway does not answer in time. The service catches the error and stores a
 * failed attempt with the reason.
 */
export async function openCheckout(
  payload: SslCommerzCheckoutPayload,
): Promise<string> {
  const sslcz = createClient();
  const reply = (await withTimeout(
    sslcz.init(payload) as Promise<SslCommerzInitResponse | null>,
    CHECKOUT_TIMEOUT_MS,
  )) as SslCommerzInitResponse | null;

  if (!reply?.GatewayPageURL) {
    throw new Error(
      `SSLCommerz did not return a checkout URL.${describeInitFailure(reply)}`,
    );
  }

  return reply.GatewayPageURL;
}

/** True when the checkout call failed only because the gateway was slow. */
export function isCheckoutTimeout(error: unknown): boolean {
  return error instanceof GatewayTimeoutError;
}

/**
 * Asks SSLCommerz's server-to-server Order Validation API about one payment.
 *
 * `val_id` is the value SSLCommerz sends back after the passenger pays. We
 * never trust the browser callback alone; this call is the real proof.
 */
export async function validateCheckout(
  valId: string,
): Promise<SslCommerzValidationResponse> {
  const sslcz = createClient();
  // `SSLCOMMERZ_VALIDATION_URL` is only used for local sandbox tests, where a
  // mock gateway can answer a validation. It is ignored in production.
  // `env` already refuses to start in production when it is set, so this is
  // only ever a local sandbox override.
  const validationUrl =
    env.NODE_ENV === "production" ? undefined : env.SSLCOMMERZ_VALIDATION_URL;

  const reply = (await sslcz.validate(
    { val_id: valId },
    validationUrl,
  )) as SslCommerzValidationResponse | Error;

  // The SDK returns the raw error object when the network call fails.
  if (reply instanceof Error) {
    throw reply;
  }

  return reply;
}

/* -------------------------------------------------------------------------- */
/* Refunds                                                                    */
/* -------------------------------------------------------------------------- */

/** How long a refund call may take before we treat it as failed. */
const REFUND_TIMEOUT_MS = 20_000;

/**
 * What reversing one captured payment produced.
 *
 * `Completed`  — SSLCommerz confirmed the money went back.
 * `Processing` — accepted, but not finished yet; do not treat it as paid back.
 * `Failed`     — no reversal happened; `detail` carries the reason to store.
 */
export type RefundGatewayResult =
  | { ok: true; state: "Completed" | "Processing"; gatewayRefundId: string }
  | { ok: false; detail: string };

/**
 * SSLCommerz builds the refund URL by joining values with `&` and does not
 * escape them, so a remark containing `&`, `?`, or `#` would corrupt the
 * request. Keep a safe subset, collapse whitespace, and cap the length.
 */
function sanitizeRefundText(value: string, maxLength: number): string {
  const cleaned = value
    .replace(/[^A-Za-z0-9 ._-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);

  return cleaned.length > 0 ? cleaned : "cancellation";
}

/**
 * Asks SSLCommerz to reverse a captured payment through the Refund API.
 *
 * `bankTranId` is the `bank_tran_id` the gateway returned during validation;
 * without it there is nothing to reverse. The amount is our own minor-unit
 * value converted to BDT, never a number supplied by the caller's request.
 *
 * Every failure is returned as `{ ok: false }` instead of thrown, because the
 * caller must record the reason on the refund document either way.
 */
export async function refundPayment(input: {
  bankTranId: string;
  amountMinor: number;
  remarks: string;
  reference: string;
}): Promise<RefundGatewayResult> {
  let sslcz: SslCommerzClient;
  try {
    sslcz = createClient();
  } catch (error) {
    return {
      ok: false,
      detail:
        error instanceof Error
          ? error.message
          : "SSLCommerz is not configured.",
    };
  }

  try {
    const reply = (await withTimeout(
      sslcz.initiateRefund({
        bank_tran_id: input.bankTranId,
        // BDT takes major units; our database stores integer poisha.
        refund_amount: Number((input.amountMinor / 100).toFixed(2)),
        refund_remarks: sanitizeRefundText(input.remarks, 100),
        refe_id: sanitizeRefundText(input.reference, 40),
      }) as Promise<SslCommerzRefundResponse | Error | null>,
      REFUND_TIMEOUT_MS,
    )) as SslCommerzRefundResponse | Error | null;

    // The SDK returns the raw error object when the network call fails.
    if (reply instanceof Error) {
      return {
        ok: false,
        detail: `SSLCommerz refund request failed: ${reply.message}`,
      };
    }

    const status = (reply?.status ?? "").trim().toLowerCase();
    const gatewayRefundId = reply?.refund_ref_id?.trim();

    if (status === "success" || status === "successful") {
      if (!gatewayRefundId) {
        return {
          ok: false,
          detail:
            "SSLCommerz accepted the refund but returned no refund reference, so it cannot be reconciled.",
        };
      }
      return { ok: true, state: "Completed", gatewayRefundId };
    }

    if (status === "processing" || status === "pending") {
      if (!gatewayRefundId) {
        return {
          ok: false,
          detail:
            "SSLCommerz is processing the refund but returned no refund reference, so it cannot be reconciled.",
        };
      }
      return { ok: true, state: "Processing", gatewayRefundId };
    }

    const reason =
      reply?.errorReason ??
      reply?.failedreason ??
      (reply?.status ? `status ${reply.status}` : "an empty reply");

    return { ok: false, detail: `SSLCommerz refused the refund: ${reason}.` };
  } catch (error) {
    if (error instanceof GatewayTimeoutError) {
      return {
        ok: false,
        detail:
          "SSLCommerz did not answer the refund request in time. Verify the refund with SSLCommerz before retrying: the reversal may still complete.",
      };
    }

    return {
      ok: false,
      detail:
        error instanceof Error
          ? `SSLCommerz refund request failed: ${error.message}`
          : "SSLCommerz refund request failed.",
    };
  }
}
