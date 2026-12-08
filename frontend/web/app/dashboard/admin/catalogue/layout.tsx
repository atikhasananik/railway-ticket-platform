import type { ReactNode } from "react"

import { requireAdminSession } from "@/lib/auth-server"

/** Catalogue editing is Admin-only; Operators are sent to their dashboard. */
export default async function CatalogueLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireAdminSession()
  return children
}
