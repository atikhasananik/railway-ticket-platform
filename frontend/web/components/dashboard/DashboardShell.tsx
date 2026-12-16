"use client"

import { ArrowUpRight, Bell, ChevronRight, Search } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { CSSProperties, ReactNode } from "react"

import { DashboardNav } from "@/components/dashboard/DashboardNav"
import { DashboardUser } from "@/components/dashboard/DashboardUser"
import { MobileTabBar } from "@/components/layout/MobileTabBar"
import { BrandMark } from "@/components/shared/BrandMark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  findDashboardNavItem,
  getDashboardHome,
  getDashboardMobileTabs,
  getDashboardNav,
  type DashboardRole,
} from "@/config/dashboard"

const sidebarStyle = {
  "--sidebar-width": "16.5rem",
  "--sidebar-width-icon": "4.5rem",
} as CSSProperties

/**
 * Role-aware dashboard shell. The shadcn sidebar owns the open/closed state,
 * the desktop icon rail, and the mobile drawer; this component supplies the
 * navigation for the signed-in role and the sticky topbar.
 */
export function DashboardShell({
  defaultOpen,
  role,
  children,
}: {
  defaultOpen: boolean
  /** Role verified by the dashboard layout from the server session. */
  role: DashboardRole
  children: ReactNode
}) {
  const pathname = usePathname()
  const nav = getDashboardNav(role)
  const current = findDashboardNavItem(pathname, nav)
  const homeHref = getDashboardHome(role)
  const isBackOffice = role !== "Passenger"

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen} style={sidebarStyle}>
        <Sidebar collapsible="icon">
          <SidebarHeader className="border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <SidebarMenu className="min-w-0 flex-1">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    size="lg"
                    render={<Link href={homeHref} />}
                    tooltip={
                      isBackOffice ? "Railway operations" : "Railway account"
                    }
                    className="group-data-[collapsible=icon]:mx-auto"
                  >
                    <BrandMark size="sm" />
                    <span className="flex min-w-0 flex-col leading-none group-data-[collapsible=icon]:hidden">
                      <span className="font-headline text-lg font-medium tracking-tight text-navy">
                        RAILWAY
                      </span>
                      <span className="mt-1 font-label text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                        {isBackOffice ? "Operations" : "Account"}
                      </span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <SidebarTrigger className="md:hidden" />
            </div>
          </SidebarHeader>

          <SidebarContent>
            <DashboardNav nav={nav} pathname={pathname} />
          </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border">
            <DashboardUser />
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="h-6" />

              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 items-center gap-1.5 font-label text-label-md"
              >
                {current ? (
                  <>
                    <span className="hidden text-muted-foreground sm:inline">
                      {current.group}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="hidden size-3.5 shrink-0 text-muted-foreground sm:block"
                    />
                    <span
                      aria-current="page"
                      className="truncate font-semibold text-foreground"
                    >
                      {current.label}
                    </span>
                  </>
                ) : (
                  <span className="truncate font-semibold text-foreground">
                    Dashboard
                  </span>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <form
                role="search"
                action={isBackOffice ? `${homeHref}/bookings` : "/search"}
                className="relative hidden md:block"
              >
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  name="q"
                  aria-label={
                    isBackOffice ? "Search booking reference" : "Search trains"
                  }
                  placeholder={
                    isBackOffice ? "Search reference…" : "Search trains…"
                  }
                  className="h-9 w-48 bg-background pl-8 lg:w-60"
                />
              </form>

              <Badge
                variant="outline"
                className="hidden border-amber/40 bg-warning-surface font-label text-label-sm text-on-warning-surface sm:inline-flex"
              >
                Staging
              </Badge>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative"
              >
                <Bell aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-amber ring-2 ring-surface"
                />
              </Button>

              <Link
                href="/"
                className="hidden min-h-9 items-center gap-1 rounded-md px-2 font-label text-label-md text-muted-foreground transition-colors duration-150 hover:bg-surface-subtle hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none lg:inline-flex"
              >
                <ArrowUpRight aria-hidden="true" className="size-4" />
                Back to site
              </Link>
            </div>
          </header>

          <div className="flex-1 px-4 pt-6 pb-[calc(5rem_+_env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 md:pb-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
      <MobileTabBar tabs={getDashboardMobileTabs(role)} />
    </TooltipProvider>
  )
}
