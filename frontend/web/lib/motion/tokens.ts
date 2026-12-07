import type { Transition } from "motion/react"

export type Bezier = [number, number, number, number]

/**
 * "Departure" motion language: arrivals decelerate, exits accelerate,
 * nothing overshoots. Keep these curves in sync with the design doc.
 */
export const easing: Record<"standard" | "settle" | "cinematic", Bezier> = {
  standard: [0.3, 0, 0.2, 1],
  settle: [0.22, 1, 0.36, 1],
  cinematic: [0.16, 1, 0.3, 1],
}

export const duration = {
  instant: 0.12,
  base: 0.2,
  page: 0.3,
  reveal: 0.48,
  cinematic: 1.1,
} as const

export const spring = {
  soft: { type: "spring", stiffness: 320, damping: 30, mass: 0.9 },
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.7 },
} as const satisfies Record<string, Transition>

export const transition = {
  instant: { duration: duration.instant, ease: easing.standard },
  base: { duration: duration.base, ease: easing.standard },
  reveal: { duration: duration.reveal, ease: easing.settle },
  cinematic: { duration: duration.cinematic, ease: easing.cinematic },
} satisfies Record<string, Transition>

/** Entrance travel distance, in pixels. */
export const distance = {
  page: 8,
  mobile: 16,
  desktop: 24,
} as const

/** Shared interaction responses. Keep them small: feedback, not decoration. */
export const interaction = {
  hoverLift: -3,
  hoverScale: 1.01,
  tapScale: 0.985,
} as const

/** Stagger intervals, in seconds. */
export const stagger = {
  line: 0.06,
  item: 0.07,
  card: 0.09,
} as const
