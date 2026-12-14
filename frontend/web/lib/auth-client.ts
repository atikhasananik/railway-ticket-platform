import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

/**
 * Auth requests go through this app's same-origin proxy
 * (`app/api/v1/[...path]/route.ts`), exactly like every other API call. With no
 * `baseURL`, the client resolves the current origin at request time, so the
 * session cookie is first-party and works in production without CORS or a
 * shared cookie domain.
 *
 * The additional fields mirror the server-side `user.additionalFields` so the
 * session payload is typed with the platform role and account status.
 */
export const authClient = createAuthClient({
  basePath: "/api/v1/auth",
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        status: { type: "string" },
        phone: { type: "string", required: false },
        language: { type: "string", required: false },
      },
    }),
  ],
})
