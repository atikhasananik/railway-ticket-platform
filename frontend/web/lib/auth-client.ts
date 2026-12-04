import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

/**
 * Browser-side Better Auth client. Auth requests stay on this origin and are
 * forwarded to the Express API by `app/api/v1/auth/[...all]/route.ts`, so the
 * session cookie is set for the web app rather than cross-site.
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
