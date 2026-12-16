import { SYSTEM_INSTRUCTION } from "./chats.prompt.ts";
import { env } from "../../config/env.ts";
import type { ChatMessage } from "./chats.model.ts";

/** Groq chat-completions endpoint (OpenAI-compatible). */
const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions";

/** True only when the Groq API key the assistant needs is present. */
export function isAssistantConfigured(): boolean {
  return Boolean(env.GROK_API_KEY);
}

function getApiKey(): string {
  const apiKey = env.GROK_API_KEY;
  if (!apiKey) {
    throw new Error("GROK_API_KEY is not configured");
  }
  return apiKey;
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

/**
 * Builds the status-carrying error the retry logic keys on. The provider's
 * own message is included (truncated) when the error body parses; headers,
 * the API key, and credentials never reach the message.
 */
function toProviderError(status: number, bodyText: string): Error {
  let detail = "";
  try {
    const parsed = JSON.parse(bodyText) as {
      error?: unknown;
      message?: unknown;
    };
    // Groq returns `{"error": "..."}` (string) or `{"error": {"message": "..."}}`.
    let candidate: unknown;
    if (typeof parsed?.error === "string") {
      candidate = parsed.error;
    } else if (
      typeof parsed?.error === "object" &&
      parsed.error !== null &&
      "message" in parsed.error
    ) {
      candidate = (parsed.error as { message?: unknown }).message;
    } else {
      candidate = parsed?.message;
    }
    if (typeof candidate === "string" && candidate.trim() !== "") {
      detail = candidate.replace(/\s+/g, " ").trim().slice(0, 200);
    }
  } catch {
    // Unparseable body: fall back to the generic message below.
  }

  const message = detail
    ? `Groq request failed with status ${status}: ${detail}`
    : `Groq request failed with status ${status}`;
  return Object.assign(new Error(message), { status });
}

/** Extracts the streamed text from one parsed SSE payload, if it has any. */
function deltaContent(payload: unknown): string | null {
  const content = (
    payload as {
      choices?: Array<{ delta?: { content?: unknown } }>;
    } | null
  )?.choices?.[0]?.delta?.content;
  return typeof content === "string" && content !== "" ? content : null;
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
 * The provider answers 429/5xx in short spikes, so a transient failure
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
  const apiMessages = [
    { role: "system", content: SYSTEM_INSTRUCTION },
    ...messages.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  ];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let emitted = false;
    let timedOut = false;
    let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;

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
      const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getApiKey()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.GROK_MODEL,
          stream: true,
          messages: apiMessages,
          max_tokens: 300,
          temperature: 0.4,
        }),
        signal: attemptController.signal,
      });

      if (!response.ok) {
        const bodyText = (await response.text()).slice(0, 4096);
        throw toProviderError(response.status, bodyText);
      }

      if (!response.body) {
        throw new Error("Groq response had no body");
      }

      reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex = buffer.indexOf("\n");
        while (newlineIndex !== -1) {
          const line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          const trimmed = line.trim();
          if (trimmed.startsWith("data:")) {
            const data = trimmed.slice("data:".length).trim();
            if (data === "[DONE]") {
              streamDone = true;
              break;
            }
            if (data !== "") {
              let text: string | null = null;
              try {
                text = deltaContent(JSON.parse(data) as unknown);
              } catch {
                // Malformed SSE line: skip it and keep streaming.
              }
              if (text !== null) {
                emitted = true;
                // First token arrived: the watchdog no longer applies to a
                // slow-but-progressing stream. Clear before yield so a chunk
                // landing exactly on the deadline still wins.
                clearTimeout(timer);
                yield text;
              }
            }
          }

          newlineIndex = buffer.indexOf("\n");
        }
      }

      // Flush any partial line left without a trailing newline.
      if (!streamDone) {
        buffer += decoder.decode();
        const trimmed = buffer.trim();
        if (trimmed.startsWith("data:")) {
          const data = trimmed.slice("data:".length).trim();
          if (data !== "" && data !== "[DONE]") {
            let text: string | null = null;
            try {
              text = deltaContent(JSON.parse(data) as unknown);
            } catch {
              // Malformed SSE line: skip it.
            }
            if (text !== null) {
              emitted = true;
              clearTimeout(timer);
              yield text;
            }
          }
        }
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
      try {
        reader?.releaseLock();
      } catch {
        // Reader already released or errored; nothing to clean up.
      }
    }
  }
}
