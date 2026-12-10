import { buildBookingsQuery } from "./query"
import type { BookingFilters, BookingsPage } from "./types"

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
