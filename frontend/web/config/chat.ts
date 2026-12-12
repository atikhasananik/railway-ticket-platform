/** Shared route for the signed-in AI assistant. */
export const CHAT_PATH = "/dashboard/chat"

/** Client-side cap; the assistant API enforces the same limit. */
export const CHAT_MAX_LENGTH = 2000

/** Turns replayed with each request; the API rejects anything longer. */
export const CHAT_HISTORY_LIMIT = 12

/** Body copy shown under the welcome heading. */
export const CHAT_INTRO_BODY =
  "Ask about fares, schedules, bookings or refunds. I can give general guidance, but I can't look up your bookings or live seat availability yet."

/** Starter questions that fill the composer without sending. */
export const CHAT_SUGGESTIONS = [
  "Where can I find my ticket?",
  "How do refunds work?",
  "Can I change my travel date?",
] as const
