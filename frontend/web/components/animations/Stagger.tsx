"use client"

import { motion, useInView, useReducedMotion } from "motion/react"
import { useRef } from "react"

import {
  reducedStaggerItem,
  staggerContainer,
  staggerItem,
} from "@/lib/motion/variants"

type StaggerProps = {
  children: React.ReactNode
  className?: string
  amount?: number
}

/**
 * Group entrance. `StaggerItem` children inherit the parent's variant
 * labels, so the sequence is declared once on the container.
 */
export function Stagger({ children, className, amount = 0.15 }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount })

  return (
    <motion.div
      ref={ref}
      data-motion=""
      className={className}
      variants={staggerContainer}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      {children}
    </motion.div>
  )
}

type StaggerItemProps = {
  children: React.ReactNode
  className?: string
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      data-motion=""
      className={className}
      variants={reduce ? reducedStaggerItem : staggerItem}
    >
      {children}
    </motion.div>
  )
}
