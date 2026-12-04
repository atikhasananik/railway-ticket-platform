import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";

import { client, db } from "../../config/db.ts";

const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

/**
 * Better Auth instance for the Railway platform.
 *
 * Collections follow the design baseline (`users`, `sessions`, `accounts`,
 * `verifications`) through the plural adapter option. Accounts are always
 * created as `Passenger` in `pendingVerification`; the role is never accepted
 * from the client and can only be changed by an Admin through the users module.
 */
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:5000",
  basePath: "/api/v1/auth",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [frontendOrigin],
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
  },
});
