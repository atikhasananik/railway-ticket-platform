import { buildBookingsQuery } from "./query"
import type {
  BookingFilters,
  BookingsPage,
  CancelBookingResult,
  CancellationPreviewResult,
} from "./types"

/**
 * The Express backend. The browser calls it directly; `backend/src/app.ts`
 * allows this frontend origin through CORS, and `credentials: "include"`
 * sends the login cookie.
 */
const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

/**
 * Reads the message from an RFC 7807 response. A field-level message is more
 * useful than the generic `detail`: typing half a reference puts the real
 * explanation in `errors[0]`.
 */
async function errorMessage(response: Response, fallback: string) {
  const body = await response.json().catch(() => null)
  const fieldMessage = Array.isArray(body?.errors)
    ? body.errors[0]?.message
    : null
  if (typeof fieldMessage === "string" && fieldMessage) return fieldMessage

  return typeof body?.detail === "string" ? body.detail : fallback
}

export async function fetchBookingsPage(
  filters: BookingFilters,
  cursor?: string
): Promise<BookingsPage> {
  const response = await fetch(
    `${backendUrl}/api/v1/bookings?${buildBookingsQuery(filters, cursor)}`,
    {
      headers: { accept: "application/json" },
      credentials: "include",
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not load bookings."))
  }

  return response.json()
}

/**
 * Reads what cancelling one booking would do before staff confirm (FR-46/47).
 * An ineligible booking is still a 200 answer; only an unknown reference 404s.
 */
export async function fetchCancellationPreview(
  reference: string
): Promise<CancellationPreviewResult> {
  const response = await fetch(
    `${backendUrl}/api/v1/bookings/${encodeURIComponent(reference)}/cancel-preview`,
    {
      headers: { accept: "application/json" },
      credentials: "include",
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(
      await errorMessage(response, "Could not check this cancellation.")
    )
  }

  const body = await response.json()
  return body.data
}

/**
 * Cancels the booking and starts the automatic refund. The backend answers
 * 200 even when the refund failed, so the caller must read `outcome` and
 * `refund.state` instead of treating every success as money returned.
 */
export async function cancelBooking(
  reference: string,
  reason: string
): Promise<CancelBookingResult> {
  const response = await fetch(
    `${backendUrl}/api/v1/bookings/${encodeURIComponent(reference)}/cancel`,
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      credentials: "include",
      cache: "no-store",
      body: JSON.stringify({ reason }),
    }
  )

  if (!response.ok) {
    throw new Error(
      await errorMessage(response, "Could not cancel the booking.")
    )
  }

  const body = await response.json()
  return body.data
}
