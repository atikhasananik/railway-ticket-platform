import type { NextFunction, Request, Response } from "express";

import { sendProblem, sendValidationProblem } from "../../lib/problem.ts";
import { requireUser } from "../../lib/require-user.ts";
import { chatRequestSchema } from "./chats.model.ts";
import {
  isAssistantConfigured,
  streamAssistantReply,
} from "./chats.service.ts";

/** Writes one server-sent event frame in the shape the frontend parses. */
function writeEvent(response: Response, event: Record<string, unknown>): void {
  response.write(`data: ${JSON.stringify(event)}\n\n`);
}

/**
 * `POST /api/v1/chats` — the dashboard assistant (P-24 help surface).
 *
 * Validation, authentication, and configuration checks happen before the SSE
 * headers so they can use the normal RFC 7807 helpers. Once the stream is open
 * every failure becomes an SSE `error` frame: a late JSON body would corrupt
 * the event stream.
 */
export async function createChat(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await requireUser(
      request,
      response,
      "Sign in to chat with the assistant.",
    );
    if (!user) return;

    const parsed = chatRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationProblem(response, parsed.error.issues);
      return;
    }

    if (!isAssistantConfigured()) {
      sendProblem(
        response,
        503,
        "assistant_unavailable",
        "Assistant unavailable",
        {
          detail:
            "The assistant is not available right now. Please try again later.",
        },
      );
      return;
    }

    const controller = new AbortController();
    const abortOnClose = (): void => {
      // A normal end also fires "close"; only abort when the client left early.
      if (!response.writableEnded) controller.abort();
    };

    response.status(200);
    response.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    response.flushHeaders();

    response.on("close", abortOnClose);

    try {
      for await (const text of streamAssistantReply(
        parsed.data.messages,
        controller.signal,
      )) {
        if (controller.signal.aborted || response.writableEnded) break;
        writeEvent(response, { type: "delta", text });
      }

      if (!controller.signal.aborted && !response.writableEnded) {
        writeEvent(response, { type: "done" });
      }
    } catch (error) {
      // Provider errors can contain request URLs and key fragments, so log
      // them server-side only and give the browser a generic message.
      console.error("[POST /api/v1/chats] assistant stream failed", error);

      if (!controller.signal.aborted && !response.writableEnded) {
        writeEvent(response, {
          type: "error",
          message: "The assistant is busy right now. Please try again in a moment.",
        });
      }
    } finally {
      response.off("close", abortOnClose);
      if (!response.writableEnded) response.end();
    }
  } catch (error) {
    // The stream may already be open; in that case closing it is the only
    // valid response, otherwise delegate to the RFC 7807 error middleware.
    if (response.headersSent) {
      console.error("[POST /api/v1/chats] chat failed after headers", error);
      if (!response.writableEnded) response.end();
      return;
    }

    next(error);
  }
}
