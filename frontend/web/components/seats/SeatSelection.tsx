"use client"

import { useState } from "react"
import Link from "next/link"
import { Info, LockKeyhole, TriangleAlert } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatFare } from "@/lib/trains/format"
import {
  GENERAL_CLASS_CODE,
  type SeatClassOption,
} from "@/lib/trains/seat-classes"
import type { TrainStatus } from "@/lib/trains/types"
import { cn } from "@/lib/utils"

type SeatSelectionProps = {
  trainId: string
  trainNumber: string
  trainName: string
  origin: string
  destination: string
  status: TrainStatus
  passengers: number
  classes: SeatClassOption[]
  /** Class carried back from the passenger step, if any. */
  initialClassCode?: string
  initialCoachCode?: string
}

/** One selectable class. Native radio input keeps arrow-key navigation. */
function ClassOption({
  option,
  selected,
  onSelect,
}: {
  option: SeatClassOption
  selected: boolean
  onSelect: () => void
}) {
  const fare = formatFare(option.fare)
  const isGeneral = option.classCode === GENERAL_CLASS_CODE

  return (
    <label className="block cursor-pointer">
      <input
        type="radio"
        name="seat-class"
        value={option.id}
        checked={selected}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex items-center gap-3.5 rounded-lg border bg-background p-4 transition-colors sm:p-5",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
          selected
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border",
            selected ? "border-primary" : "border-muted-foreground/40"
          )}
        >
          {selected ? (
            <span className="size-2.5 rounded-full bg-primary" />
          ) : null}
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-title text-title-md text-foreground">
              {option.label}
            </span>
            {option.coachCode ? (
              <Badge
                variant="outline"
                className="h-5 rounded-md border-border px-2 font-label text-label-sm text-muted-foreground"
              >
                Coach {option.coachCode}
              </Badge>
            ) : null}
          </span>
          <span className="font-label text-label-md text-muted-foreground">
            {isGeneral
              ? `${option.seatCount ?? "—"} seats on this train`
              : `${option.seatCount ?? "—"} seats in this coach`}
          </span>
        </span>

        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="font-label text-label-lg text-foreground tabular-nums">
            {fare ?? "Set at checkout"}
          </span>
          {fare ? (
            <span className="font-label text-label-sm text-muted-foreground">
              per seat
            </span>
          ) : null}
        </span>
      </span>
    </label>
  )
}

/**
 * P-04 seat step, docs-compliant until DQ-10 is answered: the visitor picks a
 * class and continues to passenger details. No seat number is assigned and no
 * inventory is held until the booking engine exists.
 */
