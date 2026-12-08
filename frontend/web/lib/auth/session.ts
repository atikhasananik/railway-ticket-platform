/**
 * Server-side session lookup shared by Next layouts, pages, and `proxy.ts`.
 *
 * Better Auth owns the session, so the browser's first-party cookie is
 * forwarded to the Express API instead of being decoded locally. That keeps the
 * check authoritative and lets an expired or revoked session fail closed.
 */

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
  status: string
}

export type ServerSession = {
  user: SessionUser
}

/**
 * Returns the signed-in user for a raw `Cookie` header, or `null` when the
 * cookie is missing, expired, invalid, or the auth service is unreachable.
 */
export async function fetchSession(
  cookie: string
): Promise<ServerSession | null> {
  if (!cookie) return null

  try {
    const response = await fetch(`${backendOrigin}/api/v1/auth/get-session`, {
      headers: { accept: "application/json", cookie },
      cache: "no-store",
    })

    if (!response.ok) return null

    const body = (await response.json().catch(() => null)) as {
      user?: Record<string, unknown>
    } | null
    const user = body?.user

    const id = typeof user?.id === "string" ? user.id : ""
    const email = typeof user?.email === "string" ? user.email : ""
    if (!id || !email) return null

    return {
      user: {
        id,
        name: typeof user?.name === "string" ? user.name : "",
        email,
        role: typeof user?.role === "string" ? user.role : "Passenger",
        status: typeof user?.status === "string" ? user.status : "",
      },
    }
  } catch {
    return null
  }
}
