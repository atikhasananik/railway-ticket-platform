import { z } from "zod";

/**
 * One turn of the in-page assistant conversation. The browser sends back the
 * history it already holds; nothing is persisted server-side.
 */
export const chatMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant"], {
    error: "Use role user or assistant",
  }),
  content: z
    .string({ error: "Message content is required" })
    .trim()
    .min(1, { error: "Message content cannot be empty" })
    .max(2000, { error: "Keep each message to 2000 characters or fewer" }),
});

/** Body accepted by `POST /api/v1/chats`. */
export const chatRequestSchema = z.strictObject({
  messages: z
    .array(chatMessageSchema, { error: "Messages must be an array" })
    .min(1, { error: "Send at least one message" })
    .max(12, { error: "Send at most 12 messages" }),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
