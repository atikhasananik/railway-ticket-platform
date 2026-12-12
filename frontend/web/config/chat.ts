/** Shared route for the signed-in AI assistant preview. */
export const CHAT_PATH = "/dashboard/chat"

/** Client-side cap; the assistant API will enforce its own limit too. */
export const CHAT_MAX_LENGTH = 2000

/** Body copy shown under the welcome heading. */
export const CHAT_INTRO_BODY =
  "Ask about fares, schedules, bookings or refunds. This assistant is a preview until the chat API is connected."

/** Starter questions that fill the composer without sending. */
export const CHAT_SUGGESTIONS = [
  "Where can I find my ticket?",
  "How do refunds work?",
  "Can I change my travel date?",
] as const
