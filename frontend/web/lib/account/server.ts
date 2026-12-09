import { cookies } from "next/headers"

import type { AccountBooking, AccountError, AccountLoadResult } from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

type BackendFailure = {
  status?: unknown
  title?: unknown
  detail?: unknown
}

/**
 * Loads the signed-in passenger's bookings on the server. The first-party
 * session cookie is forwarded to the Express API, which decides ownership.
 */
export async function loadAccountBookings(): Promise<AccountLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(`${backendOrigin}/api/v1/users/me/bookings`, {
      headers: {
        accept: "application/json",
        ...(cookie ? { cookie } : {}),
      },
      cache: "no-store",
    })

    const body = (await response.json().catch(() => null)) as
      | { data?: { bookings?: unknown } }
      | (BackendFailure & { data?: unknown })
      | null

    if (!response.ok) {
      const failure = body as BackendFailure | null
      return {
        bookings: null,
        error: {
          status: response.status,
          title:
            typeof failure?.title === "string"
              ? failure.title
              : "Could not load your bookings",
          detail:
            typeof failure?.detail === "string"
              ? failure.detail
              : "The booking service rejected the request.",
        },
      }
    }

    const bookings = (body as { data?: { bookings?: unknown } } | null)?.data
      ?.bookings

    if (!Array.isArray(bookings)) {
      return {
        bookings: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The booking service returned data this page cannot read.",
        },
      }
    }

    return { bookings: bookings as AccountBooking[], error: null }
  } catch {
    return {
      bookings: null,
      error: {
        status: 503,
        title: "Booking service unavailable",
        detail: "The booking service did not respond. Try again in a moment.",
      },
    }
  }
}

export type { AccountError }
