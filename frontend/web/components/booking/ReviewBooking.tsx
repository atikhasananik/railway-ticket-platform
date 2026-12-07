"use client"

import Link from "next/link"
import { LockKeyhole, TriangleAlert } from "lucide-react"

import { JourneySummary } from "@/components/booking/JourneySummary"
import { useBookingDraft } from "@/components/booking/BookingDraftProvider"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import { genderLabel } from "@/lib/booking/draft"
import { formatFare } from "@/lib/trains/format"
import { seatClassLabel } from "@/lib/trains/seat-classes"
import type { Train } from "@/lib/trains/types"

/**
 * P-06 review step. Renders the in-memory draft only; no hold, booking,
 * payment, or ticket exists, so the primary action stays disabled.
 */
export function ReviewBooking({ train }: { train: Train }) {
  const { draft } = useBookingDraft()
  const currentDraft = draft && draft.trainId === train._id ? draft : null

  if (!currentDraft) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="font-headline text-headline-sm text-foreground">
          Your details are not loaded
        </h2>
        <p className="max-w-xl font-body text-body-md text-muted-foreground">
          Passenger details are kept in this tab only and clear when it reloads.
          Start again from the seat step to re-enter them.
        </p>
        <div className="mt-1">
          <Button
            className="h-11 rounded-md px-5"
            render={<Link href={`/trains/${train._id}/seats`} />}
          >
            Start again
          </Button>
        </div>
      </div>
    )
  }

  const classLabel = seatClassLabel(currentDraft.classCode)
  const coachCode = currentDraft.coachCode
  const passengerCount = currentDraft.passengers.length
  const fare = formatFare(train.fare)
  const coachQuery = coachCode ? `&coach=${encodeURIComponent(coachCode)}` : ""
  const seatsHref = `/trains/${train._id}/seats?class=${encodeURIComponent(
    currentDraft.classCode
  )}${coachQuery}&passengers=${passengerCount}`
  const passengersHref = `/trains/${train._id}/passengers?class=${encodeURIComponent(
    currentDraft.classCode
  )}${coachQuery}&passengers=${passengerCount}`

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="flex flex-col gap-6">
        <div className="flex gap-3 rounded-lg border border-border bg-info-surface px-4 py-3 text-on-info-surface">
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0"
          />
          <p className="font-label text-label-md">
            This is a preview. No booking, hold, payment, or ticket has been
            created, and your details stay in this tab.
          </p>
        </div>

        <JourneySummary
          train={train}
          classLabel={classLabel}
          coachCode={coachCode}
          changeHref={seatsHref}
        />

        <section
          aria-labelledby="review-passengers-heading"
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2
                id="review-passengers-heading"
                className="font-title text-title-md text-foreground"
              >
                Passengers
              </h2>
              <p className="font-label text-label-sm text-muted-foreground">
                {passengerCount}{" "}
                {passengerCount === 1 ? "passenger" : "passengers"} ·{" "}
                {classLabel}
                {coachCode ? ` · Coach ${coachCode}` : ""}
              </p>
            </div>
            <Link
              href={passengersHref}
              className="shrink-0 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Change
            </Link>
          </div>

          <ul className="flex flex-col divide-y divide-border border-t border-border">
            {currentDraft.passengers.map((passenger, index) => (
              <li
                key={`${passenger.fullName}-${index}`}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="font-label text-label-lg text-foreground">
                    {index + 1}. {passenger.fullName}
                  </p>
                  <p className="font-label text-label-sm text-muted-foreground">
                    {formatDate(passenger.dateOfBirth)} ·{" "}
                    {genderLabel(passenger.gender)}
                    {passenger.isPurchaser ? " · Purchaser" : ""}
                  </p>
                </div>
                <span className="shrink-0 font-label text-label-md text-foreground tabular-nums">
                  {fare ?? "—"}
                </span>
              </li>
            ))}
          </ul>

          <p className="font-label text-label-sm text-muted-foreground">
            Seat numbers are assigned when booking opens. No seat is held for
            this preview.
          </p>
        </section>

        <section
          aria-labelledby="before-you-pay-heading"
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2
            id="before-you-pay-heading"
            className="font-title text-title-md text-foreground"
          >
            Before you pay
          </h2>
          <ul className="flex flex-col gap-2.5">
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Seats are held for a limited time once booking opens. The hold
                period is set by policy and is not shown yet.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Payment is handled by SSLCommerz. We never see your card
                details.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Cancellation and fare rules will be shown when booking opens.
              </p>
            </li>
          </ul>
        </section>
      </div>

      <aside aria-label="Fare summary" className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-md text-foreground">
                Fare summary
              </h2>
              <p className="font-label text-label-sm text-muted-foreground">
                Step 4 of 4
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-warning-surface px-2.5 py-1 font-label text-label-sm text-on-warning-surface">
              Preview
            </span>
          </div>

          <dl className="flex flex-col gap-3 border-t border-border px-5 py-4 font-label text-label-md">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Fare per seat</dt>
              <dd className="text-right text-foreground tabular-nums">
                {fare ?? "Set at checkout"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Passengers</dt>
              <dd className="text-right text-foreground tabular-nums">
                {passengerCount}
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
                Total
              </span>
              <span className="text-right font-label text-label-sm text-muted-foreground">
                Calculated by the server
              </span>
            </div>

            <Button
              type="button"
              disabled
              aria-describedby="review-pay-reason"
              className="mt-4 h-12 w-full gap-2 rounded-md"
            >
              <LockKeyhole aria-hidden="true" className="size-4" />
              Confirm and pay
            </Button>
            <p
              id="review-pay-reason"
              className="mt-3 text-center font-label text-label-sm text-muted-foreground"
            >
              Booking and payment are not open yet. No hold has been created.
            </p>

            <Link
              href={passengersHref}
              className="mt-3 inline-flex w-full items-center justify-center font-label text-label-lg text-primary hover:underline"
            >
              Back to passenger details
            </Link>
          </div>
        </div>
      </aside>
    </div>
  )
}
