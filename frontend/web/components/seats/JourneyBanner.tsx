import { TrainFront } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/format"
import { formatClock, formatDuration } from "@/lib/trains/format"
import type { Train } from "@/lib/trains/types"

/**
 * Departure-board style journey header. Facts come straight from the train
 * record, except the date, which is the travel date selected on this page.
 */
export function JourneyBanner({
  train,
  travelDate,
}: {
  train: Train
  travelDate: string
}) {
  const duration = formatDuration(train.departureTime, train.arrivalTime)
  const retired = train.status === "retired"

  return (
    <section
      aria-label="Journey"
      className="overflow-hidden rounded-xl bg-navy text-on-navy shadow-sm"
    >
      <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:items-center sm:gap-8 sm:p-6">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-label-sm tracking-[0.16em] text-on-navy/60">
              Train {train.number}
            </span>
            {retired ? (
              <Badge className="h-6 rounded-full border-transparent bg-warning-surface px-2.5 font-label text-label-sm text-on-warning-surface">
                Retired
              </Badge>
            ) : null}
          </div>
          <h2 className="font-headline text-headline-sm text-on-navy sm:text-headline-md">
            {train.name}
          </h2>
          <p className="font-label text-label-md text-on-navy/65">
            {train.operatorName} · Travel date {formatDate(travelDate)}
          </p>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 sm:gap-6">
          <div className="flex flex-col">
            <span className="font-mono text-headline-sm text-on-navy tabular-nums">
              {formatClock(train.departureTime)}
            </span>
            <span className="font-label text-label-sm text-on-navy/65">
              {train.origin || "—"}
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1.5">
            <span className="font-label text-label-sm text-on-navy/60 tabular-nums">
              {duration ?? "—"}
            </span>
            <div className="flex w-full items-center gap-2">
              <span className="size-1.5 shrink-0 rounded-full bg-amber" />
              <span className="h-px flex-1 bg-on-navy/25" />
              <TrainFront
                aria-hidden="true"
                className="size-4 shrink-0 text-on-navy/60"
              />
              <span className="h-px flex-1 bg-on-navy/25" />
              <span className="size-1.5 shrink-0 rounded-full bg-on-navy/70" />
            </div>
          </div>

          <div className="flex flex-col text-right">
            <span className="font-mono text-headline-sm text-on-navy tabular-nums">
              {formatClock(train.arrivalTime)}
            </span>
            <span className="font-label text-label-sm text-on-navy/65">
              {train.destination || "—"}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