export function SeatSelection({
  trainId,
  trainNumber,
  trainName,
  origin,
  destination,
  status,
  passengers,
  classes,
  initialClassCode,
  initialCoachCode,
}: SeatSelectionProps) {
  const initialOption =
    classes.find(
      (option) =>
        option.classCode === (initialClassCode ?? "") &&
        (option.coachCode ?? "") === (initialCoachCode ?? "")
    ) ??
    classes.find((option) => option.classCode === (initialClassCode ?? "")) ??
    classes[0]

  const [selectedId, setSelectedId] = useState(initialOption.id)
  const selected =
    classes.find((option) => option.id === selectedId) ?? classes[0]
  const fare = formatFare(selected.fare)
  const retired = status === "retired"
  const passengerHref = `/trains/${trainId}/passengers?class=${encodeURIComponent(
    selected.classCode
  )}${
    selected.coachCode ? `&coach=${encodeURIComponent(selected.coachCode)}` : ""
  }&passengers=${passengers}`

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="flex flex-col gap-6">
        <section
          aria-labelledby="seat-class-heading"
          className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="seat-class-heading"
              className="font-title text-title-md text-foreground"
            >
              Choose your class
            </h2>
            <p className="font-body text-label-md text-muted-foreground">
              {classes.length === 1
                ? "One seating option is recorded for this train."
                : `${classes.length} classes are recorded for this train.`}
            </p>
          </div>

          {retired ? (
            <div className="flex gap-3 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 text-on-warning-surface">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <p className="font-label text-label-md">
                This train is retired, so it is not bookable. Its classes and
                capacity are shown for reference.
              </p>
            </div>
          ) : (
            <div className="flex gap-3 rounded-lg border border-border bg-info-surface px-4 py-3 text-on-info-surface">
              <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p className="font-label text-label-md">
                Seat maps and live availability are not open yet. Choose a class
                to continue to passenger details; no seat is assigned or held
                here.
              </p>
            </div>
          )}

          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Travel class</legend>
            {classes.map((option) => (
              <ClassOption
                key={option.id}
                option={option}
                selected={option.id === selected.id}
                onSelect={() => setSelectedId(option.id)}
              />
            ))}
          </fieldset>

          {classes.length > 1 ? (
            <p className="font-label text-label-sm text-muted-foreground">
              This catalogue records one fare per train. Per-class fares are
              confirmed at checkout.
            </p>
          ) : null}
        </section>

        <section
          aria-labelledby="seat-notes-heading"
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2
            id="seat-notes-heading"
            className="font-title text-title-md text-foreground"
          >
            Before you book
          </h2>
          <ul className="flex flex-col gap-2.5">
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Seats are assigned per journey segment, not for the whole train
                route.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                The server checks availability when you reserve. This page does
                not hold a seat.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Fares and totals are confirmed by the server at checkout.
              </p>
            </li>
          </ul>
        </section>
      </div>

      <aside aria-label="Your selection" className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="font-title text-title-md text-foreground">
                Your selection
              </h2>
              <p className="truncate font-label text-label-sm text-muted-foreground">
                {trainName} {trainNumber}
              </p>
            </div>
            <Badge className="h-6 shrink-0 rounded-full border-transparent bg-warning-surface px-2.5 font-label text-label-sm text-on-warning-surface">
              No hold
            </Badge>
          </div>

          <dl className="flex flex-col gap-3 border-t border-border px-5 py-4 font-label text-label-md">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Class</dt>
              <dd className="text-right text-foreground">{selected.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">
                {selected.coachCode ? "Coach" : "Seating"}
              </dt>
              <dd className="text-right text-foreground">
                {selected.coachCode ?? "Unassigned"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Route</dt>
              <dd className="text-right text-foreground">
                {origin || "—"} → {destination || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Passengers</dt>
              <dd className="text-right text-foreground tabular-nums">
                {passengers}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Fare per seat</dt>
              <dd className="text-right text-foreground tabular-nums">
                {fare ?? "Set at checkout"}
              </dd>
            </div>
          </dl>

          <div className="relative border-t border-dashed border-border px-5 py-4">
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -left-2.5 size-5 rounded-full border border-border bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -right-2.5 size-5 rounded-full border border-border bg-background"
            />

            <div className="flex items-start justify-between gap-3">
              <span className="font-title text-title-md text-foreground">
                Amount due
              </span>
              <span className="text-right font-label text-label-sm text-muted-foreground">
                Calculated at checkout
              </span>
            </div>

            {retired ? (
              <Button
                type="button"
                disabled
                aria-describedby="seats-continue-reason"
                className="mt-4 h-12 w-full gap-2 rounded-md"
              >
                <LockKeyhole aria-hidden="true" className="size-4" />
                Continue to passengers
              </Button>
            ) : (
              <Button
                type="button"
                render={<Link href={passengerHref} />}
                aria-describedby="seats-continue-reason"
                className="mt-4 h-12 w-full rounded-md"
              >
                Continue to passengers
              </Button>
            )}
            <p
              id="seats-continue-reason"
              className="mt-3 text-center font-label text-label-sm text-muted-foreground"
            >
              {retired
                ? "This service is retired. Continue is unavailable."
                : "Seat numbers are assigned when booking opens. Nothing is held yet."}
            </p>

            <Link
              href="/search"
              className="mt-3 inline-flex w-full items-center justify-center font-label text-label-lg text-primary hover:underline"
            >
              Back to search results
            </Link>
          </div>
        </div>
      </aside>
    </div>
  )
}
