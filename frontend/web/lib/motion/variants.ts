import type { Variants } from "motion/react"

import { distance, duration, easing, stagger } from "./tokens"

/**
 * Route-level entrance. Short and shallow so navigation never feels gated;
 * the arrival curve is reused from the rest of the "Departure" language.
 */
export const pageVariants: Variants = {
  hidden: { opacity: 0, y: distance.page },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.page, ease: easing.settle },
  },
}

/** Reduced-motion page entrance: opacity only, inside the 150ms cap. */
export const reducedPageVariants: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.15, ease: "easeOut" },
  },
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: duration.reveal, ease: easing.settle },
  },
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.reveal, ease: easing.settle },
  },
}

/** Small state-level entrance: menus, rows, inline feedback. */
export const fadeUpSmall: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.base, ease: easing.standard },
  },
}

export const scaleReveal: Variants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.reveal, ease: easing.settle },
  },
}

/** Hero image only: long, weighty unmask. */
export const imageReveal: Variants = {
  hidden: { opacity: 0, scale: 1.06 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.cinematic, ease: easing.cinematic },
  },
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger.card,
      delayChildren: stagger.line,
    },
  },
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.reveal, ease: easing.settle },
  },
}

/** Reduced-motion counterpart: opacity only, inside the 150ms cap. */
export const reducedStaggerItem: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.15, ease: "easeOut" },
  },
}

/**
 * List entrance for result cards and repeated rows. The container keeps the
 * interval short so a long result set never waits to become readable.
 */
export const listItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: easing.settle },
  },
}

export const reducedListItem: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.15, ease: "easeOut" },
  },
}

/** Shared list container; intervals stay inside the approved stagger range. */
export const listContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger.line * 0.8,
      delayChildren: stagger.line * 0.6,
    },
  },
}
