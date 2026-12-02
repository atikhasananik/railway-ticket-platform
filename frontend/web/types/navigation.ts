import type { LucideIcon } from "lucide-react"

export type NavItem = {
  label: string
  href: string
  /** Extra paths that should also mark this item as the current section. */
  activeOn?: string[]
}

export type TabItem = NavItem & {
  icon: LucideIcon
}
