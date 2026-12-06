import type { Train, TrainInput, TrainUpdate } from "./types"

/**
 * The Express backend. The browser calls it directly; `backend/src/app.ts`
 * allows this frontend origin through CORS, and `credentials: "include"`
 * sends the login cookie.
 */
const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

/** Reads the error message from an RFC 7807 response. */
async function errorMessage(response: Response, fallback: string) {
  const body = await response.json().catch(() => null)
  return typeof body?.detail === "string" ? body.detail : fallback
}

/** Lists the trains from the Express API (09 §5). */
export async function fetchTrains(): Promise<Train[]> {
  const response = await fetch(`${backendUrl}/api/v1/trains`, {
    headers: { accept: "application/json" },
    credentials: "include",
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not load trains."))
  }

  const body = (await response.json()) as { data?: Train[] }
  return body.data ?? []
}

/** Sends a train insert to the Express API (09 §5). */
export async function createTrain(input: TrainInput): Promise<Train> {
  const response = await fetch(`${backendUrl}/api/v1/trains`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not add the train."))
  }

  const body = (await response.json()) as { data?: Train }
  if (!body.data) {
    throw new Error("Could not add the train.")
  }

  return body.data
}

/** Sends a partial train update to the Express API (09 §5), keyed by `_id`. */
export async function updateTrain(
  id: string,
  patch: TrainUpdate
): Promise<Train> {
  const response = await fetch(
    `${backendUrl}/api/v1/trains/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(patch),
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not save the train."))
  }

  const body = (await response.json()) as { data?: Train }
  if (!body.data) {
    throw new Error("Could not save the train.")
  }

  return body.data
}

/** Deletes a train from the Express API (09 §5), keyed by `_id`. */
export async function deleteTrain(id: string): Promise<void> {
  const response = await fetch(
    `${backendUrl}/api/v1/trains/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { accept: "application/json" },
      credentials: "include",
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not delete the train."))
  }
}
