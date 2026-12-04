import type { Metadata } from "next"
import { cookies } from "next/headers"
import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/DashboardShell"

export const metadata: Metadata = {
  title: "Dashboard — Railway",
  description: "Railway account and operations dashboard.",
}

/**
 * Shared dashboard shell for every role.
 *
 * TODO(security): before launch, resolve the Better Auth session here, redirect
 * unauthenticated visitors to `/login?next=/dashboard`, and enforce the role
 * before rendering. The dashboard is intentionally unprotected while the UI is
 * being built; this layout is the single place the guard should live.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return <DashboardShell defaultOpen={defaultOpen}>{children}</DashboardShell>
}
