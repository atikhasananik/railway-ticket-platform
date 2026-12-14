"use client"

import { useEffect, useId, useRef } from "react"
import { useAnimationFrame } from "motion/react"

import {
  pointAtDistance,
  sleeperPositions,
  TRACK_LENGTH,
  TRACK_PATH,
} from "@/lib/loading/track"
import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

/**
 * A train crossing a curved railway line while a route loads.
 *
 * The track is one SVG path; the train's position and rotation are read from an
 * arc-length table of that same spline (`lib/loading/track.ts`) and written to
 * two `<g transform>` attributes per frame. Nothing here goes through React
 * state, so the animation does not re-render, and no DOM measurement happens
 * per frame. The whole scene scales with the SVG viewBox, so it is responsive
 * by construction.
 *
 * Under `prefers-reduced-motion` the train rests at the middle of the track
 * and the animation loop stops; wheels and dots are CSS-animated only under
 * `motion-safe`.
 */

/** One trip across the track, in milliseconds. */
const TRAVEL_MS = 7200
/** A quiet beat after the train leaves before the loop restarts. */
const PAUSE_MS = 600
const CYCLE_MS = TRAVEL_MS + PAUSE_MS

/** Distance between the locomotive and coach centres, in SVG units. */
const TRAIN_GAP = 210
/** Half the distance between each car's outer wheels. */
const LOCOMOTIVE_HALF_WHEELBASE = 68
const COACH_HALF_WHEELBASE = 52
/** Start one gap in, so the coach begins exactly at the track start. */
const START_DISTANCE = TRAIN_GAP
const TRAVEL_DISTANCE = TRACK_LENGTH - START_DISTANCE

/** Spacing of the sleepers along the track. */
const SLEEPERS = sleeperPositions(46)

const SIZE_CLASSES = {
  sm: "w-[280px]",
  md: "w-[480px]",
  lg: "w-[680px]",
} as const

export type TrainLoadingProps = {
  size?: keyof typeof SIZE_CLASSES
  /** Visible loading text. It is also what screen readers announce. */
  message?: string
  /** Fill the viewport height instead of sitting inline. */
  fullScreen?: boolean
  className?: string
}

/** Gentle start and stop, close to constant speed across the visible track. */
function easeInOutSine(progress: number): number {
  return -(Math.cos(Math.PI * progress) - 1) / 2
}

function transformFor(distance: number, halfWheelbase: number): string {
  // A rigid car sits on the chord between its outer wheels, so both wheels
  // are exactly on the rail and the body takes the chord's angle. Placing it
  // on the tangent at its centre instead would lift the ends off on curves.
  const rear = pointAtDistance(distance - halfWheelbase)
  const front = pointAtDistance(distance + halfWheelbase)
  const angle = (Math.atan2(front.y - rear.y, front.x - rear.x) * 180) / Math.PI
  const x = (rear.x + front.x) / 2
  const y = (rear.y + front.y) / 2

  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})`
}

// The train starts outside the viewBox, so the first paint has no visible train.
const INITIAL_LOCOMOTIVE = transformFor(
  START_DISTANCE,
  LOCOMOTIVE_HALF_WHEELBASE
)
const INITIAL_COACH = transformFor(
  START_DISTANCE - TRAIN_GAP,
  COACH_HALF_WHEELBASE
)

/** A wheel with spokes, spinning clockwise while motion is allowed. */
function Wheel({ x, radius }: { x: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${-radius})`}>
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-wheel">
        <circle r={radius} className="fill-foreground" />
        <circle r={radius * 0.4} className="fill-muted-foreground" />
        <path
          d={`M ${-radius * 0.75} 0 H ${radius * 0.75} M 0 ${-radius * 0.75} V ${radius * 0.75}`}
          className="stroke-muted-foreground"
          strokeWidth={1}
        />
      </g>
    </g>
  )
}

type CarProps = {
  bodyId: string
  glassId: string
  shadowId: string
}

