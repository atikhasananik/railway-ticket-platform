import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { getDashboardHome } from "@/config/dashboard"
import { fetchSession, type ServerSession } from "./auth/session"

export type { ServerSession }

/** Minimal purchaser identity used to prefill the passenger form. */
export type PurchaserIdentity = {
  name: string
  email: string
}

/**
 * Reads the signed-in session from the Better Auth service using the current
 * request cookie. Cached per request so layouts and pages share one lookup.
 */
export const loadSession = cache(async (): Promise<ServerSession | null> => {
  const cookieStore = await cookies()
  return fetchSession(cookieStore.toString())
})

/**
 * Server-side guard for Admin-only dashboard sections. Redirects guests to
 * sign in and any other signed-in role to its own dashboard root. The proxy
 * already enforces this, but the layout guard keeps the page safe if the proxy
 * is bypassed.
 */
export async function requireAdminSession(): Promise<ServerSession> {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard")
  if (session.user.role !== "Admin") {
    redirect(getDashboardHome(session.user.role))
  }
  return session
}

/**
 * Reads the signed-in purchaser from the Better Auth session on the server.
 * Returns `null` for guests or when the auth service is unavailable; the form
 * simply starts blank.
 */
export async function loadPurchaser(): Promise<PurchaserIdentity | null> {
  const session = await loadSession()
  if (!session) return null

  const { name, email } = session.user
  if (!name && !email) return null

  return { name, email }
}
