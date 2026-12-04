import { type NextFunction, type Request, type Response, Router } from "express";

import { registerRateLimit } from "../../middleware/rate-limit.ts";
import { register } from "./auth.controller.ts";
import { auth } from "./auth.service.ts";

/**
 * Auth router. Documented endpoints (`/register`) are handled explicitly;
 * every other Better Auth operation is bridged from Express to Better Auth's
 * Fetch handler at the same public path (`/api/v1/auth/*`).
 */
export const authRouter = Router();

authRouter.post("/register", registerRateLimit, register);

async function dispatchAuth(request: Request, response: Response): Promise<void> {
  const url = new URL(request.originalUrl, "http://localhost");

  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (value === undefined) continue;
    headers.set(key, Array.isArray(value) ? value.join(", ") : value);
  }
  // The JSON body below is re-serialised, so any original length is stale.
  headers.delete("content-length");

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const authRequest = new Request(url, {
    method: request.method,
    headers,
    body: hasBody ? JSON.stringify(request.body ?? {}) : undefined,
  });

  const authResponse = await auth.handler(authRequest);

  response.status(authResponse.status);
  authResponse.headers.forEach((value, key) => {
    if (key === "set-cookie") return;
    response.setHeader(key, value);
  });

  const cookies = authResponse.headers.getSetCookie();
  if (cookies.length > 0) response.setHeader("set-cookie", cookies);

  const body = await authResponse.text();
  if (body.length > 0) {
    response.send(body);
  } else {
    response.end();
  }
}

authRouter.use(
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      await dispatchAuth(request, response);
    } catch (error) {
      next(error);
    }
  },
);
