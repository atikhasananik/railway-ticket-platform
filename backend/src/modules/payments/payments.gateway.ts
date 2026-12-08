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
  failedreason?: string;
};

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
 * Throws when credentials are missing or SSLCommerz rejects the request. The
 * service catches the error and stores a failed attempt.
 */
export async function openCheckout(
  payload: SslCommerzCheckoutPayload,
): Promise<string> {
  const sslcz = createClient();
  const reply = (await sslcz.init(payload)) as SslCommerzInitResponse;

  if (!reply?.GatewayPageURL) {
    const reason = reply?.failedreason ? ` ${reply.failedreason}` : "";
    throw new Error(`SSLCommerz did not return a checkout URL.${reason}`);
  }

  return reply.GatewayPageURL;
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
