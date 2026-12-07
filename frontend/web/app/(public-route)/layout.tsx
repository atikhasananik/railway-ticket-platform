import type { ReactNode } from "react"

import { MobileTabBar } from "@/components/layout/MobileTabBar"
import { SiteFooter } from "@/components/layout/SiteFooter"
import { SiteHeader } from "@/components/layout/SiteHeader"

/**
 * Public site shell. Every passenger-facing route lives under this group so
 * the header, footer, and mobile tab bar render together, while `(auth)` and
 * `dashboard` keep their own shells.
 */
export default function PublicRouteLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col pb-16 md:pb-0">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <MobileTabBar />
    </div>
  )
}
