import { redirect } from "next/navigation"

import { AccountOverview } from "@/components/account/AccountOverview"
import { AccountErrorState } from "@/components/account/AccountStates"
import { getDashboardHome, normalizeDashboardRole } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"
import { loadAccountBookings } from "@/lib/account/server"

/**
 * Passenger dashboard root. Staff are sent to their own route root.
 */
export default async function DashboardPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard/passenger")

  if (normalizeDashboardRole(session.user.role) !== "Passenger") {
    redirect(getDashboardHome(session.user.role))
  }

  const result = await loadAccountBookings()
  if (result.error) return <AccountErrorState error={result.error} />

  return <AccountOverview name={session.user.name} bookings={result.bookings} />
}
