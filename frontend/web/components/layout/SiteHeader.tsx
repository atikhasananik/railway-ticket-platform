"use client"

import Link from "next/link"
import { motion, useScroll, useSpring, useTransform } from "motion/react"
import { useState } from "react"

import { MagneticLink } from "@/components/animations/MagneticLink"
import { Logo } from "@/components/shared/Logo"
import { primaryNav } from "@/config/navigation"
import { easing, spring } from "@/lib/motion/tokens"
import { useReducedTransition } from "@/lib/motion/use-reduced-transition"
import { cn } from "@/lib/utils"

type SiteHeaderProps = {
  /** Path of the page being rendered; drives the active nav item. */
  activeHref?: string
}

function isCurrent(
  itemHref: string,
  activeOn: string[] | undefined,
  activeHref: string
) {
  return itemHref === activeHref || activeOn?.includes(activeHref) === true
}

export function SiteHeader({ activeHref = "/" }: SiteHeaderProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const { scrollY } = useScroll()
  const elevation = useSpring(useTransform(scrollY, [0, 48], [0, 1]), {
    stiffness: 320,
    damping: 30,
    mass: 0.9,
  })
  const headerTransition = useReducedTransition({
    duration: 0.2,
    ease: easing.standard,
  })
  const rowTransition = useReducedTransition({
    duration: 0.32,
    ease: easing.settle,
    delay: 0.04,
  })

  const activeItem = primaryNav.find((item) =>
    isCurrent(item.href, item.activeOn, activeHref)
  )
  const indicatorHref = hovered ?? activeItem?.href

  return (
    <motion.header
      data-motion=""
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={headerTransition}
      className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm"
    >
      <motion.div
        aria-hidden="true"
        style={{ opacity: elevation }}
        className="pointer-events-none absolute inset-0 -z-10 bg-surface/50 shadow-[0_10px_28px_-16px_rgba(20,28,36,0.35)]"
      />
      <motion.div
        data-motion=""
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={rowTransition}
        className="mx-auto flex min-h-[56px] max-w-7xl items-center justify-between gap-gutter-xl px-gutter-md md:min-h-[76px] md:px-gutter-2xl"
      >
        <div className="flex items-center gap-gutter-2xl">
          <Logo />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-gutter-xl md:flex"
            onMouseLeave={() => setHovered(null)}
          >
            {primaryNav.map((item) => {
              const current = isCurrent(item.href, item.activeOn, activeHref)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onMouseEnter={() => setHovered(item.href)}
                  onFocus={() => setHovered(item.href)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "relative border-b-2 border-transparent py-1 font-label text-label-lg transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                    current
                      ? "text-primary"
                      : "text-foreground hover:text-primary"
                  )}
                >
                  {item.label}
                  {indicatorHref === item.href && (
                    <motion.span
                      layoutId="nav-indicator"
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-primary"
                      transition={spring.snappy}
                    />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-md">
          <Link
            href="/register"
            className="hidden min-h-[44px] items-center justify-center rounded-md px-2 font-label text-label-lg font-semibold text-primary transition-colors duration-150 hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:inline-flex"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="hidden min-h-[44px] items-center justify-center rounded-md border border-border bg-surface px-4 font-label text-label-lg text-foreground transition duration-150 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none active:scale-[0.98] sm:inline-flex"
          >
            Sign in
          </Link>
          <MagneticLink
            href="/#journey-search"
            strength={4}
            wrapperClassName="hidden sm:inline-flex"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 font-label text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            Book tickets
          </MagneticLink>
          <Link
            href="/register"
            className="font-label text-label-md font-semibold text-primary transition-opacity duration-150 active:opacity-70 sm:hidden"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="font-label text-label-md text-muted-foreground transition-opacity duration-150 active:opacity-70 sm:hidden"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </motion.header>
  )
}
