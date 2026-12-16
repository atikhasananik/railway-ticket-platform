import { Ban } from "lucide-react"

import { PaymentBadge } from "@/components/dashboard/bookings/BookingBadges"
import { StateBadge } from "@/components/dashboard/OverviewSections"
import { Button } from "@/components/ui/button"
import { canCancelBooking, type ListedBooking } from "@/lib/bookings/types"
import { formatTravelDate } from "@/lib/dashboard/format"
import { formatDate, formatDateTime } from "@/lib/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import { seatClassLabel } from "@/lib/trains/seat-classes"
import { cn } from "@/lib/utils"

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}

/** Card rows for narrow screens; the table returns at `xl`. */
export function BookingsMobileList({
  bookings,
  loading,
  showTotal,
  onCancel,
}: {
  bookings: ListedBooking[]
  loading: boolean
  showTotal: boolean
  onCancel: (booking: ListedBooking) => void
}) {
  return (
    <ul
      aria-busy={loading}
      className={cn(
        "flex flex-col gap-3 p-3 transition-opacity duration-150 sm:grid sm:grid-cols-2 sm:p-4 xl:hidden",
        loading && "pointer-events-none opacity-60"
      )}
    >
      {bookings.map((booking) => (
        <li
          key={booking.reference}
          className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-mono-md text-foreground">
                {booking.reference}
              </p>
              <p className="truncate font-label text-label-md text-foreground">
                {booking.purchaser.name ?? booking.purchaser.email}
              </p>
              {booking.purchaser.name ? (
                <p className="truncate font-label text-label-sm text-muted-foreground">
                  {booking.purchaser.email}
                </p>
              ) : null}
            </div>
            <StateBadge state={booking.state} />
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 font-label text-label-sm">
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Train</dt>
              <dd className="text-foreground">{booking.train.name}</dd>
              <dd className="text-muted-foreground tabular-nums">
                {booking.train.number} · {seatClassLabel(booking.classCode)} ·{" "}
                {booking.coachCode}
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Travel</dt>
              <dd className="text-foreground tabular-nums">
                {formatTravelDate(booking.travelDate)}
              </dd>
              <dd className="text-muted-foreground">
                {plural(booking.passengerCount, "passenger")}
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Booked</dt>
              <dd className="text-foreground tabular-nums">
                {formatDate(booking.createdAt)}
              </dd>
              <dd className="text-muted-foreground tabular-nums">
                Updated {formatDateTime(booking.updatedAt)}
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Payment</dt>
              <dd>
                <PaymentBadge paid={booking.paid} paidAt={booking.paidAt} />
              </dd>
            </div>

            {showTotal ? (
              <div className="col-span-2 flex items-center justify-between border-t border-border pt-2.5">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="font-label text-label-md font-semibold text-foreground tabular-nums">
                  {formatMoneyMinor(booking.totalMinor) ?? "—"}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCancel(booking)}
              disabled={!canCancelBooking(booking.state)}
              aria-label={`Cancel booking ${booking.reference}`}
              title={
                canCancelBooking(booking.state)
                  ? "Cancel this booking and refund any captured amount"
                  : `A booking in state ${booking.state} cannot be cancelled.`
              }
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Ban aria-hidden="true" />
              Cancel booking
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
