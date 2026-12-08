import Link from "next/link"
import { TrainFront } from "lucide-react"

import { formatDate } from "@/lib/format"
import { formatClock, formatDuration } from "@/lib/trains/format"
import type { Train } from "@/lib/trains/types"

type JourneySummaryProps = {
  train: Train
  /** Calendar date the hold belongs to (`YYYY-MM-DD`). */
  travelDate: string
  classLabel: string
  coachCode: string | null
  /** Where "Change" returns to, when the step allows editing the journey. */
  changeHref?: string
}

/** Compact journey card used on the passenger and review steps. */
export function JourneySummary({
  train,
  travelDate,
  classLabel,
  coachCode,
  changeHref,
}: JourneySummaryProps) {
  const duration = formatDuration(train.departureTime, train.arrivalTime)

  return (
    <section
      aria-label="Journey"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="font-title text-title-md text-foreground">
            {train.name} {train.number}
          </h2>
          <p className="font-label text-label-sm text-muted-foreground">
            {train.operatorName} · Travel date {formatDate(travelDate)}
          </p>
        </div>
        {changeHref ? (
          <Link
            href={changeHref}
            className="shrink-0 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Change
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        <div className="flex flex-col">
          <span className="font-mono text-title-md text-foreground tabular-nums">
            {formatClock(train.departureTime)}
          </span>
          <span className="font-label text-label-sm text-muted-foreground">
            {train.origin || "—"}
          </span>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-1">
          <span className="font-label text-label-sm text-muted-foreground tabular-nums">
            {duration ?? "—"}
          </span>
          <div className="flex w-full items-center gap-2">
            <span className="size-1.5 shrink-0 rounded-full border-2 border-primary bg-card" />
            <span className="h-px flex-1 bg-border" />
            <TrainFront
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="h-px flex-1 bg-border" />
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />
          </div>
        </div>

        <div className="flex flex-col text-right">
          <span className="font-mono text-title-md text-foreground tabular-nums">
            {formatClock(train.arrivalTime)}
          </span>
          <span className="font-label text-label-sm text-muted-foreground">
            {train.destination || "—"}
          </span>
        </div>
      </div>

      <p className="border-t border-border pt-3 font-label text-label-md text-foreground">
        {classLabel}
        {coachCode ? ` · Coach ${coachCode}` : ""}
      </p>
    </section>
  )
}
