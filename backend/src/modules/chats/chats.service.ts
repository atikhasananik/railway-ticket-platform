import { GoogleGenAI, type Content } from "@google/genai";

import { SYSTEM_INSTRUCTION } from "./chats.prompt.ts";
import { env } from "../../config/env.ts";
import type { ChatMessage } from "./chats.model.ts";

/**
 * Created on first use so a missing or invalid key cannot crash module load
 * (and therefore the whole API) at startup.
 */
let client: GoogleGenAI | null = null;

/** True only when both values the Gemini SDK needs are present. */
export function isAssistantConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY && env.GEMINI_AI_MODEL);
}

function getClient(): GoogleGenAI {
  if (client) return client;

  const apiKey = env.GEMINI_API_KEY;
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

/** One retry (2 attempts total) absorbs a normal demand spike; more only delays a real outage. */
const MAX_ATTEMPTS = 2;

/**
 * Provider-hang watchdog: an attempt that yields no first token within this
 * window is aborted and retried. The provider can open the stream and then
 * go silent — no chunk, no error — which no status-based retry can catch.
 */
const FIRST_TOKEN_TIMEOUT_MS = 15_000;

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
 *
 * A first-token watchdog covers the provider hanging silently (stream open,
 * no chunk, no error): after FIRST_TOKEN_TIMEOUT_MS the attempt is aborted,
 * retried once, and only then surfaces as an error frame — within ~30s worst
 * case instead of hanging until the platform timeout.
 */
export async function* streamAssistantReply(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const model = env.GEMINI_AI_MODEL;
  if (!model) {
    throw new Error("GEMINI_AI_MODEL is not configured");
  }

  const contents = toGeminiContents(messages);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let emitted = false;
    let timedOut = false;

    // Per-attempt controller: the watchdog aborts it on a silent hang, and
    // the outer signal forwards a passenger disconnect to it.
    const attemptController = new AbortController();
    const onOuterAbort = (): void => {
      attemptController.abort();
    };
    if (signal.aborted) {
      attemptController.abort();
    } else {
      signal.addEventListener("abort", onOuterAbort, { once: true });
    }

    const timer = setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, FIRST_TOKEN_TIMEOUT_MS);

    try {
      const stream = await getClient().models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          maxOutputTokens: 300,
          temperature: 0.4,
          thinkingConfig: { thinkingBudget: 0 },
          abortSignal: attemptController.signal,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (!text) continue;
        emitted = true;
        // First token arrived: the watchdog no longer applies to a
        // slow-but-progressing stream. Clear before yield so a chunk
        // landing exactly on the deadline still wins.
        clearTimeout(timer);
        yield text;
      }

      return;
    } catch (error) {
      const status = (error as { status?: number }).status;
      const retryable = isRetryable(error) || (timedOut && !emitted);

      if (emitted || attempt === MAX_ATTEMPTS || signal.aborted || !retryable) {
        throw error;
      }

      if (timedOut && !emitted) {
        console.warn(
          `[chats] provider attempt ${attempt} timed out after ${FIRST_TOKEN_TIMEOUT_MS}ms; retrying`,
        );
      } else {
        console.warn(
          `[chats] provider attempt ${attempt} failed with ${status}; retrying`,
        );
      }
      await wait(attempt * 250, signal);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", onOuterAbort);
    }
  }
}
