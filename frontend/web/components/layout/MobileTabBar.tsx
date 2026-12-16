"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { mobileTabs } from "@/config/navigation"
import { easing, spring } from "@/lib/motion/tokens"
import { useReducedTransition } from "@/lib/motion/use-reduced-transition"
import { cn } from "@/lib/utils"
import type { TabItem } from "@/types/navigation"

type MobileTabBarProps = {
  /** Path of the page being rendered; drives the active tab. */
  activeHref?: string
  /** Tabs to render; defaults to the public tabs. */
  tabs?: TabItem[]
}

function tabMatches(href: string, currentHref: string): boolean {
  if (href === "/") return currentHref === "/"
  return currentHref === href || currentHref.startsWith(`${href}/`)
}

export function MobileTabBar({
  activeHref,
  tabs = mobileTabs,
}: MobileTabBarProps = {}) {
  const pathname = usePathname()
  const currentHref = activeHref ?? pathname ?? "/"
  const reduce = usePrefersReducedMotion()
  const navTransition = useReducedTransition({
    duration: 0.42,
    ease: easing.settle,
    delay: 0.12,
  })
  const itemTransition = useReducedTransition({
    duration: 0.32,
    ease: easing.settle,
  })
  // Prefix matching can hit both a section tab and its parent (e.g. Bookings
  // and Account under the role root); the longest matching href wins so only
  // one tab is ever current.
  const activeIndex = tabs.reduce((best, tab, index) => {
    if (!tabMatches(tab.href, currentHref)) return best
    return best === -1 || tab.href.length > tabs[best].href.length
      ? index
      : best
  }, -1)

  return (
    <motion.nav
      aria-label="Mobile navigation"
      data-motion=""
      initial={{ opacity: 0, y: 64 }}
      animate={{ opacity: 1, y: 0 }}
      transition={navTransition}
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 grid min-h-16 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden",
        tabs.length === 3
          ? "grid-cols-3"
          : tabs.length === 2
            ? "grid-cols-2"
            : tabs.length === 5
              ? "grid-cols-5"
              : "grid-cols-4"
      )}
    >
      {tabs.map(({ label, href, icon: Icon }, index) => {
        const current = index === activeIndex

        return (
          <motion.div
            key={label}
            data-motion=""
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...itemTransition,
              delay: reduce ? 0 : 0.18 + index * 0.05,
            }}
            className="relative"
          >
            <Link
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-0.5 font-label text-label-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                current
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              <motion.span
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.12, ease: easing.standard }}
                className="flex flex-col items-center gap-0.5"
              >
                <Icon className="size-[22px]" aria-hidden="true" />
                <span>{label}</span>
              </motion.span>
            </Link>

            {current && (
              <motion.span
                layoutId="tab-indicator"
                aria-hidden="true"
                className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-primary"
                transition={spring.snappy}
              />
            )}
          </motion.div>
        )
      })}
    </motion.nav>
  )
}
