import type { Metadata } from "next"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { normalizeDashboardRole } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "Dashboard — Railway",
  description: "Railway account and operations dashboard.",
}

/**
 * Shared dashboard shell for every back-office role.
 *
 * `proxy.ts` performs the fast redirect check; this layout verifies the
 * session again against Better Auth and is the server-side guard every
 * dashboard page renders behind. The verified role selects the sidebar
 * sections, so an Admin, Operator, or Passenger never sees another role's
 * navigation.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const [session, cookieStore] = await Promise.all([loadSession(), cookies()])

  if (!session) redirect("/login?next=/dashboard")

  const role = normalizeDashboardRole(session.user.role)
  if (role === "Passenger") redirect("/")

  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <DashboardShell defaultOpen={defaultOpen} role={role}>
      {children}
    </DashboardShell>
  )
}
