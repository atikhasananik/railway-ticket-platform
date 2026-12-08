const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

export type PaymentInit = {
  /** SSLCommerz hosted checkout URL. */
  url: string
}

/**
 * Starts an SSLCommerz attempt for one booking. The booking reference is the
 * public booking id; the server uses it to verify the gateway callback.
 */
export async function initPayment(bookingId: string): Promise<PaymentInit> {
  const response = await fetch(`${backendUrl}/api/v1/payments/init`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify({ bookingId }),
  })

  if (!response.ok) {
    throw new Error("Could not start the payment. Try again.")
  }

  const body = (await response.json().catch(() => null)) as {
    url?: unknown
  } | null

  if (typeof body?.url !== "string" || body.url.length === 0) {
    throw new Error("The payment service did not return a checkout URL.")
  }

  return { url: body.url }
}
