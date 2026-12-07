import type { ReactNode } from "react"

import { PageTransition } from "@/components/animations/PageTransition"

/** Page-content entrance inside the public shell; header and footer persist. */
export default function PublicRouteTemplate({
  children,
}: {
  children: ReactNode
}) {
  return <PageTransition>{children}</PageTransition>
}
