import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { getDashboardHome, normalizeDashboardRole } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"

/**
 * Operator route root. `proxy.ts` already refuses other roles, and this layout
 * verifies the role again so a direct request cannot render operator data for
 * another role even if the proxy is bypassed.
 */
export default async function OperatorDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await loadSession()

  if (!session) redirect("/login?next=/dashboard/operator")

  const role = normalizeDashboardRole(session.user.role)
  if (role !== "Operator") redirect(getDashboardHome(role))

  return children
}