/** The locomotive: swept nose, window band, gold line, headlight. */
function Locomotive({ bodyId, glassId, shadowId }: CarProps) {
  const windows = [-86, -60, -34, -8]

  return (
    <g>
      <ellipse cx={0} cy={7} rx={104} ry={8} fill={`url(#${shadowId})`} />

      {[-62, -36, 48, 74].map((x) => (
        <Wheel key={x} x={x} radius={8} />
      ))}

      <path
        d="M -100 -18 L -100 -50 Q -100 -56 -94 -56 L 6 -56 C 40 -56 62 -47 80 -30 C 88 -21 94 -15 94 -11 Q 94 -8 90 -8 L -96 -8 Q -100 -8 -100 -14 Z"
        fill={`url(#${bodyId})`}
      />

      {/* Roof highlight, following the same silhouette. */}
      <path
        d="M -94 -54 H 2 C 28 -54 48 -46 64 -32"
        fill="none"
        stroke="#ffffff"
        strokeOpacity={0.18}
        strokeWidth={2}
        strokeLinecap="round"
      />

      {windows.map((x) => (
        <g key={x}>
          <rect
            x={x}
            y={-46}
            width={18}
            height={12}
            rx={3}
            fill={`url(#${glassId})`}
          />
          <rect
            x={x + 2}
            y={-44}
            width={6}
            height={3}
            rx={1.5}
            fill="#ffffff"
            fillOpacity={0.22}
          />
        </g>
      ))}

      {/* Slanted windscreen on the nose. */}
      <path
        d="M 30 -46 C 42 -44 52 -37 60 -27 L 50 -26 C 43 -35 36 -39 26 -40 Z"
        fill={`url(#${glassId})`}
      />

      {/* Gold line, bending down with the nose. */}
      <path
        d="M -100 -25 H 56 C 66 -25 74 -21 80 -15"
        fill="none"
        stroke="#c6922c"
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      <path
        d="M -20 -52 V -14"
        className="stroke-primary-foreground/15"
        strokeWidth={1.5}
      />

      {/* Chassis and coupler. */}
      <rect
        x={-96}
        y={-20}
        width={188}
        height={12}
        rx={4}
        className="fill-foreground"
      />
      <rect
        x={-108}
        y={-14}
        width={12}
        height={4}
        rx={2}
        className="fill-foreground"
      />

      {/* Headlight. */}
      <circle cx={82} cy={-15} r={7} fill="#f7e8b0" fillOpacity={0.18} />
      <circle cx={82} cy={-15} r={3} fill="#f7e8b0" />
    </g>
  )
}

/** The coach: light body, green stripe, dark windows. */
function Coach({ glassId, shadowId, bodyId }: CarProps) {
  const windows = [-63, -39, -15, 9, 33, 57]

  return (
    <g>
      <ellipse cx={0} cy={7} rx={84} ry={7} fill={`url(#${shadowId})`} />

      {[-52, -28, 28, 52].map((x) => (
        <Wheel key={x} x={x} radius={7} />
      ))}

      <rect
        x={-80}
        y={-52}
        width={160}
        height={40}
        rx={8}
        fill={`url(#${bodyId})`}
      />
      <rect
        x={-76}
        y={-56}
        width={152}
        height={9}
        rx={4.5}
        className="fill-muted-foreground/50"
      />

      {windows.map((x) => (
        <g key={x}>
          <rect
            x={x}
            y={-45}
            width={18}
            height={13}
            rx={3}
            fill={`url(#${glassId})`}
          />
          <rect
            x={x + 2}
            y={-43}
            width={6}
            height={3}
            rx={1.5}
            fill="#ffffff"
            fillOpacity={0.22}
          />
        </g>
      ))}

      <rect x={-80} y={-26} width={160} height={4} className="fill-primary" />
      <rect x={-80} y={-20} width={160} height={1.5} fill="#c6922c" />

      <rect
        x={-76}
        y={-15}
        width={152}
        height={9}
        rx={3}
        className="fill-foreground"
      />
      <rect
        x={78}
        y={-14}
        width={12}
        height={4}
        rx={2}
        className="fill-foreground"
      />
    </g>
  )
}

