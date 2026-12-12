import { readChatStream } from "@/lib/chat/stream"
import type { ChatMessage, ChatStreamEvent } from "@/lib/chat/types"

/**
 * The Express backend. The browser calls it directly; `backend/src/app.ts`
 * allows this frontend origin through CORS, and `credentials: "include"`
 * sends the Better Auth session cookie.
 */
const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

type ChatTurn = Pick<ChatMessage, "role" | "content">

/** Reads the error message from an RFC 7807 response. */
async function errorMessage(response: Response, fallback: string) {
  const body = await response.json().catch(() => null)
  return typeof body?.detail === "string" ? body.detail : fallback
}

/**
 * Sends the conversation to `POST /api/v1/chats` and yields the assistant
 * events as they arrive, so the UI can render tokens while the model writes.
 */
export async function* streamChatReply(
  messages: ChatTurn[],
  signal: AbortSignal
): AsyncGenerator<ChatStreamEvent> {
  let response: Response
  try {
    response = await fetch(`${backendUrl}/api/v1/chats`, {
      method: "POST",
      headers: {
        accept: "text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify({ messages }),
      credentials: "include",
      cache: "no-store",
      signal,
    })
  } catch (cause) {
    // The passenger stopping the reply is not a failure.
    if (signal.aborted) throw cause

    console.error("[chats] request to the backend failed", cause)
    throw new Error(
      "Could not reach the assistant service. Check your connection and try again."
    )
  }

  if (!response.ok) {
    throw new Error(
      await errorMessage(
        response,
        "The assistant is unavailable right now. Please try again."
      )
    )
  }

  if (!response.body) {
    throw new Error("The assistant returned an empty response.")
  }

  yield* readChatStream(response.body)
}
