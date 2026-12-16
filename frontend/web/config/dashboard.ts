import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  Banknote,
  Bot,
  CalendarClock,
  CircleHelp,
  CreditCard,
  Gauge,
  History,
  Home,
  LayoutDashboard,
  MapPin,
  RefreshCcw,
  Route,
  Scale,
  Search,
  Settings,
  Ticket,
  TicketCheck,
  TrainFront,
  Truck,
  UserRound,
  Users,
} from "lucide-react"

import type { TabItem } from "@/types/navigation"

import { CHAT_PATH } from "./chat"

export type DashboardRole = "Admin" | "Operator" | "Passenger"

export type DashboardNavItem = {
  label: string
  href: string
  icon: LucideIcon
  /** Match only this path; nested routes keep their own item active. */
  exact?: boolean
}

export type DashboardNavGroup = {
  label: string
  items: DashboardNavItem[]
}

/**
 * Shared assistant entry. The chat route is intentionally reachable by every
 * signed-in role, so it is added to each role's navigation.
 */
const chatNavItem: DashboardNavItem = {
  label: "AI assistant",
  href: CHAT_PATH,
  icon: Bot,
}

/**
 * Back-office navigation. Routes follow the P-24…P-48 page register, moved
 * under `/dashboard/admin` for the role-aware dashboard shell.
 */
const adminNav: DashboardNavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Bookings", href: "/dashboard/admin/bookings", icon: Ticket },
      {
        label: "Payments",
        href: "/dashboard/admin/payments",
        icon: CreditCard,
      },
      { label: "Tickets", href: "/dashboard/admin/tickets", icon: TicketCheck },
      { label: "Refunds", href: "/dashboard/admin/refunds", icon: RefreshCcw },
      {
        label: "Reconciliation",
        href: "/dashboard/admin/reconciliation",
        icon: Scale,
      },
      { label: "Deliveries", href: "/dashboard/admin/deliveries", icon: Truck },
    ],
  },
  {
    label: "Catalogue",
    items: [
      {
        label: "Trains",
        href: "/dashboard/admin/catalogue/trains",
        icon: TrainFront,
      },
      {
        label: "Stations",
        href: "/dashboard/admin/catalogue/stations",
        icon: MapPin,
      },
      {
        label: "Routes",
        href: "/dashboard/admin/catalogue/routes",
        icon: Route,
      },
      {
        label: "Services & schedules",
        href: "/dashboard/admin/catalogue/services",
        icon: CalendarClock,
      },
      { label: "Fares", href: "/dashboard/admin/fares", icon: Banknote },
      { label: "Quotas", href: "/dashboard/admin/quotas", icon: Gauge },
    ],
  },
  {
    label: "People",
    items: [
      {
        label: "Users & roles",
        href: "/dashboard/admin/users",
        icon: Users,
      },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
      { label: "Audit trail", href: "/dashboard/admin/audit", icon: History },
      {
        label: "Settings",
        href: "/dashboard/admin/parameters",
        icon: Settings,
      },
      chatNavItem,
    ],
  },
]

/**
 * Operator navigation is the documented subset: operational destinations only,
 * with no refund queue, catalogue, users, or settings. It lives under its own
 * `/dashboard/operator` route root.
 */
const operatorNav: DashboardNavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard/operator",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Bookings",
        href: "/dashboard/operator/bookings",
        icon: Ticket,
      },
      {
        label: "Tickets",
        href: "/dashboard/operator/tickets",
        icon: TicketCheck,
      },
      {
        label: "Deliveries",
        href: "/dashboard/operator/deliveries",
        icon: Truck,
      },
      {
        label: "Reconciliation",
        href: "/dashboard/operator/reconciliation",
        icon: Scale,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "Reports",
        href: "/dashboard/operator/reports",
        icon: BarChart3,
      },
      {
        label: "Audit trail",
        href: "/dashboard/operator/audit",
        icon: History,
      },
      chatNavItem,
    ],
  },
]