export function TrainLoading({
  size = "md",
  message = "Your journey is getting ready…",
  fullScreen = false,
  className,
}: TrainLoadingProps) {
  const reduceMotion = usePrefersReducedMotion()
  const locomotiveRef = useRef<SVGGElement>(null)
  const coachRef = useRef<SVGGElement>(null)
  const startedAt = useRef<number | null>(null)

  // Gradient ids must be unique per instance and identical on server and client.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const bodyId = `train-body-${uid}`
  const glassId = `train-glass-${uid}`
  const coachId = `train-coach-${uid}`
  const shadowId = `train-shadow-${uid}`

  function place(distance: number) {
    const locomotive = locomotiveRef.current
    const coach = coachRef.current
    if (!locomotive || !coach) return

    locomotive.setAttribute(
      "transform",
      transformFor(distance, LOCOMOTIVE_HALF_WHEELBASE)
    )
    coach.setAttribute(
      "transform",
      transformFor(distance - TRAIN_GAP, COACH_HALF_WHEELBASE)
    )
  }

  useAnimationFrame((time) => {
    if (reduceMotion) return
    if (startedAt.current === null) startedAt.current = time

    const elapsed = (time - startedAt.current) % CYCLE_MS
    const progress = Math.min(elapsed / TRAVEL_MS, 1)

    place(START_DISTANCE + easeInOutSine(progress) * TRAVEL_DISTANCE)
  })

  useEffect(() => {
    // A preference change restarts the loop from the beginning.
    startedAt.current = null
    if (reduceMotion) place(TRACK_LENGTH / 2)
  }, [reduceMotion])

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-6 px-4",
        fullScreen ? "min-h-svh bg-background" : "py-12",
        className
      )}
    >
      <svg
        viewBox="0 96 1200 132"
        aria-hidden="true"
        focusable="false"
        className={cn("h-auto max-w-full", SIZE_CLASSES[size])}
      >
        <defs>
          <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b7a5a" />
            <stop offset="100%" stopColor="#065f46" />
          </linearGradient>
          <linearGradient id={coachId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f2f0eb" />
          </linearGradient>
          <linearGradient id={glassId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#33475d" />
            <stop offset="100%" stopColor="#0f1f33" />
          </linearGradient>
          <radialGradient id={shadowId}>
            <stop offset="0%" stopColor="#141c24" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#141c24" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Ballast shadow, sleepers, then the two rails as a hollow stroke. */}
        <path
          d={TRACK_PATH}
          transform="translate(0 3)"
          fill="none"
          className="stroke-foreground/5"
          strokeWidth={22}
        />
        {SLEEPERS.map((sleeper, index) => (
          <line
            key={index}
            x1={sleeper.x}
            y1={sleeper.y - 17}
            x2={sleeper.x}
            y2={sleeper.y + 17}
            transform={`rotate(${sleeper.angle} ${sleeper.x} ${sleeper.y})`}
            className="stroke-border"
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
        <path
          d={TRACK_PATH}
          fill="none"
          className="stroke-muted-foreground/45"
          strokeWidth={18}
        />
        <path
          d={TRACK_PATH}
          fill="none"
          className="stroke-background"
          strokeWidth={10}
        />

        <g ref={coachRef} transform={INITIAL_COACH}>
          <Coach bodyId={coachId} glassId={glassId} shadowId={shadowId} />
        </g>
        <g ref={locomotiveRef} transform={INITIAL_LOCOMOTIVE}>
          <Locomotive bodyId={bodyId} glassId={glassId} shadowId={shadowId} />
        </g>
      </svg>

      <div className="flex flex-col items-center gap-3">
        <p className="max-w-[36ch] text-center font-label text-label-md text-muted-foreground">
          {message}
        </p>
        <div aria-hidden="true" className="flex items-center gap-1.5">
          {[0, 160, 320].map((delay) => (
            <span
              key={delay}
              className="size-1.5 rounded-full bg-primary/40 motion-safe:animate-pulse"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
