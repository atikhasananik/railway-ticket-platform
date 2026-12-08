import type { SeatHold, SeatsError, TrainComposition } from "./types"

/**
 * The Express API. The browser calls it directly; the backend allows this
 * origin through CORS and `credentials: "include"` attaches the session
 * cookie set by the auth proxy.
 */
const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

/** An RFC 7807 failure with the fields the seat UI needs to react to. */
export class SeatApiError extends Error {
  status: number
  code?: string
  messages: string[]

  constructor(error: SeatsError) {
    super(error.detail)
    this.name = "SeatApiError"
    this.status = error.status
    this.code = error.code
    this.messages = error.messages ?? []
  }
}

async function readError(response: Response, fallback: string) {
  const body = (await response.json().catch(() => null)) as
    | (Partial<SeatsError> & {
        errors?: { field?: string; message?: string }[]
      })
    | null

  const messages = Array.isArray(body?.errors)
    ? body.errors
        .map((issue) => issue.message)
        .filter((message): message is string => typeof message === "string")
    : []

  return new SeatApiError({
    status: response.status,
    title: typeof body?.title === "string" ? body.title : fallback,
    detail: typeof body?.detail === "string" ? body.detail : fallback,
    code: typeof body?.code === "string" ? body.code : undefined,
    messages,
  })
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  fallback = "The seat service rejected the request."
): Promise<T> {
  const response = await fetch(`${backendUrl}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
    credentials: "include",
    cache: "no-store",
  })

  if (!response.ok) {
    throw await readError(response, fallback)
  }

  return (await response.json()) as T
}

/** Classes, coaches, seats, and live availability for one train and date. */
export async function fetchComposition(
  trainId: string,
  travelDate: string
): Promise<TrainComposition> {
  const body = await request<{ data: TrainComposition }>(
    `/api/v1/trains/${encodeURIComponent(
      trainId
    )}/coaches?travelDate=${encodeURIComponent(travelDate)}`,
    {},
    "Could not load the seat map."
  )

  return body.data
}

export type CreateHoldInput = {
  trainId: string
  travelDate: string
  coachId: string
  seatIds: string[]
}

/** Claims the selected seats and returns the server-owned hold. */
export async function createSeatHold(
  input: CreateHoldInput
): Promise<SeatHold> {
  const body = await request<{ data: SeatHold }>(
    "/api/v1/holds",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "Could not hold those seats."
  )

  return body.data
}

export async function fetchHold(reference: string): Promise<SeatHold> {
  const body = await request<{ data: SeatHold }>(
    `/api/v1/holds/${encodeURIComponent(reference)}`,
    {},
    "Could not load the seat hold."
  )

  return body.data
}

export type HoldPassengerInput = {
  fullName: string
  dateOfBirth: string
  gender: string
  isPurchaser: boolean
}

/** Stores passenger details on the active hold. */
export async function saveHoldPassengers(
  reference: string,
  input: {
    passengers: HoldPassengerInput[]
    contact: { name: string; email: string }
  }
): Promise<SeatHold> {
  const body = await request<{ data: SeatHold }>(
    `/api/v1/holds/${encodeURIComponent(reference)}/passengers`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
    "Could not save the passenger details."
  )

  return body.data
}

/** Releases the seats immediately. Safe to call more than once. */
export async function releaseSeatHold(reference: string): Promise<void> {
  await request<{ data: unknown }>(
    `/api/v1/holds/${encodeURIComponent(reference)}`,
    { method: "DELETE" },
    "Could not release the seats."
  )
}
