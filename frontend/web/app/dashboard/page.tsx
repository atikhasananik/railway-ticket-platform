import { redirect } from "next/navigation"

/**
 * Dashboard entry point. The admin dashboard is the only built dashboard page
 * for now; role-specific landing pages can replace this redirect later.
 * redirect to the /dashboard/[session role] !importent
 */


export default async function DashboardPage() {
  redirect("/dashboard/admin")
}
