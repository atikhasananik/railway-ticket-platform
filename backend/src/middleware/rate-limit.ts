import type { NextFunction, Request, Response } from "express";

import { sendProblem } from "../lib/problem.ts";

type RateLimitOptions = {
  windowMs: number;
  max: number;
  detail: string;
};

function createLimiter(options: RateLimitOptions) {
  // Each limiter has its own buckets: a registration attempt must not eat
  // into the budget of a seat-hold creation, and vice versa.
  const attempts = new Map<string, { count: number; resetAt: number }>();

  return function rateLimiter(
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    const key = request.ip ?? "unknown";
    const now = Date.now();
    const entry = attempts.get(key);

    if (!entry || entry.resetAt <= now) {
      // Expired buckets are dropped so the map cannot grow forever.
      if (attempts.size > 1000) {
        for (const [bucketKey, bucket] of attempts) {
          if (bucket.resetAt <= now) attempts.delete(bucketKey);
        }
      }
      attempts.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (entry.count >= options.max) {
      // The API contract (09 §0.5) requires a Retry-After header on 429.
      const retryAfter = Math.max(
        1,
        Math.ceil((entry.resetAt - now) / 1000),
      );
      response.setHeader("Retry-After", String(retryAfter));
      sendProblem(response, 429, "rate_limited", "Too many attempts", {
        detail: options.detail,
      });
      return;
    }

    entry.count += 1;
    next();
  };
}

/**
 * Builds a fixed-window limiter keyed by the client IP.
 *
 * The policy values are the ones the API already ships (see `/register`):
 * 10 attempts per 60 seconds. They are not baselined yet (DQ-18, F-02), so
 * treat this as provisional and change the numbers in one place.
 */
export function createRateLimiter(options: RateLimitOptions) {
  return createLimiter(options);
}

const registerPolicy = {
  windowMs: 60_000,
  max: 10,
  detail: "Wait a minute, then try again.",
};

/**
 * In-memory throttle for public sign-up attempts. Better Auth rate-limits its
 * own endpoints; the documented `/register` route calls the auth API directly,
 * so it needs the same protection to honour the 429 contract.
 */
export const registerRateLimit = createRateLimiter(registerPolicy);

/**
 * Same policy, used for seat-hold creation: a single source cannot reserve
 * the whole inventory with free, short-lived holds in a loop (NFR-22).
 */
export const holdCreateRateLimit = createRateLimiter(registerPolicy);
