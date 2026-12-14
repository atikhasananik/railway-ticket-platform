/**
 * The registrable domain SSLCommerz serves its hosted checkout from (`10` §9.2,
 * §18.2). Both environments sit under it: sandbox uses
 * `sandbox.sslcommerz.com`, live uses `securepay.sslcommerz.com`.
 */
const CHECKOUT_DOMAIN = "sslcommerz.com"

/**
 * Returns `raw` only when it is an `https` address on the gateway's own domain,
 * otherwise `null`.
 *
 * The checkout URL is chosen by the API, and the browser is about to navigate
 * to it so the passenger can type card details. Treating it as trusted means a
 * compromised API, a poisoned configuration value, or a downgraded transport
 * could send the passenger to `javascript:`, `data:`, an `http:` page, or a
 * lookalike host. This is the last place that can refuse such a value.
 */
export function safeCheckoutUrl(raw: string): string | null {
  let url: URL

  try {
    url = new URL(raw)
  } catch {
    return null
  }

  if (url.protocol !== "https:") return null

  // `https://user:pass@host` is a classic way to disguise the real host.
  if (url.username || url.password) return null

  const host = url.hostname.toLowerCase()
  const onGatewayDomain =
    host === CHECKOUT_DOMAIN || host.endsWith(`.${CHECKOUT_DOMAIN}`)

  if (!onGatewayDomain) return null

  // A non-default port is not something the gateway uses.
  if (url.port && url.port !== "443") return null

  return url.toString()
}
