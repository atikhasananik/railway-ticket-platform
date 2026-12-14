"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { LockKeyhole, TimerOff } from "lucide-react"

import { JourneySummary } from "@/components/booking/JourneySummary"
import { ReleaseHoldButton } from "@/components/booking/ReleaseHoldButton"
import { HoldCountdown } from "@/components/seats/HoldCountdown"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import { genderLabel, type Gender } from "@/lib/booking/draft"
import { initPayment } from "@/lib/payments/api"
import { safeCheckoutUrl } from "@/lib/payments/checkout"
import { formatMoneyMinor } from "@/lib/seats/format"
import type { SeatHold } from "@/lib/seats/types"
import type { Train } from "@/lib/trains/types"

type ReviewBookingProps = {
  train: Train
  hold: SeatHold
}

/**
 * P-06 review step for a server-held booking. Everything shown here comes from
 * the hold: seats, passengers, and server-computed totals. The server also
 * provides the SSLCommerz checkout URL, so the browser never talks to the
 * gateway directly.
 */
export function ReviewBooking({ train, hold }: ReviewBookingProps) {
  const [expired, setExpired] = useState(hold.remainingSeconds <= 0)
  const [paying, setPaying] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const payingRef = useRef(false)

  const passengerCount = hold.seats.length
  const fare = formatMoneyMinor(hold.fareMinor)
  const total = formatMoneyMinor(hold.totalMinor)
  const coachQuery = hold.coachCode
    ? `&coach=${encodeURIComponent(hold.coachCode)}`
    : ""
  const seatsHref = `/trains/${train._id}/seats?date=${encodeURIComponent(
    hold.travelDate
  )}&class=${encodeURIComponent(hold.classCode)}${coachQuery}&passengers=${passengerCount}`
  const passengersHref = `/trains/${train._id}/passengers?hold=${encodeURIComponent(
    hold.reference
  )}`

  async function handleConfirmAndPay() {
    if (payingRef.current || expired) return

    payingRef.current = true
    setPaying(true)
    setPaymentError(null)

    try {
      const payment = await initPayment(hold.reference)
      // The destination is chosen by the API, and this is where the passenger
      // types card details, so the address is checked instead of trusted.
      const checkoutUrl = safeCheckoutUrl(payment.checkoutUrl)

      if (!checkoutUrl) {
        setPaymentError(
          "The payment service returned an address this site does not recognise. Nothing was charged here; please try again."
        )
        return
      }

      window.location.assign(checkoutUrl)
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Could not start the payment. Try again."
      )
    } finally {
      payingRef.current = false
      setPaying(false)
    }
  }

  if (expired) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-on-danger-surface">
          <TimerOff aria-hidden="true" className="size-5" />
        </span>
        <h2 className="font-headline text-headline-sm text-foreground">
          Your seat hold expired
        </h2>
        <p className="max-w-xl font-body text-body-md text-muted-foreground">
          The seats were released to other passengers. Choose them again to
          restart the booking.
        </p>
        <div className="mt-1">
          <Button
            className="h-11 rounded-md px-5"
            render={<Link href={seatsHref} />}
          >
            Choose seats again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="flex flex-col gap-6">
        <div className="flex gap-3 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 text-on-warning-surface">
          <LockKeyhole aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p className="font-label text-label-md">
            Your seats are held on the server until the timer in the summary
            runs out. Entering passenger details or reviewing the booking does
            not extend the hold.
          </p>
        </div>

        <JourneySummary
          train={train}
          travelDate={hold.travelDate}
          classLabel={hold.classLabel}
          coachCode={hold.coachCode}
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
                {hold.classLabel} · Coach {hold.coachCode}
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
            {hold.passengers.map((passenger, index) => (
              <li
                key={passenger.passengerId}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="flex flex-wrap items-center gap-2 font-label text-label-lg text-foreground">
                    {index + 1}. {passenger.fullName}
                    {passenger.isPurchaser ? (
                      <Badge className="h-5 rounded-full border-transparent bg-success-surface px-2 font-label text-[11px] text-on-success-surface">
                        Purchaser
                      </Badge>
                    ) : null}
                  </p>
                  <p className="font-label text-label-sm text-muted-foreground">
                    {formatDate(passenger.dateOfBirth)} ·{" "}
                    {genderLabel(passenger.gender as Gender)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="font-mono text-label-md text-foreground">
                    Seat {passenger.seat.displayLabel}
                  </span>
                  <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                    {fare ?? "—"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {hold.contact ? (
          <section
            aria-labelledby="review-contact-heading"
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <h2
              id="review-contact-heading"
              className="font-title text-title-md text-foreground"
            >
              Contact
            </h2>
            <p className="font-label text-label-lg text-foreground">
              {hold.contact.name}
            </p>
            <p className="font-label text-label-md text-muted-foreground">
              {hold.contact.email}
            </p>
          </section>
        ) : null}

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
                Seats stay reserved only for the countdown shown here. If it
                reaches zero, they go back on sale.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Payment is handled by SSLCommerz. We never see your card
                details, and a ticket is issued only after the server verifies
                the payment.
              </p>
            </li>
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full bg-primary"
              />
              <p className="font-body text-label-md text-muted-foreground">
                Cancellation and fare rules will be shown here once the payment
                step is connected.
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
            <HoldCountdown
              expiresAt={hold.expiresAt}
              onExpired={() => setExpired(true)}
            />
          </div>

          <dl className="flex flex-col gap-3 border-t border-border px-5 py-4 font-label text-label-md">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Class</dt>
              <dd className="text-right text-foreground">{hold.classLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Coach</dt>
              <dd className="text-right text-foreground">{hold.coachCode}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Seats</dt>
              <dd className="text-right font-mono text-foreground">
                {hold.seats.map((seat) => seat.displayLabel).join(", ")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Passengers</dt>
              <dd className="text-right text-foreground tabular-nums">
                {passengerCount}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Fare per seat</dt>
              <dd className="text-right text-foreground tabular-nums">
                {fare ?? "—"}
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

            <div className="flex items-baseline justify-between gap-3">
              <span className="font-title text-title-md text-foreground">
                Total
              </span>
              <span className="text-right font-label text-title-md text-foreground tabular-nums">
                {total ?? "—"}
              </span>
            </div>
            <p className="mt-1 text-right font-label text-label-sm text-muted-foreground">
              Calculated by the server
            </p>

            <Button
              type="button"
              onClick={handleConfirmAndPay}
              disabled={paying || expired}
              aria-busy={paying}
              aria-describedby="review-pay-reason"
              className="mt-4 h-12 w-full gap-2 rounded-md"
            >
              <LockKeyhole aria-hidden="true" className="size-4" />
              {paying ? "Starting payment…" : "Confirm and pay"}
            </Button>
            <p
              id="review-pay-reason"
              className="mt-3 text-center font-label text-label-sm text-muted-foreground"
            >
              Payment is not connected yet, so the hold cannot be confirmed.
              Your seats stay held for the countdown above.
            </p>

            {paymentError ? (
              <p
                role="alert"
                className="mt-2 text-center font-label text-label-sm text-on-danger-surface"
              >
                {paymentError}
              </p>
            ) : null}

            <Link
              href={passengersHref}
              className="mt-3 inline-flex w-full items-center justify-center font-label text-label-lg text-primary hover:underline"
            >
              Back to passenger details
            </Link>

            <div className="mt-3 flex justify-center border-t border-border pt-3">
              <ReleaseHoldButton
                reference={hold.reference}
                href={seatsHref}
                label="Release seats and start over"
              />
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