/**
 * Passenger navigation points at the documented account pages (P-17…P-21) and
 * the public search/help routes.
 */
const passengerNav: DashboardNavGroup[] = [
  {
    label: "Account",
    items: [
      {
        label: "Overview",
        href: "/dashboard/passenger",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        label: "My bookings",
        href: "/dashboard/passenger/bookings",
        icon: Ticket,
      },
      {
        label: "Tickets",
        href: "/dashboard/passenger/tickets",
        icon: TicketCheck,
      },
      {
        label: "Payments",
        href: "/dashboard/passenger/payments",
        icon: CreditCard,
      },
    ],
  },
  {
    label: "Travel",
    items: [
      { label: "Search trains", href: "/search", icon: Search },
      { label: "Help", href: "/help", icon: CircleHelp },
      chatNavItem,
    ],
  },
]

export const dashboardNavByRole: Record<DashboardRole, DashboardNavGroup[]> = {
  Admin: adminNav,
  Operator: operatorNav,
  Passenger: passengerNav,
}

/** Unknown or missing roles fall back to the least-privileged navigation. */
export function normalizeDashboardRole(
  role: string | null | undefined
): DashboardRole {
  if (role === "Admin" || role === "Operator") return role
  return "Passenger"
}

export function getDashboardNav(role: string | null | undefined) {
  return dashboardNavByRole[normalizeDashboardRole(role)]
}

/**
 * One route root per role. A signed-in account may only open paths under its
 * own root, so an Admin cannot open passenger or operator pages and an Operator
 * cannot open the Admin console.
 */
const dashboardRoots: Record<DashboardRole, string> = {
  Admin: "/dashboard/admin",
  Operator: "/dashboard/operator",
  Passenger: "/dashboard/passenger",
}

/** The role's landing page: each role has its own route root. */
export function getDashboardHome(role: string | null | undefined) {
  return dashboardRoots[normalizeDashboardRole(role)]
}

/**
 * Mobile bottom-bar tabs for the dashboard shell, mirroring the public bar
 * with role-resolved destinations: the public site, the role's bookings,
 * train search, and the role's dashboard home.
 */
export function getDashboardMobileTabs(
  role: string | null | undefined
): TabItem[] {
  const normalizedRole = normalizeDashboardRole(role)
  const root = dashboardRoots[normalizedRole]

  return [
    { label: "Home", href: "/", icon: Home },
    { label: "Bookings", href: `${root}/bookings`, icon: Ticket },
    { label: "Lookup", href: "/search", icon: Search },
    {
      label: "Account",
      href: getDashboardHome(normalizedRole),
      icon: UserRound,
    },
  ]
}

function isUnderRoot(pathname: string, root: string): boolean {
  return pathname === root || pathname.startsWith(`${root}/`)
}

/**
 * True when `role` may open `pathname` inside the dashboard shell.
 *
 * `/dashboard` itself is shared: it redirects each role to its own route root.
 * The AI assistant route is also intentionally shared for every signed-in
 * role. Every other path belongs to exactly one role, so a direct link is
 * refused and redirected home.
 */
export function canAccessDashboardPath(
  role: string | null | undefined,
  pathname: string
): boolean {
  if (!pathname.startsWith("/dashboard")) return true
  if (pathname === "/dashboard" || pathname === CHAT_PATH) return true

  return isUnderRoot(pathname, getDashboardHome(role))
}

export function isDashboardNavItemActive(
  pathname: string,
  item: DashboardNavItem
) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

/** Resolves the active item and its group for the topbar breadcrumb. */
export function findDashboardNavItem(
  pathname: string,
  nav: DashboardNavGroup[]
): (DashboardNavItem & { group: string }) | null {
  for (const group of nav) {
    const item = group.items.find((entry) =>
      isDashboardNavItemActive(pathname, entry)
    )
    if (item) return { ...item, group: group.label }
  }

  return null
}
