import { cookies } from "next/headers"

import type {
  Train,
  TrainSearchQuery,
  TrainsError,
  TrainsLoadResult,
} from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/**
 * Server-side first page load. Forwards the first-party session cookie to the
 * Express API so the response is authorised as the signed-in Admin.
 */
export async function loadTrains(): Promise<TrainsLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(`${backendOrigin}/api/v1/trains`, {
      headers: {
        accept: "application/json",
        ...(cookie ? { cookie } : {}),
      },
      cache: "no-store",
    })

    const body = (await response.json().catch(() => null)) as
      (TrainsError & Partial<{ data: Train[] }>) | null

    if (!response.ok) {
      return {
        trains: null,
        error: {
          status: response.status,
          title:
            typeof body?.title === "string"
              ? body.title
              : "Could not load trains",
          detail:
            typeof body?.detail === "string"
              ? body.detail
              : "The train service rejected the request.",
          code: typeof body?.code === "string" ? body.code : undefined,
        },
      }
    }

    if (!body || !Array.isArray(body.data)) {
      return {
        trains: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The train service returned data this page cannot read.",
        },
      }
    }

    return { trains: body.data, error: null }
  } catch {
    return {
      trains: null,
      error: {
        status: 503,
        title: "Train service unavailable",
        detail: "The train service did not respond. Try again in a moment.",
      },
    }
  }
}

/**
 * Public search for the `/search` page. Forwards no session; the optional
 * journey query is sent to the backend, which does the filtering. Returns `[]`
 * on any failure so the page still renders.
 */
export async function loadTrainsForSearch(
  query?: TrainSearchQuery | null
): Promise<Train[]> {
  const params = new URLSearchParams()
  const from = query?.from?.trim()
  const to = query?.to?.trim()

  if (from) params.set("from", from)
  if (to) params.set("to", to)
  if (query?.passengers) params.set("passengers", query.passengers)

  const search = params.toString()
  const url = `${backendOrigin}/api/v1/trains/search${search ? `?${search}` : ""}`

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",
    })

    if (!response.ok) return []

    const body = (await response.json().catch(() => null)) as {
      data?: Train[]
    } | null

    return body?.data ?? []
  } catch {
    return []
  }
}
