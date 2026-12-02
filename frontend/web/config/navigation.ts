import { Home, Search, Ticket, UserRound } from "lucide-react"

import type { NavItem, TabItem } from "@/types/navigation"

/** Public header destinations, in the order used by the design reference. */
export const primaryNav: NavItem[] = [
  { label: "Search", href: "/search", activeOn: ["/"] },
  { label: "My bookings", href: "/account/bookings" },
  { label: "Guest lookup", href: "/lookup" },
  { label: "About", href: "/about" },
  { label: "Help", href: "/help" },
]

/** Fixed mobile tab bar shown below the `md` breakpoint. */
export const mobileTabs: TabItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Bookings", href: "/account/bookings", icon: Ticket },
  { label: "Lookup", href: "/lookup", icon: Search },
  { label: "Account", href: "/account", icon: UserRound },
]
