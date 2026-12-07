import { cookies } from "next/headers"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/** Minimal purchaser identity used to prefill the passenger form. */
export type PurchaserIdentity = {
  name: string
  email: string
}

/**
 * Reads the signed-in purchaser from the Better Auth session on the server.
 * Returns `null` for guests or when the auth service is unavailable; the form
 * simply starts blank.
 */
export async function loadPurchaser(): Promise<PurchaserIdentity | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()
  if (!cookie) return null

  try {
    const response = await fetch(`${backendOrigin}/api/v1/auth/get-session`, {
      headers: {
        accept: "application/json",
        cookie,
      },
      cache: "no-store",
    })

    if (!response.ok) return null

    const body = (await response.json().catch(() => null)) as {
      user?: { name?: unknown; email?: unknown }
    } | null

    const name = typeof body?.user?.name === "string" ? body.user.name : ""
    const email = typeof body?.user?.email === "string" ? body.user.email : ""
    if (!name && !email) return null

    return { name, email }
  } catch {
    return null
  }
}
