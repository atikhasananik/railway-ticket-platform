/**
 * The only file that talks to the SSLCommerz SDK.
 *
 * Keeping the SDK here means the rest of the backend works with one simple
 * function, `openCheckout`, and never has to know the gateway's field names.
 */
// @ts-expect-error sslcommerz-lts does not ship TypeScript declarations.
import SSLCommerzPayment from "sslcommerz-lts";

/**
 * The fields we send to SSLCommerz. Their names use snake_case because that is
 * what the gateway expects; our own code keeps camelCase.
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

/** The parts of the gateway reply that we actually read. */
type SslCommerzInitResponse = {
  GatewayPageURL?: string;
  failedreason?: string;
};

/**
 * Starts a hosted checkout and returns the page the browser should open.
 *
 * Throws when the store credentials are missing or SSLCommerz rejects the
 * request. The service catches the error and stores a failed attempt, so a
 * gateway problem never leaves a half-finished payment in the database.
 */
export async function openCheckout(
  payload: SslCommerzCheckoutPayload,
): Promise<string> {
  const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();

  if (!storeId || !storePassword) {
    throw new Error(
      "SSLCommerz is not configured. Set SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD.",
    );
  }

  // The sandbox and live gateways use different credentials, so the flag must
  // be the string "true" to switch to live. Anything else stays in sandbox.
  const isLive = process.env.SSLCOMMERZ_STORE_IS_LIVE === "true";
  const sslcz = new SSLCommerzPayment(storeId, storePassword, isLive);

  const reply = (await sslcz.init(payload)) as SslCommerzInitResponse;

  if (!reply?.GatewayPageURL) {
    const reason = reply?.failedreason ? ` ${reply.failedreason}` : "";
    throw new Error(`SSLCommerz did not return a checkout URL.${reason}`);
  }

  return reply.GatewayPageURL;
}
