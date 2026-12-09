import { CalendarDays, Info, TrainFront } from "lucide-react"

import { Card } from "@/components/ui/card"
import type { AccountBooking } from "@/lib/account/types"
import { formatDate } from "@/lib/format"
import { formatMoneyMinor } from "@/lib/seats/format"

/**
 * A confirmed booking shown as a ticket. Real ticket documents are not issued
 * yet, so this presents the verified booking: reference, journey, passenger,
 * and seat. Nothing here is available before payment succeeds.
 */
export function TicketsView({ bookings }: { bookings: AccountBooking[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {bookings.map((booking) => (
        <li key={booking.reference}>
          <Card className="gap-0 overflow-hidden py-0">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-navy px-5 py-3 text-white">
              <span className="font-label text-label-md tracking-[0.14em] uppercase">
                Railway
              </span>
              <span className="font-label text-label-sm text-white/80">
                {booking.classLabel} · {booking.trainNumber}
              </span>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="font-label text-label-sm text-muted-foreground">
                  Journey
                </p>
                <p className="mt-1 flex items-center gap-2 font-title text-headline-sm text-foreground">
                  <TrainFront aria-hidden="true" className="size-4" />
                  {booking.trainName}
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-body text-body-md text-muted-foreground">
                  <CalendarDays aria-hidden="true" className="size-3.5" />
                  {formatDate(booking.travelDate)} · Coach {booking.coachCode}
                </p>

                <div className="mt-4 flex flex-col gap-2">
                  {booking.passengers.map((passenger) => (
                    <div
                      key={`${passenger.fullName}-${passenger.seatLabel}`}
                      className="flex items-center justify-between gap-3 rounded-md bg-surface-subtle px-3 py-2"
                    >
                      <span className="font-body text-body-md text-foreground">
                        {passenger.fullName}
                      </span>
                      <span className="font-label text-label-md text-foreground tabular-nums">
                        Seat {passenger.seatLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-dashed border-border pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <div>
                  <p className="font-label text-label-sm text-muted-foreground">
                    Booking reference
                  </p>
                  <p className="mt-1 font-mono text-title-md tracking-wider text-foreground">
                    {booking.reference}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-muted-foreground">
                    Paid
                  </p>
                  <p className="mt-1 font-headline text-headline-sm text-foreground tabular-nums">
                    {formatMoneyMinor(booking.totalMinor) ?? "—"}
                  </p>
                  <p className="font-label text-label-sm text-on-success-surface">
                    {booking.paid ? "Payment verified" : "Confirmed"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 border-t border-border bg-surface-subtle/50 px-5 py-3 font-body text-label-md text-muted-foreground">
              <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              Show this reference and a photo ID when boarding. A separate
              ticket document is issued after the verified payment.
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
