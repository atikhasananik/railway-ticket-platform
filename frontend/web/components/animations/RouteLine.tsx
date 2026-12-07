"use client"

import { motion, useInView } from "motion/react"
import { useRef } from "react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { easing } from "@/lib/motion/tokens"

type RouteLineProps = {
  className?: string
}

const stations = [6, 100, 194] as const

/**
 * The hero's signature rail motif: a hairline track, three station nodes,
 * and one amber service dot that shuttles between the ends. It only runs
 * while visible and settles to a still frame under reduced motion.
 */
export function RouteLine({ className }: RouteLineProps) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { amount: 0.6 })
  const reduce = usePrefersReducedMotion()
  const moving = inView && !reduce

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 12"
      className={className}
      aria-hidden="true"
      fill="none"
      data-route-line=""
    >
      <motion.line
        x1="6"
        y1="6"
        x2="194"
        y2="6"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={
          reduce
            ? { duration: 0 }
            : { duration: 0.9, ease: easing.settle, delay: 0.55 }
        }
      />

      {stations.map((cx, index) => (
        <circle
          key={cx}
          cx={cx}
          cy="6"
          r={index === stations.length - 1 ? 2.5 : 1.75}
          className="fill-current"
          fillOpacity={index === stations.length - 1 ? 0.9 : 0.55}
        />
      ))}

      {!reduce && (
        <motion.circle
          cy="6"
          r="2"
          className="route-dot fill-amber"
          initial={{ cx: 6 }}
          animate={moving ? { cx: [6, 194] } : { cx: 6 }}
          transition={
            moving
              ? {
                  duration: 11,
                  ease: "linear",
                  repeat: Infinity,
                  repeatType: "reverse",
                }
              : { duration: 0.3 }
          }
        />
      )}
    </svg>
  )
}
