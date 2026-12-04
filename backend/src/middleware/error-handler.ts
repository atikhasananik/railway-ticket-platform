import type { ErrorRequestHandler } from "express";

import { sendProblem } from "../lib/problem.ts";

/**
 * Global error middleware. Controllers delegate unexpected failures here so
 * every error is returned as RFC 7807 without leaking a stack trace.
 */
export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  console.error(`[${request.method} ${request.originalUrl}]`, error);

  if (response.headersSent) {
    next(error);
    return;
  }

  sendProblem(response, 500, "internal_error", "Internal server error");
};
