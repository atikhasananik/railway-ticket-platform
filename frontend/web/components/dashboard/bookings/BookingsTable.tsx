import { Ban } from "lucide-react"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PaymentBadge } from "@/components/dashboard/bookings/BookingBadges"
import { StateBadge } from "@/components/dashboard/OverviewSections"
import { Reference } from "@/components/dashboard/OperationsPanels"
import { Button } from "@/components/ui/button"
import { formatTravelDate } from "@/lib/dashboard/format"
import { formatDate, formatDateTime } from "@/lib/format"
import { canCancelBooking, type ListedBooking } from "@/lib/bookings/types"
import { formatMoneyMinor } from "@/lib/seats/format"
import { seatClassLabel } from "@/lib/trains/seat-classes"
import { cn } from "@/lib/utils"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}

/** The purchaser's name, falling back to the email the booking always carries. */
function purchaserLabel(booking: ListedBooking): string {
  return booking.purchaser.name ?? booking.purchaser.email
}

export function BookingsTable({
  bookings,
  loading,
  showTotal,
  onCancel,
}: {
  bookings: ListedBooking[]
  loading: boolean
  /** Admin only: an Operator response carries no money field. */
  showTotal: boolean
  onCancel: (booking: ListedBooking) => void
}) {
  return (
    <div
      className={cn(
        "transition-opacity duration-150",
        loading && "pointer-events-none opacity-60"
      )}
      aria-busy={loading}
    >
      <Table>
        <TableCaption className="sr-only">
          Every booking, newest first
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>Reference</TableHead>
            <TableHead className={headClasses}>Purchaser</TableHead>
            <TableHead className={headClasses}>Train</TableHead>
            <TableHead className={headClasses}>Travel</TableHead>
            <TableHead className={headClasses}>Booked</TableHead>
            <TableHead className={headClasses}>State</TableHead>
            <TableHead className={headClasses}>Payment</TableHead>
            {showTotal ? (
              <TableHead className={cn(headClasses, "text-right")}>
                Total
              </TableHead>
            ) : null}
            <TableHead className={cn(headClasses, "pr-5 text-right")}>
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {bookings.map((booking) => (
            <TableRow key={booking.reference} className="h-[72px]">
              <TableCell className="pl-5">
                <div className="flex flex-col gap-0.5">
                  <Reference>{booking.reference}</Reference>
                  <span className="font-label text-label-sm text-muted-foreground">
                    {plural(booking.passengerCount, "passenger")},{" "}
                    {plural(booking.seatCount, "seat")}
                  </span>
                </div>
              </TableCell>

              <TableCell>
                <div className="flex max-w-48 flex-col gap-0.5">
                  <span className="truncate font-label text-label-md font-semibold text-foreground">
                    {purchaserLabel(booking)}
                  </span>
                  {booking.purchaser.name ? (
                    <span className="truncate font-label text-label-sm text-muted-foreground">
                      {booking.purchaser.email}
                    </span>
                  ) : null}
                </div>
              </TableCell>

              <TableCell>
                <div className="flex max-w-48 flex-col gap-0.5">
                  <span className="truncate font-label text-label-md text-foreground">
                    {booking.train.name}
                  </span>
                  <span className="truncate font-label text-label-sm text-muted-foreground">
                    {booking.train.number} · {seatClassLabel(booking.classCode)}{" "}
                    · {booking.coachCode}
                  </span>
                </div>
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground tabular-nums">
                {formatTravelDate(booking.travelDate)}
              </TableCell>

              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-md text-foreground tabular-nums">
                    {formatDate(booking.createdAt)}
                  </span>
                  <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                    Updated {formatDateTime(booking.updatedAt)}
                  </span>
                </div>
              </TableCell>

              <TableCell>
                <StateBadge state={booking.state} />
              </TableCell>

              <TableCell>
                <PaymentBadge paid={booking.paid} paidAt={booking.paidAt} />
              </TableCell>

              {showTotal ? (
                <TableCell className="text-right">
                  <span className="font-label text-label-md font-semibold text-foreground tabular-nums">
                    {formatMoneyMinor(booking.totalMinor) ?? "—"}
                  </span>
                </TableCell>
              ) : null}

              <TableCell className="pr-5 text-right">
                <Button
                  type="button"
                  variant="ghost"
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
                  Cancel
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
