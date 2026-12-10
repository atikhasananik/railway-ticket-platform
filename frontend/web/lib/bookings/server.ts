import { cookies } from "next/headers"

import { buildBookingsQuery } from "./query"
import type {
  BookingFilters,
  BookingsError,
  BookingsPage,
  ListedBooking,
} from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

type BackendFailure = {
  status?: unknown
  title?: unknown
  detail?: unknown
  code?: unknown
  errors?: unknown
}

/**
 * A field-level message explains a rejected filter better than the generic
 * `detail`, e.g. a half-typed booking reference.
 */
function failureDetail(body: BackendFailure | null, fallback: string): string {
  const errors = body?.errors
  if (Array.isArray(errors)) {
    const message = (errors[0] as { message?: unknown } | undefined)?.message
    if (typeof message === "string" && message) return message
  }

  return typeof body?.detail === "string" ? body.detail : fallback
}

export type BookingsLoadResult =
  { page: BookingsPage; error: null } | { page: null; error: BookingsError }

/**
 * Accepts a row only if the fields the table renders are present and of the
 * expected type. A shape change on the API surfaces as an error state instead
 * of `undefined` in the markup.
 */
function toListedBooking(value: unknown): ListedBooking | null {
  if (typeof value !== "object" || value === null) return null

  const row = value as Partial<ListedBooking>
  if (typeof row.reference !== "string") return null
  if (typeof row.state !== "string") return null
  if (typeof row.travelDate !== "string") return null
  if (typeof row.createdAt !== "string") return null
  if (typeof row.purchaser?.email !== "string") return null
  if (typeof row.train?.number !== "string") return null

  return row as ListedBooking
}

/**
 * Server-side first page load. Forwards the first-party session cookie to the
 * Express API so the response is authorised as the signed-in staff member and
 * shaped for that role.
 */
export async function loadBookings(
  filters: BookingFilters
): Promise<BookingsLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/bookings?${buildBookingsQuery(filters)}`,
      {
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
        },
        cache: "no-store",
      }
    )

    const body = (await response.json().catch(() => null)) as
      (BackendFailure & { bookings?: unknown; nextCursor?: unknown }) | null

    if (!response.ok) {
      return {
        page: null,
        error: {
          status: response.status,
          title:
            typeof body?.title === "string"
              ? body.title
              : "Could not load bookings",
          detail: failureDetail(
            body,
            "The booking service rejected the request."
          ),
          code: typeof body?.code === "string" ? body.code : undefined,
        },
      }
    }

    if (!body || !Array.isArray(body.bookings)) {
      return {
        page: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The booking service returned data this page cannot read.",
        },
      }
    }

    const bookings = body.bookings
      .map(toListedBooking)
      .filter((row): row is ListedBooking => row !== null)

    return {
      page: {
        bookings,
        nextCursor:
          typeof body.nextCursor === "string" ? body.nextCursor : null,
      },
      error: null,
    }
  } catch {
    return {
      page: null,
      error: {
        status: 503,
        title: "Booking service unavailable",
        detail: "The booking service did not respond. Try again in a moment.",
      },
    }
  }
}
