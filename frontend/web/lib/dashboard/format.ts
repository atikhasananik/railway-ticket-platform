import type { DistributionSegment } from "@/components/dashboard/Distribution"

import type {
  BookingStateCount,
  DashboardPoint,
  PaymentStateCount,
} from "./types"

/** Shared hint tone, structurally the same union `StatCard` accepts. */
export type HintTone = "positive" | "neutral" | "info" | "warning"

/* -------------------------------------------------------------------------- */
/* Dates                                                                      */
/* -------------------------------------------------------------------------- */

/** Trend buckets are already Dhaka calendar dates, so they are read as UTC. */
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})

const travelDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

const timestampFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Dhaka",
})

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Dhaka",
})

/** `2026-12-04` → `4 Dec`. */
export function formatDay(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? date : dayFormat.format(parsed)
}

/** `2027-03-11` → `11 Mar 2027`. */
export function formatTravelDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? date : travelDateFormat.format(parsed)
}

/** An instant → `9 Dec, 23:23` in Bangladesh time. */
export function formatTimestamp(iso: string): string {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime())
    ? "—"
    : timestampFormat.format(parsed).replace(",", "")
}

/** An instant → `23:23` in Bangladesh time, used for the generated stamp. */
export function formatTime(iso: string): string {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? "—" : timeFormat.format(parsed)
}

/* -------------------------------------------------------------------------- */
/* Numbers                                                                    */
/* -------------------------------------------------------------------------- */

export function formatCount(value: number): string {
  return value.toLocaleString("en-US")
}

/**
 * Compares the window with the preceding one of equal length. The page shows
 * this instead of a fabricated percentage.
 */
export function deltaHint(
  current: number,
  previous: number,
  rangeDays: number
): { text: string; tone: HintTone } {
  if (previous === 0) {
    return current === 0
      ? { text: "No activity yet", tone: "neutral" }
      : { text: `New in the last ${rangeDays} days`, tone: "positive" }
  }

  const percent = ((current - previous) / previous) * 100
  const rounded = Math.round(percent * 10) / 10

  if (rounded === 0) {
    return { text: `No change vs prior ${rangeDays} days`, tone: "neutral" }
  }

  return rounded > 0
    ? { text: `↑ ${rounded}% vs prior ${rangeDays} days`, tone: "positive" }
    : {
        text: `↓ ${Math.abs(rounded)}% vs prior ${rangeDays} days`,
        tone: "warning",
      }
}

/** `90.4% of bookings`, or an honest line when the window is empty. */
export function shareHint(part: number, total: number, noun = "bookings") {
  if (total === 0) return `No ${noun} yet`
  return `${((part / total) * 100).toFixed(1)}% of ${noun}`
}

/* -------------------------------------------------------------------------- */
/* Labels and chart inputs                                                    */
/* -------------------------------------------------------------------------- */

/**
 * `PaymentPending` → `Payment pending`, `user.status_change` → `User status
 * change`. Reference codes are never passed through here.
 */
export function humanizeToken(value: string): string {
  const spaced = value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[._]/g, " ")
  const lower = spaced.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/**
 * `TrendChart` draws one tick per label, so a 30-day series gets four evenly
 * spaced ticks instead of thirty overlapping ones.
 */
export function trendChart(points: DashboardPoint[]): {
  data: number[]
  labels: string[]
} {
  const data = points.map((point) => point.value)
  if (points.length === 0) return { data: [], labels: [] }

  const last = points.length - 1
  const indexes = [
    ...new Set([0, Math.round(last / 3), Math.round((2 * last) / 3), last]),
  ]

  return { data, labels: indexes.map((index) => formatDay(points[index].date)) }
}

export function totalOf(points: DashboardPoint[]): number {
  return points.reduce((sum, point) => sum + point.value, 0)
}

/* -------------------------------------------------------------------------- */
/* Distribution segments                                                      */
/* -------------------------------------------------------------------------- */

const bookingSegmentTones: Record<string, string> = {
  Confirmed: "text-primary",
  Held: "text-chart-3",
  PaymentPending: "text-chart-3",
  Failed: "text-destructive",
  Cancelled: "text-destructive",
  Expired: "text-muted-foreground",
  Abandoned: "text-muted-foreground",
  Draft: "text-muted-foreground",
  PartiallyRefunded: "text-navy",
  Refunded: "text-navy",
}

const paymentSegmentTones: Record<string, string> = {
  Captured: "text-primary",
  Verified: "text-primary",
  Reconciled: "text-primary",
  Initiated: "text-chart-3",
  Redirected: "text-chart-3",
  Pending: "text-chart-3",
  Declined: "text-destructive",
  TimedOut: "text-destructive",
}

export function toBookingSegments(
  states: BookingStateCount[]
): DistributionSegment[] {
  return states.map((state) => ({
    label: humanizeToken(state.state),
    value: state.count,
    tone: bookingSegmentTones[state.state] ?? "text-muted-foreground",
  }))
}

export function toPaymentSegments(
  states: PaymentStateCount[]
): DistributionSegment[] {
  return states.map((state) => ({
    label: humanizeToken(state.state),
    value: state.count,
    tone: paymentSegmentTones[state.state] ?? "text-muted-foreground",
  }))
}

/** Badge colours for a booking state; unknown states stay quiet. */
const stateBadgeTones: Record<string, string> = {
  Confirmed: "bg-success-surface text-on-success-surface",
  Held: "bg-warning-surface text-on-warning-surface",
  PaymentPending: "bg-info-surface text-on-info-surface",
  Draft: "bg-surface-subtle text-muted-foreground",
  Failed: "bg-danger-surface text-on-danger-surface",
  Cancelled: "bg-surface-subtle text-muted-foreground",
  Expired: "bg-surface-subtle text-muted-foreground",
  Abandoned: "bg-surface-subtle text-muted-foreground",
  PartiallyRefunded: "bg-info-surface text-on-info-surface",
  Refunded: "bg-surface-subtle text-muted-foreground",
}

export function stateBadgeTone(state: string): string {
  return stateBadgeTones[state] ?? "bg-surface-subtle text-muted-foreground"
}
