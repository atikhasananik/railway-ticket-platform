"use client"

import { MotionConfig } from "motion/react"

type MotionProviderProps = {
  children: React.ReactNode
}

/**
 * Global motion boundary. `reducedMotion="user"` makes Motion drop
 * transforms and layout animations when the OS asks for reduced motion,
 * while still allowing short opacity changes.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
