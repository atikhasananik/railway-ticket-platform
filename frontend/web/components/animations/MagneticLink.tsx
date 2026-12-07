"use client"

import Link from "next/link"
import { motion, useSpring } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { easing } from "@/lib/motion/tokens"
import { cn } from "@/lib/utils"

type MagneticLinkProps = {
  href: string
  children: React.ReactNode
  className?: string
  wrapperClassName?: string
  /** Maximum pointer pull, in pixels. Keep small: 4–8. */
  strength?: number
}

/**
 * Primary-CTA wrapper: a few pixels of pointer pull, a slight hover scale,
 * and press feedback. Pointer pull is skipped for touch and reduced motion.
 */
export function MagneticLink({
  href,
  children,
  className,
  wrapperClassName,
  strength = 6,
}: MagneticLinkProps) {
  const reduce = usePrefersReducedMotion()
  const x = useSpring(0, { stiffness: 320, damping: 30, mass: 0.9 })
  const y = useSpring(0, { stiffness: 320, damping: 30, mass: 0.9 })

  function handlePointerMove(event: React.PointerEvent<HTMLSpanElement>) {
    if (reduce || event.pointerType !== "mouse") return

    const rect = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const dy =
      (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)

    x.set(dx * strength)
    y.set(dy * strength)
  }

  function reset() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.span
      data-motion=""
      style={{ x, y }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      whileHover={reduce ? undefined : { scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.12, ease: easing.standard }}
      className={cn("inline-flex", wrapperClassName)}
    >
      <Link href={href} className={className}>
        {children}
      </Link>
    </motion.span>
  )
}
