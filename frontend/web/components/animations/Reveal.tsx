"use client"

import { motion, useInView } from "motion/react"
import { useRef } from "react"

import { duration, easing } from "@/lib/motion/tokens"
import { useReducedTransition } from "@/lib/motion/use-reduced-transition"

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Extra delay in seconds, for sequencing siblings. */
  delay?: number
  /** Entrance travel distance in pixels. */
  y?: number
  once?: boolean
  amount?: number
}

/**
 * Scroll-triggered entrance. Rests at the element's normal layout; only
 * opacity and translateY animate. Server-rendered children are supported.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  once = true,
  amount = 0.2,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once, amount })
  const transition = useReducedTransition({
    duration: duration.reveal,
    ease: easing.settle,
    delay,
  })

  return (
    <motion.div
      ref={ref}
      data-motion=""
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={transition}
    >
      {children}
    </motion.div>
  )
}
