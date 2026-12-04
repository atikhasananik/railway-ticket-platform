import { isAPIError } from "better-auth/api";
import type { NextFunction, Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import { registerSchema } from "./auth.model.ts";
import { auth } from "./auth.service.ts";

type AuthUser = {
  id: string;
  email: string;
  emailVerified?: boolean;
  role?: string | null;
  status?: string | null;
};

function copySetCookieHeaders(source: globalThis.Response, target: Response) {
  const cookies = source.headers.getSetCookie();
  if (cookies.length > 0) target.setHeader("set-cookie", cookies);
}

/**
 * Maps a failed sign-up to the documented error responses. Returns false when
 * the failure is not something this endpoint can map (a server fault).
 */
function sendSignupProblem(
  response: Response,
  statusCode: number,
  code: string,
  message: string,
): boolean {
  if (statusCode === 429) {
    sendProblem(response, 429, "rate_limited", "Too many attempts", {
      detail: "Please wait a moment before trying again.",
    });
    return true;
  }

  if (code.startsWith("USER_ALREADY_EXISTS") || statusCode === 409) {
    sendProblem(response, 409, "email_already_exists", "Email already registered", {
      detail: "Use a different email address or sign in instead.",
      errors: [
        {
          field: "email",
          message: "An account already exists with this email.",
        },
      ],
    });
    return true;
  }

  if (statusCode >= 400 && statusCode < 500) {
    sendProblem(response, 400, "validation_failed", "Check your details", {
      detail: message || "The details you entered are not valid.",
    });
    return true;
  }

  return false;
}

/**
 * `POST /api/v1/auth/register`
 *
 * Creates a Passenger account through Better Auth and returns the documented
 * 201 payload. The role and status are assigned by the server; client-supplied
 * values are rejected by the strict request schema.
 */
export async function register(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  const parsed = registerSchema.safeParse(request.body);

  if (!parsed.success) {
    sendProblem(response, 400, "validation_failed", "Check your details", {
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const authResponse = await auth.api.signUpEmail({
      body: {
        name: parsed.data.fullName ?? parsed.data.email.split("@")[0],
        email: parsed.data.email,
        password: parsed.data.password,
        phone: parsed.data.phone,
        language: parsed.data.language,
      },
      asResponse: true,
    });

    if (!authResponse.ok) {
      const errorBody = (await authResponse.json()) as {
        code?: string;
        message?: string;
      };
      const handled = sendSignupProblem(
        response,
        authResponse.status,
        String(errorBody.code ?? ""),
        String(errorBody.message ?? ""),
      );
      if (!handled) {
        sendProblem(response, 500, "internal_error", "Internal server error");
      }
      return;
    }

    copySetCookieHeaders(authResponse, response);

    const payload = (await authResponse.json()) as { user?: AuthUser };
    const user = payload.user;

    response.status(201).json({
      user: {
        id: user?.id,
        email: user?.email,
        emailVerified: user?.emailVerified ?? false,
        status: user?.status ?? "pendingVerification",
        role: user?.role ?? "Passenger",
      },
    });
  } catch (error) {
    if (!isAPIError(error)) {
      next(error);
      return;
    }

    const handled = sendSignupProblem(
      response,
      error.statusCode ?? 400,
      String(error.body?.code ?? ""),
      String(error.body?.message ?? ""),
    );
    if (!handled) next(error);
  }
}
