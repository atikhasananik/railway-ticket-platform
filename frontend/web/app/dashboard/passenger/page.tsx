import { redirect } from "next/navigation"

import { AccountOverview } from "@/components/account/AccountOverview"
import { AccountErrorState } from "@/components/account/AccountStates"
import { normalizeDashboardRole } from "@/config/dashboard"
import { loadSession } from "@/lib/auth-server"
import { loadAccountBookings } from "@/lib/account/server"

/**
 * Dashboard entry point. Staff continue to the operations dashboard; a
 * Passenger sees their own overview here.
 */
export default async function DashboardPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard/passenger")

  if (normalizeDashboardRole(session.user.role) !== "Passenger") {
    redirect("/dashboard/admin")
  }

  const result = await loadAccountBookings()
  if (result.error) return <AccountErrorState error={result.error} />

  return <AccountOverview name={session.user.name} bookings={result.bookings} />
}
