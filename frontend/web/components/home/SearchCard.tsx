"use client"

import { useState } from "react"
import {
  ArrowLeftRight,
  CalendarDays,
  Circle,
  MapPin,
  Search,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { easing } from "@/lib/motion/tokens"

const fieldClass =
  "min-h-[44px] w-full rounded-md border border-border bg-surface py-0 pr-3 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
const iconClass =
  "pointer-events-none absolute left-3 size-5 text-muted-foreground"

export function SearchCard() {
  const [from, setFrom] = useState("Dhaka")
  const [to, setTo] = useState("Chattogram")
  const [swaps, setSwaps] = useState(0)
  const reduce = useReducedMotion()

  function swapStations() {
    setFrom(to)
    setTo(from)
    setSwaps((count) => count + 1)
  }

  return (
    <section
      id="journey-search"
      className="relative z-20 mx-auto -mt-16 max-w-7xl px-gutter-md md:px-gutter-2xl"
    >
      <motion.div
        data-motion=""
        className="rounded-xl border border-border bg-surface p-gutter-xl shadow-md"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={
          reduce
            ? { duration: 0.15, ease: "easeOut" }
            : { duration: 0.6, ease: easing.settle, delay: 0.35 }
        }
      >
        <form
          action="/search"
          method="get"
          className="grid grid-cols-1 items-end gap-gutter-lg lg:grid-cols-[1fr_44px_1fr_185px_125px_auto]"
        >
          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">
              From
            </span>
            <div className="relative flex items-center">
              <Circle className={iconClass} aria-hidden="true" />
              <input
                type="text"
                name="from"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                aria-label="From station"
                className={`${fieldClass} pl-10`}
              />
            </div>
          </label>

          <div className="hidden justify-center lg:flex">
            <motion.button
              type="button"
              onClick={swapStations}
              aria-label="Swap origin and destination"
              whileTap={reduce ? undefined : { scale: 0.92 }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface text-on-surface transition-colors duration-150 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <motion.span
                className="inline-flex"
                animate={{ rotate: reduce ? 0 : swaps * 180 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: 0.3, ease: easing.settle }
                }
              >
                <ArrowLeftRight className="size-5" aria-hidden="true" />
              </motion.span>
            </motion.button>
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">To</span>
            <div className="relative flex items-center">
              <MapPin className={iconClass} aria-hidden="true" />
              <input
                type="text"
                name="to"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                aria-label="To station"
                className={`${fieldClass} pl-10`}
              />
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">
              Journey date
            </span>
            <div className="relative flex items-center">
              <CalendarDays className={iconClass} aria-hidden="true" />
              <input
                type="text"
                name="date"
                defaultValue="Sat, 29 Nov 2026"
                aria-label="Journey date"
                className={`${fieldClass} pl-10 tabular-nums`}
              />
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">
              Passengers
            </span>
            <select
              name="passengers"
              defaultValue="1"
              aria-label="Passengers"
              className={`${fieldClass} px-3 tabular-nums`}
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
            </select>
          </label>

          <div>
            <motion.button
              type="submit"
              whileTap={reduce ? undefined : { scale: 0.98 }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary px-5 font-label text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Search className="size-5" aria-hidden="true" />
              Search trains
            </motion.button>
          </div>
        </form>
      </motion.div>
    </section>
  )
}
