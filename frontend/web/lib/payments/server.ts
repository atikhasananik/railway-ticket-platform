import { cookies } from "next/headers"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/** The fields this page needs from `GET /api/v1/payments/status/:reference`. */
export type PaymentStatus = {
  bookingReference: string
  bookingState: string
  paymentState: string | null
  confirmed: boolean
}

export type PaymentStatusResult =
  | { kind: "found"; status: PaymentStatus }
  /** No session cookie, or it expired between the gateway and this page. */
  | { kind: "signed_out" }
  /** Unknown reference, or one that belongs to another account. Deliberately the same answer. */
  | { kind: "not_found" }
  | { kind: "unavailable" }

/**
 * Reads the authoritative payment status on the server.
 *
 * The browser return from SSLCommerz carries a `payment` query value, but query
 * strings are attacker-controlled: anyone can link to
 * `/payment/result?payment=success`. This page therefore ignores that value and
 * renders what the API says about the booking, using the passenger's first-party
 * session cookie. A response the page cannot fully parse is treated as
 * unavailable rather than as a success.
 */
export async function loadPaymentStatus(
  reference: string
): Promise<PaymentStatusResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/payments/status/${encodeURIComponent(reference)}`,
      {
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
        },
        cache: "no-store",
      }
    )

    if (response.status === 401) return { kind: "signed_out" }
    if (response.status === 403 || response.status === 404) {
      return { kind: "not_found" }
    }
    if (!response.ok) return { kind: "unavailable" }

    const body = (await response.json().catch(() => null)) as {
      data?: unknown
    } | null
    const status = toPaymentStatus(body?.data)

    return status ? { kind: "found", status } : { kind: "unavailable" }
  } catch {
    return { kind: "unavailable" }
  }
}

/** Accepts only the fields the page renders, with the types it expects. */
function toPaymentStatus(value: unknown): PaymentStatus | null {
  if (typeof value !== "object" || value === null) return null
  const record = value as Record<string, unknown>

  const { bookingReference, bookingState, paymentState, confirmed } = record

  if (typeof bookingReference !== "string" || !bookingReference) return null
  if (typeof bookingState !== "string" || !bookingState) return null
  if (paymentState !== null && typeof paymentState !== "string") return null
  if (typeof confirmed !== "boolean") return null

  return { bookingReference, bookingState, paymentState, confirmed }
}
