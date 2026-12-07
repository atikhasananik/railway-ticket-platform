"use client"

import { motion, useInView } from "motion/react"
import { useRef } from "react"
import type { Variants } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { stagger } from "@/lib/motion/tokens"
import {
  reducedStaggerItem,
  staggerContainer,
  staggerItem,
} from "@/lib/motion/variants"

type StaggerProps = {
  children: React.ReactNode
  className?: string
  amount?: number
  /** Semantic element for the motion container. */
  as?: "div" | "ul" | "ol" | "section"
  /** Seconds between children. Defaults to the shared card interval. */
  staggerChildren?: number
  "aria-label"?: string
}

/**
 * Group entrance. `StaggerItem` children inherit the parent's variant
 * labels, so the sequence is declared once on the container. Callers can
 * turn the container into a list and tighten the interval for long results.
 */
export function Stagger({
  children,
  className,
  amount = 0.15,
  as = "div",
  staggerChildren,
  "aria-label": ariaLabel,
}: StaggerProps) {
  const ref = useRef<HTMLElement | null>(null)
  const inView = useInView(ref, { once: true, amount })
  const reduce = usePrefersReducedMotion()

  const container: Variants =
    staggerChildren === undefined
      ? staggerContainer
      : {
          hidden: {},
          visible: {
            transition: {
              staggerChildren: reduce ? 0 : staggerChildren,
              delayChildren: reduce ? 0 : stagger.line,
            },
          },
        }

  const Component =
    as === "ol"
      ? motion.ol
      : as === "ul"
        ? motion.ul
        : as === "section"
          ? motion.section
          : motion.div

  return (
    <Component
      ref={(node: HTMLElement | null) => {
        ref.current = node
      }}
      data-motion=""
      aria-label={ariaLabel}
      className={className}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      {children}
    </Component>
  )
}

type StaggerItemProps = {
  children: React.ReactNode
  className?: string
  /** Semantic element for a list item; defaults to a plain div. */
  as?: "div" | "li"
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: StaggerItemProps) {
  const reduce = usePrefersReducedMotion()

  const Component = as === "li" ? motion.li : motion.div

  return (
    <Component
      data-motion=""
      className={className}
      variants={reduce ? reducedStaggerItem : staggerItem}
    >
      {children}
    </Component>
  )
}
