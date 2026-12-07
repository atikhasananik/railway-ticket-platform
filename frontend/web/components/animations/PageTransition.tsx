"use client"

import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { pageVariants, reducedPageVariants } from "@/lib/motion/variants"

/**
 * Route entrance used by the App Router `template.tsx` files. Templates
 * remount on navigation, so this plays on every route change while the
 * layout chrome stays still. Entrance only: there is no reliable exit hook.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion()

  return (
    <motion.div
      data-motion=""
      variants={reduce ? reducedPageVariants : pageVariants}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  )
}
