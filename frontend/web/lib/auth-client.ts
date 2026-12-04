import { createAuthClient } from "better-auth/react"

/**
 * Browser-side Better Auth client. Auth requests stay on this origin and are
 * forwarded to the Express API by `app/api/v1/auth/[...all]/route.ts`, so the
 * session cookie is set for the web app rather than cross-site.
 */
export const authClient = createAuthClient({
  basePath: "/api/v1/auth",
})
