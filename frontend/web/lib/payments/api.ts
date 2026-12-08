const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

export type PaymentInit = {
  /** Public booking id, for example `RM-ABC123`. */
  bookingReference: string
  /** Our own unique payment attempt id. */
  tranId: string
  /** SSLCommerz hosted checkout URL. */
  checkoutUrl: string
}

type ProblemBody = {
  detail?: unknown
}

/**
 * Starts an SSLCommerz attempt for one held booking.
 *
 * Only the public booking reference is sent. The backend loads the booking
 * itself, so the browser cannot change the amount or the booking state.
 */
export async function initPayment(
  bookingReference: string
): Promise<PaymentInit> {
  const response = await fetch(`${backendUrl}/api/v1/payments/init`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify({ bookingReference }),
  })

  if (!response.ok) {
    const problem = (await response
      .json()
      .catch(() => null)) as ProblemBody | null
    throw new Error(
      typeof problem?.detail === "string"
        ? problem.detail
        : "Could not start the payment. Try again."
    )
  }

  const body = (await response.json().catch(() => null)) as {
    data?: {
      bookingReference?: unknown
      tranId?: unknown
      checkoutUrl?: unknown
    }
  } | null

  const data = body?.data

  if (
    typeof data?.bookingReference !== "string" ||
    typeof data.tranId !== "string" ||
    typeof data.checkoutUrl !== "string" ||
    data.checkoutUrl.length === 0
  ) {
    throw new Error("The payment service did not return a checkout URL.")
  }

  return {
    bookingReference: data.bookingReference,
    tranId: data.tranId,
    checkoutUrl: data.checkoutUrl,
  }
}
