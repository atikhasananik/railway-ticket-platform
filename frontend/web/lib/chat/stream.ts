import type { ChatStreamEvent } from "@/lib/chat/types"

/** Frames are separated by a blank line, in either line-ending style. */
const FRAME_BREAK = /\r?\n\r?\n/

function isChatStreamEvent(value: unknown): value is ChatStreamEvent {
  if (typeof value !== "object" || value === null) return false

  const event = value as { type?: unknown; text?: unknown; message?: unknown }

  if (event.type === "delta") return typeof event.text === "string"
  if (event.type === "done") return true
  if (event.type === "error") return typeof event.message === "string"
  return false
}

/**
 * Reads one `data:` frame. Unknown or malformed frames return null so a single
 * bad line cannot break an otherwise healthy stream.
 */
function parseFrame(frame: string): ChatStreamEvent | null {
  const data = frame
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice("data:".length).trimStart())
    .join("")

  if (!data) return null

  try {
    const parsed: unknown = JSON.parse(data)
    return isChatStreamEvent(parsed) ? parsed : null
  } catch {
    return null
  }
}

/**
 * Turns the `text/event-stream` body from `POST /api/v1/chats` into assistant
 * events. Chunks arrive split at arbitrary byte boundaries, so text is buffered
 * until a whole frame is available.
 */
export async function* readChatStream(
  body: ReadableStream<Uint8Array>
): AsyncGenerator<ChatStreamEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      let match = FRAME_BREAK.exec(buffer)
      while (match) {
        const event = parseFrame(buffer.slice(0, match.index))
        buffer = buffer.slice(match.index + match[0].length)
        if (event) yield event
        match = FRAME_BREAK.exec(buffer)
      }
    }

    // A closed stream may end without the trailing blank line.
    buffer += decoder.decode()
    for (const frame of buffer.split(/\r?\n\r?\n/)) {
      const event = parseFrame(frame)
      if (event) yield event
    }
  } finally {
    reader.releaseLock()
  }
}
