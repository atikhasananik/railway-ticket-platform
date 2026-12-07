import type { ReactNode } from "react"

import { PageTransition } from "@/components/animations/PageTransition"

/** Dashboard content entrance; the sidebar shell stays mounted. */
export default function DashboardTemplate({
  children,
}: {
  children: ReactNode
}) {
  return <PageTransition>{children}</PageTransition>
}
