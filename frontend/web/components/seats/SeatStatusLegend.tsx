import type { SeatAvailability } from "@/lib/seats/types"
import { cn } from "@/lib/utils"

import { seatVisualClass, type SeatVisualState } from "./seat-styles"

const items: { state: SeatVisualState; label: string }[] = [
  { state: "available", label: "Available" },
  { state: "selected", label: "Selected" },
  { state: "held", label: "Held" },
  { state: "booked", label: "Booked" },
  { state: "blocked", label: "Unavailable" },
]

/** Colour key for every seat state shown on the map. */
export function SeatStatusLegend({
  showBlocked = false,
}: {
  showBlocked?: boolean
}) {
  const visible = showBlocked
    ? items
    : items.filter((item) => item.state !== "blocked")

  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {visible.map((item) => (
        <li
          key={item.state}
          className="flex items-center gap-2 font-label text-label-sm text-muted-foreground"
        >
          <span
            aria-hidden="true"
            className={cn("size-4 rounded border", seatVisualClass(item.state))}
          />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

/** True when a coach actually contains a seat in the given state. */
export function hasSeatState(
  seats: { status: SeatAvailability }[],
  status: SeatAvailability
): boolean {
  return seats.some((seat) => seat.status === status)
}
