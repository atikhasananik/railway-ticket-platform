import { cookies } from "next/headers"

import type { SeatHold, SeatsError, TrainComposition } from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

export type CompositionLoadResult =
  | { composition: TrainComposition; error: null }
  | { composition: null; error: SeatsError }

export type HoldLoadResult =
  { hold: SeatHold; error: null } | { hold: null; error: SeatsError }

async function readProblem(
  response: Response,
  fallback: string
): Promise<SeatsError> {
  const body = (await response.json().catch(() => null)) as {
    title?: unknown
    detail?: unknown
    code?: unknown
    errors?: { message?: unknown }[]
  } | null

  const messages = Array.isArray(body?.errors)
    ? body.errors
        .map((issue) => issue.message)
        .filter((message): message is string => typeof message === "string")
    : []

  return {
    status: response.status,
    title: typeof body?.title === "string" ? body.title : fallback,
    detail: typeof body?.detail === "string" ? body.detail : fallback,
    code: typeof body?.code === "string" ? body.code : undefined,
    messages,
  }
}

/** Public composition read for the seat page, scoped to one travel date. */
export async function loadComposition(
  trainId: string,
  travelDate: string
): Promise<CompositionLoadResult> {
  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/trains/${encodeURIComponent(
        trainId
      )}/coaches?travelDate=${encodeURIComponent(travelDate)}`,
      {
        headers: { accept: "application/json" },
        cache: "no-store",
      }
    )

    if (!response.ok) {
      return {
        composition: null,
        error: await readProblem(response, "Could not load the seat map."),
      }
    }

    const body = (await response.json().catch(() => null)) as {
      data?: TrainComposition
    } | null

    if (!body?.data || !Array.isArray(body.data.coaches)) {
      return {
        composition: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The seat service returned data this page cannot read.",
        },
      }
    }

    return { composition: body.data, error: null }
  } catch {
    return {
      composition: null,
      error: {
        status: 503,
        title: "Seat service unavailable",
        detail: "The seat service did not respond. Try again in a moment.",
      },
    }
  }
}

/** Reads the signed-in passenger's hold on the server. */
export async function loadHold(reference: string): Promise<HoldLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  if (!cookie) {
    return {
      hold: null,
      error: {
        status: 401,
        title: "Sign in required",
        detail: "Sign in to see this seat hold.",
        code: "authentication_failed",
      },
    }
  }

  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/holds/${encodeURIComponent(reference)}`,
      {
        headers: {
          accept: "application/json",
          cookie,
        },
        cache: "no-store",
      }
    )

    if (!response.ok) {
      return {
        hold: null,
        error: await readProblem(response, "Could not load the seat hold."),
      }
    }

    const body = (await response.json().catch(() => null)) as {
      data?: SeatHold
    } | null

    if (!body?.data || !Array.isArray(body.data.seats)) {
      return {
        hold: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The hold service returned data this page cannot read.",
        },
      }
    }

    return { hold: body.data, error: null }
  } catch {
    return {
      hold: null,
      error: {
        status: 503,
        title: "Hold service unavailable",
        detail: "The hold service did not respond. Try again in a moment.",
      },
    }
  }
}
