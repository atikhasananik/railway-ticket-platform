import { cookies } from "next/headers"

import type {
  DashboardOverview,
  DashboardProblem,
  DashboardRange,
} from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

export type DashboardLoadResult = {
  overview: DashboardOverview | null
  error: DashboardProblem | null
}

/** `?range=30` is the only other accepted value; anything else is 7 days. */
export function parseDashboardRange(
  value: string | string[] | undefined
): DashboardRange {
  const first = Array.isArray(value) ? value[0] : value
  return first === "30" ? 30 : 7
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

/**
 * Light shape check on the parts the page indexes into. It keeps a proxy or a
 * changed contract from throwing during render.
 */
function isOverview(value: unknown): value is DashboardOverview {
  if (!isRecord(value)) return false
  if (value.role !== "Admin" && value.role !== "Operator") return false
  if (value.rangeDays !== 7 && value.rangeDays !== 30) return false
  if (typeof value.generatedAt !== "string") return false
  if (!isRecord(value.kpis)) return false
  if (!isRecord(value.trends)) return false
  if (!Array.isArray(value.trends.bookings)) return false
  if (!Array.isArray(value.trends.confirmedBookings)) return false
  if (!isRecord(value.distributions)) return false
  if (!Array.isArray(value.distributions.bookingStates)) return false
  if (!Array.isArray(value.distributions.paymentStates)) return false
  if (!isRecord(value.recent)) return false
  if (!Array.isArray(value.recent.bookings)) return false
  if (!Array.isArray(value.recent.audit)) return false
  return Array.isArray(value.notAvailable)
}

function toProblem(body: unknown, status: number): DashboardProblem {
  if (isRecord(body)) {
    return {
      status: typeof body.status === "number" ? body.status : status,
      title:
        typeof body.title === "string"
          ? body.title
          : "Could not load the dashboard",
      detail:
        typeof body.detail === "string"
          ? body.detail
          : "The dashboard service rejected the request.",
    }
  }

  return {
    status,
    title: "Could not load the dashboard",
    detail: "The dashboard service rejected the request.",
  }
}

/**
 * Loads the overview on the server so figures are ready on first paint. The
 * first-party session cookie is forwarded to the Express API, which decides
 * which keys the role may see.
 */
export async function loadDashboardOverview(
  range: DashboardRange
): Promise<DashboardLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/dashboard/overview?range=${range}`,
      {
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
        },
        cache: "no-store",
      }
    )

    const body = (await response.json().catch(() => null)) as unknown

    if (!response.ok) {
      return { overview: null, error: toProblem(body, response.status) }
    }

    const data = isRecord(body) ? body.data : null
    if (!isOverview(data)) {
      return {
        overview: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The dashboard service returned data this page cannot read.",
        },
      }
    }

    return { overview: data, error: null }
  } catch {
    return {
      overview: null,
      error: {
        status: 503,
        title: "Dashboard unavailable",
        detail: "The dashboard service did not respond. Try again in a moment.",
      },
    }
  }
}
