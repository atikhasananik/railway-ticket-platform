import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

/**
 * The Express backend. Auth requests go straight to it, like every other API
 * call in this app; `backend/src/app.ts` allows this origin through CORS and
 * the client sends the session cookie with each request.
 *
 * The additional fields mirror the server-side `user.additionalFields` so the
 * session payload is typed with the platform role and account status.
 */
const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000"

export const authClient = createAuthClient({
  baseURL: backendUrl,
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
