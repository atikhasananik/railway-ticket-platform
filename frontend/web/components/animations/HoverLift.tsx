"use client"

import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { interaction, spring } from "@/lib/motion/tokens"
import { cn } from "@/lib/utils"

type HoverLiftProps = {
  children: React.ReactNode
  className?: string
}

/**
 * Small pointer lift for non-clickable or wrapped surfaces. The existing
 * colour and shadow transitions stay in CSS; Motion adds only a transform,
 * which keeps the layout stable and respects reduced motion.
 */
export function HoverLift({ children, className }: HoverLiftProps) {
  const reduce = usePrefersReducedMotion()

  return (
    <motion.div
      data-motion=""
      className={cn(className)}
      whileHover={reduce ? undefined : { y: interaction.hoverLift }}
      transition={spring.soft}
    >
      {children}
    </motion.div>
  )
}
