import { GoogleGenAI, type Content } from "@google/genai";

import { SYSTEM_INSTRUCTION } from "./chats.prompt.ts";
import type { ChatMessage } from "./chats.model.ts";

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

/** Provider statuses that mean "try again", not "this request is wrong". */
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

/** One retry absorbs a normal demand spike; more only delays a real outage. */
const MAX_ATTEMPTS = 3;

function isRetryable(error: unknown): boolean {
  const status = (error as { status?: number }).status;
  return typeof status === "number" && RETRYABLE_STATUS.has(status);
}

/** Backoff that rejects immediately when the passenger stops the reply. */
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error("aborted"));
      return;
    }

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    function onAbort(): void {
      clearTimeout(timer);
      reject(new Error("aborted"));
    }

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Streams the assistant reply as plain text deltas. `signal` aborts the
 * upstream request when the passenger closes the browser connection.
 *
 * Gemini answers 503 "high demand" in short spikes, so a transient failure
 * before the first token is retried instead of being shown to the passenger.
 * Once a token has been sent the reply cannot be replayed without duplicating
 * text, so late failures surface as an error frame.
 */
export async function* streamAssistantReply(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const model = process.env.GEMINI_AI_MODEL?.trim();
  if (!model) {
    throw new Error("GEMINI_AI_MODEL is not configured");
  }

  const contents = toGeminiContents(messages);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let emitted = false;

    try {
      const stream = await getClient().models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          maxOutputTokens: 900,
          temperature: 0.4,
          abortSignal: signal,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (!text) continue;
        emitted = true;
        yield text;
      }

      return;
    } catch (error) {
      const status = (error as { status?: number }).status;

      if (
        emitted ||
        attempt === MAX_ATTEMPTS ||
        signal.aborted ||
        !isRetryable(error)
      ) {
        throw error;
      }

      console.warn(
        `[chats] provider attempt ${attempt} failed with ${status}; retrying`,
      );
      await wait(attempt * 700, signal);
    }
  }
}
