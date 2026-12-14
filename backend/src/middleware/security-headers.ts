import type { NextFunction, Request, Response } from "express";

/**
 * Response hardening for a JSON API.
 *
 * The API never renders HTML, so the policy can be the strict "nothing may
 * load" form: no scripts, no framing, no base URL. HSTS is only sent over a
 * secure connection, so local http development keeps working.
 */
export function securityHeaders(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  response.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  response.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );
  // Responses carry session cookies and personal data; no cache may store it.
  response.setHeader("Cache-Control", "no-store");

  if (request.secure) {
    response.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }

  next();
}
