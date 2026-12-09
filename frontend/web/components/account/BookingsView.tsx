import { ArrowRight, CalendarDays, TrainFront, Users } from "lucide-react"
import Link from "next/link"

import { Card, CardContent } from "@/components/ui/card"
import type { AccountBooking } from "@/lib/account/types"
import { formatDate } from "@/lib/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import { StatusBadge } from "./StatusBadge"

function latestPaymentLabel(booking: AccountBooking): string {
  const latest = booking.payments.at(-1)
  if (!latest) return "No payment started"
  if (latest.paid) return `Paid ${formatDate(latest.paidAt)}`
  return `Payment ${latest.state.toLowerCase()}`
}

/** Every booking the passenger owns, with its payment summary. */
export function BookingsView({ bookings }: { bookings: AccountBooking[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {bookings.map((booking) => (
        <li key={booking.reference}>
          <Card className="gap-0 py-0">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <TrainFront aria-hidden="true" className="size-5" />
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-foreground">
                      {booking.trainName}
                    </h2>
                    <span className="font-label text-label-sm text-muted-foreground">
                      {booking.trainNumber} · {booking.classLabel}
                    </span>
                    <StatusBadge state={booking.state} />
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-label-md text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-3.5" />
                      {formatDate(booking.travelDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users aria-hidden="true" className="size-3.5" />
                      {booking.passengerCount}{" "}
                      {booking.passengerCount === 1
                        ? "passenger"
                        : "passengers"}
                    </span>
                    <span>
                      {booking.seats
                        .map((seat) => seat.displayLabel)
                        .join(", ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p className="font-headline text-headline-sm text-foreground tabular-nums">
                    {formatMoneyMinor(booking.totalMinor) ?? "—"}
                  </p>
                  <p className="font-label text-label-sm text-muted-foreground">
                    {latestPaymentLabel(booking)}
                  </p>
                </div>
                <Link
                  href={`/dashboard/passenger/payments?booking=${booking.reference}`}
                  className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 font-label text-label-md text-primary transition-colors duration-150 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Payments
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}
