import Link from "next/link"

import { Card } from "@/components/ui/card"
import type { PaymentWithBooking } from "@/lib/account/summary"
import { formatDate, formatDateTime } from "@/lib/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import { StatusBadge } from "./StatusBadge"

/** Every payment attempt, newest first, with the booking it belongs to. */
export function PaymentsView({ payments }: { payments: PaymentWithBooking[] }) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="hidden grid-cols-[1.1fr_1.2fr_0.8fr_0.8fr_0.9fr] gap-4 border-b border-border bg-surface-subtle/60 px-5 py-3 font-label text-label-sm text-muted-foreground md:grid">
        <span>Booking</span>
        <span>Transaction</span>
        <span>Amount</span>
        <span>Status</span>
        <span className="text-right">Date</span>
      </div>

      <ul className="divide-y divide-border">
        {payments.map((payment) => (
          <li
            key={payment.tranId}
            className="grid gap-2 px-5 py-4 md:grid-cols-[1.1fr_1.2fr_0.8fr_0.8fr_0.9fr] md:items-center md:gap-4"
          >
            <Link
              href={`/dashboard/passenger/payments?booking=${payment.bookingReference}`}
              className="font-mono text-label-md text-primary underline-offset-4 hover:underline"
            >
              {payment.bookingReference}
            </Link>

            <span className="truncate font-mono text-label-sm text-muted-foreground">
              {payment.tranId}
            </span>

            <span className="font-body text-body-md text-foreground tabular-nums">
              {formatMoneyMinor(payment.amountMinor) ?? "—"}
            </span>

            <span>
              <StatusBadge state={payment.state} />
            </span>

            <span className="font-label text-label-md text-muted-foreground md:text-right">
              {payment.paid
                ? formatDate(payment.paidAt)
                : formatDateTime(payment.initiatedAt)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
