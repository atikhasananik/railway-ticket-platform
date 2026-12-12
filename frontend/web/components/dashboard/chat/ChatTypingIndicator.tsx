"use client"

import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"

/** Offset between dots, in seconds. */
const STAGGER = 0.14

/** One message is three dots, so the map key can be the index. */
const DOTS = [0, 1, 2] as const

/**
 * The "assistant is writing" cue shown while the model is still thinking, i.e.
 * after the request is sent but before the first token arrives.
 */
export function ChatTypingIndicator() {
  const reduce = usePrefersReducedMotion()

  return (
    <span className="flex h-5 items-center gap-1">
      <span className="sr-only">Assistant is typing</span>
      {DOTS.map((index) => (
        <motion.span
          key={index}
          aria-hidden="true"
          className="size-1.5 rounded-full bg-muted-foreground"
          animate={
            reduce
              ? { opacity: [0.45, 1, 0.45] }
              : { opacity: [0.3, 1, 0.3], y: [0, -3, 0] }
          }
          transition={{
            duration: reduce ? 1.6 : 1.1,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * STAGGER,
          }}
        />
      ))}
    </span>
  )
}
