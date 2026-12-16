import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, betterAuth } from "better-auth";
import { ObjectId } from "mongodb";

import { client, db } from "../../config/db.ts";
import { env } from "../../config/env.ts";

const frontendOrigin = env.FRONTEND_ORIGIN;

const objectIdPattern = /^[a-f0-9]{24}$/i;

/**
 * Blocks sign-in for accounts an Admin has locked or disabled. Sessions are
 * revoked when the status changes, and this hook stops the account from
 * obtaining a new session until it is active again.
 */
async function rejectInactiveAccount(userId: unknown): Promise<void> {
  const id = String(userId ?? "");
  if (!objectIdPattern.test(id)) return;

  const account = await db.collection("users").findOne(
    { _id: new ObjectId(id) },
    { projection: { status: 1 } },
  );

  if (account?.status === "locked" || account?.status === "disabled") {
    throw new APIError(403, {
      message:
        account.status === "locked"
          ? "This account is locked. Contact an administrator."
          : "This account is disabled. Contact an administrator.",
      code: "ACCOUNT_NOT_ACTIVE",
    });
  }
}

/**
 * Better Auth instance for the Railway platform.
 *
 * Collections follow the design baseline (`users`, `sessions`, `accounts`,
 * `verifications`) through the plural adapter option. Accounts are always
 * created as `Passenger` in `pendingVerification`; the role is never accepted
 * from the client and can only be changed by an Admin through the users module.
 */
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  basePath: "/api/v1/auth",
  secret: env.BETTER_AUTH_SECRET,
  // Production origin stays exact-match (`FRONTEND_ORIGIN`). The preview
  // pattern is scoped to this frontend project + Vercel team slug so the
  // per-deployment preview hosts (`<project>-<hash>-<team>.vercel.app`)
  // pass the origin check; do not broaden it to `*.vercel.app`.
  trustedOrigins: [frontendOrigin, env.FRONTEND_PREVIEW_ORIGIN_PATTERN].filter(
    (origin): origin is string => Boolean(origin),
  ),
  database: mongodbAdapter(db, {
    client,
    usePlural: true,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 20,
    // Session lookups are read-only and the dashboard makes one or two per
    // request; throttling them only logs legitimate users out with "Too many
    // requests". Give the session endpoint its own generous budget.
    customRules: {
      "/get-session": { window: 60, max: 300 },
    },
  },
  user: {
    additionalFields: {
      phone: { type: "string", required: false },
      language: { type: "string", required: false, defaultValue: "en" },
      role: {
        type: "string",
        required: false,
        defaultValue: "Passenger",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "pendingVerification",
        input: false,
      },
      emailNormalized: { type: "string", required: false, input: false },
      emailVerifiedAt: { type: "date", required: false, input: false },
      lastLoginAt: { type: "date", required: false, input: false },
      schemaVersion: {
        type: "number",
        required: false,
        defaultValue: 1,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "Passenger",
            status: "pendingVerification",
            emailNormalized: String(user.email ?? "").toLowerCase(),
            emailVerifiedAt: user.emailVerified ? new Date() : null,
            schemaVersion: 1,
          },
        }),
      },
    },
    session: {
      create: {
        before: async (session) => {
          await rejectInactiveAccount(session.userId);
        },
      },
    },
  },
});
