import { TrainFront } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { trainStatusLabels } from "@/config/trains"
import { cn } from "@/lib/utils"
import type { IDefaultComposition, Train } from "@/lib/trains/types"

function formatFare(fare: number | undefined): string | null {
  return fare != null ? `৳${fare.toLocaleString()}` : null
}

/** `HH:mm` from an ISO timestamp (UTC), or `—`. */
function formatClock(iso: string | undefined): string {
  if (!iso) return "—"
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(11, 16)
}

/** `Xh Ym` between two ISO timestamps, or null. */
function formatDuration(
  startIso: string | undefined,
  endIso: string | undefined
): string | null {
  if (!startIso || !endIso) return null
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime()
  if (Number.isNaN(ms) || ms <= 0) return null

  const totalMinutes = Math.round(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}

/** One travel class from the composition. Fares are not per class in the model. */
function ClassChip({ coach }: { coach: IDefaultComposition }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
      <span className="font-label text-label-lg text-foreground">
        {coach.classCode || coach.coachCode || "Class"}
      </span>
      {coach.seatCount != null ? (
        <span className="font-label text-label-sm text-muted-foreground tabular-nums">
          {coach.seatCount} seats
        </span>
      ) : null}
    </span>
  )
}

/**
 * Reusable service card matching P-02: train header, journey timeline, and a
 * class/fare row with a primary CTA. No invented classes, fares, or seats.
 */
export function TrainCard({ train }: { train: Train }) {
  const fare = formatFare(train.fare)
  const duration = formatDuration(train.departureTime, train.arrivalTime)
  const composition = train.defaultComposition ?? []
  const retired = train.status === "retired"
  const route =
    train.origin || train.destination
      ? `${train.origin ?? "—"} → ${train.destination ?? "—"}`
      : null

  return (
    <Card className="gap-4 rounded-lg border border-border shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle className="font-title text-title-md text-foreground">
              {train.name} {train.number}
            </CardTitle>
            <Badge
              variant="outline"
              className={cn(
                "h-6 rounded-full border-transparent px-2.5 font-label text-label-sm",
                retired
                  ? "bg-surface-subtle text-muted-foreground"
                  : "bg-success-surface text-on-success-surface"
              )}
            >
              {trainStatusLabels[train.status]}
            </Badge>
          </div>
          <span className="font-label text-label-sm text-muted-foreground">
            {train.operatorName}
            {route ? ` · ${route}` : ""}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        {/* Journey timeline: departure · real duration · arrival */}
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-6">
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-foreground tabular-nums">
              {formatClock(train.departureTime)}
            </span>
            <span className="font-label text-label-md text-muted-foreground">
              {train.origin ?? "—"}
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1 px-2 sm:px-3">
            <span className="font-label text-label-sm text-muted-foreground tabular-nums">
              {duration ?? "—"}
            </span>
            <div className="flex w-full items-center gap-2">
              <span className="size-2 shrink-0 rounded-full border-2 border-primary bg-card" />
              <span className="h-px flex-1 bg-border" />
              <TrainFront
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="h-px flex-1 bg-border" />
              <span className="size-2 shrink-0 rounded-full bg-primary" />
            </div>
          </div>

          <div className="flex flex-col text-right">
            <span className="font-headline text-headline-sm text-foreground tabular-nums">
              {formatClock(train.arrivalTime)}
            </span>
            <span className="font-label text-label-md text-muted-foreground">
              {train.destination ?? "—"}
            </span>
          </div>
        </div>
      </CardContent>

      {/* Classes, fare, and action */}
      <CardFooter className="flex-col items-stretch gap-4 border-t border-border bg-transparent sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {composition.length > 0 ? (
            composition.map((coach, index) => (
              <ClassChip key={`${coach.coachCode}-${index}`} coach={coach} />
            ))
          ) : (
            <span className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
              <span className="font-label text-label-lg text-foreground">
                Seats
              </span>
              {train.capacity != null ? (
                <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                  {train.capacity} available
                </span>
              ) : null}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          {fare ? (
            <span className="font-label text-label-md text-muted-foreground">
              From{" "}
              <span className="font-label text-label-lg text-primary tabular-nums">
                {fare}
              </span>
            </span>
          ) : null}
          <Button className="h-11 shrink-0 rounded-md px-5">View seats</Button>
        </div>
      </CardFooter>
    </Card>
  )
}
