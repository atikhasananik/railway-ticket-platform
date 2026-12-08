import type { ReactNode } from "react"

import { requireAdminSession } from "@/lib/auth-server"

/** User and role management is Admin-only. */
export default async function UsersLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireAdminSession()
  return children
}
