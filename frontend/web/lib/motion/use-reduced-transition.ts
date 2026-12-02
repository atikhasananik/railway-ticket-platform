"use client"

import type { Transition } from "motion/react"
import { useReducedMotion } from "motion/react"

/**
 * Under reduced motion, Motion keeps opacity animations but drops
 * transforms. The design contract caps opacity changes at 150ms, so
 * collapse every entrance to one short fade.
 */
export function useReducedTransition(transition: Transition): Transition {
  const reduce = useReducedMotion()

  return reduce ? { duration: 0.15, ease: "easeOut" } : transition
}
