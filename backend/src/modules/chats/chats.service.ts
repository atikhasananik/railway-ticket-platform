import { GoogleGenAI, type Content } from "@google/genai";

import type { ChatMessage } from "./chats.model.ts";

/**
 * The assistant is deliberately a general help surface: it never sees live
 * trains, seats, fares, refunds, or policy values, so it must not invent them.
 */
const SYSTEM_INSTRUCTION = [
  "You are the Railway assistant for a Bangladesh railway ticket booking service.",
  "Help only with general questions about searching trains, booking steps, tickets, payments, refunds, and account help.",
  "You cannot access live data.",
  "Never invent fares, schedules, seat availability, refund amounts, or policy values.",
  "For booking-specific questions, explain where the passenger can find the information and point them to the Help page or a human support channel.",
  "Keep answers short and plain.",
  "Use the passenger's language when possible.",
  "Never claim to have performed an action or changed a booking.",
].join(" ");

/**
 * Created on first use so a missing or invalid key cannot crash module load
 * (and therefore the whole API) at startup.
 */
let client: GoogleGenAI | null = null;

/** True only when both values the Gemini SDK needs are present. */
export function isAssistantConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_AI_MODEL?.trim(),
  );
}

function getClient(): GoogleGenAI {
  if (client) return client;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  client = new GoogleGenAI({ apiKey });
  return client;
}

function toGeminiContents(messages: ChatMessage[]): Content[] {
  return messages.map((message) => ({
    // Gemini names the assistant turn "model"; "assistant" is the API's word.
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
}

/**
 * Streams the assistant reply as plain text deltas. `signal` aborts the
 * upstream request when the passenger closes the browser connection.
 */
export async function* streamAssistantReply(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const model = process.env.GEMINI_AI_MODEL?.trim();
  if (!model) {
    throw new Error("GEMINI_AI_MODEL is not configured");
  }

  const stream = await getClient().models.generateContentStream({
    model,
    contents: toGeminiContents(messages),
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      maxOutputTokens: 900,
      temperature: 0.4,
      abortSignal: signal,
    },
  });

  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) yield text;
  }
}
