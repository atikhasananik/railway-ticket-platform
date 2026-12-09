import { redirect } from "next/navigation"

import { getDashboardHome } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"

/**
 * Dashboard entry point. The verified session role chooses the route root:
 * `/dashboard/passenger` for a Passenger, `/dashboard/admin` for staff.
 */
export default async function DashboardEntryPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard")

  redirect(getDashboardHome(session.user.role))
}
