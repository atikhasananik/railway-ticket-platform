import type { NextFunction, Request, Response } from "express";

import { sendProblem } from "../lib/problem.ts";

const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;

const attempts = new Map<string, { count: number; resetAt: number }>();

/**
 * In-memory throttle for public sign-up attempts. Better Auth rate-limits its
 * own endpoints; the documented `/register` route calls the auth API directly,
 * so it needs the same protection to honour the 429 contract.
 */
export function registerRateLimit(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const key = request.ip ?? "unknown";
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (entry.count >= MAX_ATTEMPTS) {
    sendProblem(response, 429, "rate_limited", "Too many attempts", {
      detail: "Wait a minute, then try again.",
    });
    return;
  }

  entry.count += 1;
  next();
}
