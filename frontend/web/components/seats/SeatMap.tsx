"use client"

import { motion } from "motion/react"
import { Fragment } from "react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { duration, easing } from "@/lib/motion/tokens"
import type { CompositionCoach, CompositionSeat } from "@/lib/seats/types"
import { cn } from "@/lib/utils"

import { SeatStatusLegend, hasSeatState } from "./SeatStatusLegend"
import { seatVisualClass } from "./seat-styles"

type SeatMapProps = {
  coach: CompositionCoach
  selectedIds: Set<string>
  onToggle: (seat: CompositionSeat) => void
  disabled?: boolean
}

function seatTitle(seat: CompositionSeat): string {
  const position = seat.position === "middle" ? "middle" : seat.position
  const berth = seat.berthType === "seat" ? "" : `, ${seat.berthType} berth`
  return `${seat.displayLabel}, ${position}${berth}`
}

/**
 * Renders the coach layout exactly as configured: rows, columns, and the aisle
 * gap after `aisleAfter`. Only seats that exist in the database are drawn.
 */
export function SeatMap({
  coach,
  selectedIds,
  onToggle,
  disabled = false,
}: SeatMapProps) {
  const reduce = usePrefersReducedMotion()
  const { rows, columns, aisleAfter, orientation } = coach.layout
  const seatByCell = new Map<string, CompositionSeat>()

  for (const seat of coach.seats) {
    seatByCell.set(`${seat.row}:${seat.column}`, seat)
  }

  const visibleRows = Math.max(rows, ...coach.seats.map((seat) => seat.row), 1)
  const visibleColumns = Math.max(
    columns,
    ...coach.seats.map((seat) => seat.column),
    1
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-title-sm font-title text-foreground">
            Coach {coach.code}
          </p>
          <p className="font-label text-label-sm text-muted-foreground">
            {coach.classLabel} · {coach.seatCount} seats
          </p>
        </div>
        <span className="rounded-full border border-border px-2.5 py-1 font-label text-label-sm text-muted-foreground">
          {orientation === "forward"
            ? "Front at the top"
            : "Front at the bottom"}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface-subtle/60 p-3 sm:p-4">
        <div
          className="mx-auto flex w-fit flex-col gap-1.5 sm:gap-2"
          role="group"
          aria-label={`Seat map for coach ${coach.code}`}
        >
          {Array.from({ length: visibleRows }, (_, rowIndex) => {
            const row = rowIndex + 1

            return (
              <div
                key={row}
                className="flex items-center gap-1.5 sm:gap-2"
                role="group"
                aria-label={`Row ${row}`}
              >
                <span
                  aria-hidden="true"
                  className="w-4 shrink-0 text-right font-mono text-[10px] text-muted-foreground tabular-nums sm:w-5 sm:text-[11px]"
                >
                  {row}
                </span>

                {Array.from({ length: visibleColumns }, (_, columnIndex) => {
                  const column = columnIndex + 1
                  const seat = seatByCell.get(`${row}:${column}`)
                  const selected = seat ? selectedIds.has(seat.id) : false
                  const unavailable =
                    !seat ||
                    seat.status === "held" ||
                    seat.status === "booked" ||
                    seat.status === "blocked"

                  return (
                    <Fragment key={column}>
                      {aisleAfter > 0 &&
                      aisleAfter < visibleColumns &&
                      column === aisleAfter + 1 ? (
                        <span
                          aria-hidden="true"
                          className="w-3 shrink-0 sm:w-5"
                        />
                      ) : null}

                      {seat ? (
                        <motion.button
                          type="button"
                          onClick={() => onToggle(seat)}
                          disabled={disabled || unavailable}
                          aria-pressed={selected}
                          aria-label={`Seat ${seat.displayLabel}, ${
                            selected ? "selected" : seat.status
                          }`}
                          title={seatTitle(seat)}
                          whileHover={
                            reduce || disabled || unavailable
                              ? undefined
                              : { scale: 1.06 }
                          }
                          whileTap={
                            reduce || disabled || unavailable
                              ? undefined
                              : { scale: 0.94 }
                          }
                          animate={
                            reduce ? undefined : { scale: selected ? 1.04 : 1 }
                          }
                          transition={{
                            duration: duration.instant + 0.06,
                            ease: easing.standard,
                          }}
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] tabular-nums transition-colors sm:size-10 sm:text-xs",
                            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-none",
                            "disabled:cursor-not-allowed",
                            seatVisualClass(selected ? "selected" : seat.status)
                          )}
                        >
                          {seat.seatNumber}
                        </motion.button>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="size-9 shrink-0 sm:size-10"
                        />
                      )}
                    </Fragment>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      <SeatStatusLegend showBlocked={hasSeatState(coach.seats, "blocked")} />
    </div>
  )
}
