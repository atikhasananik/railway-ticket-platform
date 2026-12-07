import type { SeatAvailability } from "@/lib/seats/types"

export type SeatVisualState = SeatAvailability | "selected"

/** Shared visual language for the seat map, legend, and summary chips. */
export function seatVisualClass(state: SeatVisualState): string {
  switch (state) {
    case "selected":
      return "border-primary bg-primary text-on-primary shadow-sm"
    case "held":
      return "border-amber/40 bg-warning-surface text-on-warning-surface"
    case "booked":
      return "border-destructive/30 bg-danger-surface text-on-danger-surface line-through"
    case "blocked":
      return "border-border bg-surface-subtle text-muted-foreground opacity-70"
    default:
      return "border-border bg-background text-foreground hover:border-primary hover:bg-primary/5"
  }
}
