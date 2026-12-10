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

/** The two SDK methods this backend uses. */
type SslCommerzClient = {
  init(payload: SslCommerzCheckoutPayload): Promise<unknown>;
  validate(payload: { val_id: string }, url?: string): Promise<unknown>;
};

/** Reads the gateway credentials once, so both calls use the same rules. */
function createClient(): SslCommerzClient {
  const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();

  if (!storeId || !storePassword) {
    throw new Error(
      "SSLCommerz is not configured. Set SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD.",
    );
  }

  // Sandbox and live use different gateways. Only the exact string "true"
  // switches to live, so a typo cannot accidentally charge real money.
  const isLive = process.env.SSLCOMMERZ_STORE_IS_LIVE === "true";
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
  const validationUrl =
    process.env.SSLCOMMERZ_VALIDATION_URL &&
    process.env.NODE_ENV !== "production"
      ? process.env.SSLCOMMERZ_VALIDATION_URL
      : undefined;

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
