import { redirect } from "next/navigation"

import { getDashboardHome, normalizeDashboardRole } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"

/**
 * Dashboard entry point. The verified role chooses the landing page: Admin and
 * Operator share the back-office dashboard, while a Passenger is sent to the
 * public site until the account pages exist.
 */
export default async function DashboardPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard")

  const role = normalizeDashboardRole(session.user.role)
  if (role === "Passenger") redirect("/")

  redirect(getDashboardHome(role))
}
