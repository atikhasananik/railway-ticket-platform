import type { Response } from "express";
import type { ZodIssue } from "zod";

export type ProblemFieldError = {
  field: string;
  message: string;
};

/**
 * Sends an RFC 7807 `application/problem+json` body, the single error format
 * used by the API (docs/api/09 §0.5).
 */
export function sendProblem(
  response: Response,
  status: number,
  code: string,
  title: string,
  options: { detail?: string; errors?: ProblemFieldError[] } = {},
): void {
  response.status(status).type("application/problem+json").json({
    type: `https://api.railway.example/problems/${code}`,
    title,
    status,
    detail: options.detail ?? title,
    instance: response.req.originalUrl,
    code,
    ...(options.errors ? { errors: options.errors } : {}),
  });
}

/** Sends a `validation_failed` problem with one entry per Zod issue. */
export function sendValidationProblem(
  response: Response,
  issues: ZodIssue[],
  fallbackField = "body",
): void {
  sendProblem(response, 400, "validation_failed", "Check the request", {
    errors: issues.map((issue) => ({
      field: issue.path.join(".") || fallbackField,
      message: issue.message,
    })),
  });
}
