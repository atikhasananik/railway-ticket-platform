import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  Banknote,
  CalendarClock,
  CircleHelp,
  CreditCard,
  Gauge,
  History,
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
  Users,
} from "lucide-react"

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
    ],
  },
]

/**
 * Operator navigation is the documented subset: operational destinations only,
 * with no refund queue, catalogue, users, or settings.
 */
const operatorNav: DashboardNavGroup[] = [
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
      { label: "Tickets", href: "/dashboard/admin/tickets", icon: TicketCheck },
      { label: "Deliveries", href: "/dashboard/admin/deliveries", icon: Truck },
      {
        label: "Reconciliation",
        href: "/dashboard/admin/reconciliation",
        icon: Scale,
      },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
      { label: "Audit trail", href: "/dashboard/admin/audit", icon: History },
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

/** The role's landing page: staff in operations, passengers in their route root. */
export function getDashboardHome(role: string | null | undefined) {
  return normalizeDashboardRole(role) === "Passenger"
    ? "/dashboard/passenger"
    : "/dashboard/admin"
}

/**
 * Dashboard sections that only an Admin may open. Operator navigation omits
 * them, so a direct link must be refused too rather than showing an empty or
 * forbidden page.
 */
const adminOnlyDashboardPrefixes = [
  "/dashboard/admin/catalogue",
  "/dashboard/admin/fares",
  "/dashboard/admin/payments",
  "/dashboard/admin/quotas",
  "/dashboard/admin/parameters",
  "/dashboard/admin/refunds",
  "/dashboard/admin/users",
]

/**
 * Passenger route root. A passenger may only open paths under this prefix; a
 * staff account may only open the operations area under `/dashboard/admin`.
 */
const passengerDashboardRoot = "/dashboard/passenger"

function isPassengerDashboardPath(pathname: string): boolean {
  return (
    pathname === passengerDashboardRoot ||
    pathname.startsWith(`${passengerDashboardRoot}/`)
  )
}

/**
 * True when `role` may open `pathname` inside the dashboard shell.
 *
 * `/dashboard` itself is shared: it redirects each role to its own route root.
 * Every other path belongs to exactly one role, so a direct link is refused and
 * redirected home.
 */
export function canAccessDashboardPath(
  role: string | null | undefined,
  pathname: string
): boolean {
  if (!pathname.startsWith("/dashboard")) return true

  const normalized = normalizeDashboardRole(role)
  if (pathname === "/dashboard") return true

  if (normalized === "Passenger") {
    return isPassengerDashboardPath(pathname)
  }

  if (!pathname.startsWith("/dashboard/admin")) return false
  if (normalized === "Admin") return true

  return !adminOnlyDashboardPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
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
