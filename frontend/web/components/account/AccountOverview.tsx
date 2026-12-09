import {
  ArrowRight,
  CalendarDays,
  Clock3,
  TicketCheck,
  TrainFront,
  Wallet,
} from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AccountBooking } from "@/lib/account/types"
import {
  listAllPayments,
  listTickets,
  listUpcomingBookings,
  paidTotalMinor,
  pendingPaymentCount,
} from "@/lib/account/summary"
import { formatDate } from "@/lib/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import { BookingsView } from "./BookingsView"

function StatCard({
  label,
  value,
  hint,
  href,
}: {
  label: string
  value: string
  hint: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      <Card className="h-full gap-0 py-0 transition-shadow duration-150 group-hover:shadow-sm">
        <CardContent className="flex flex-col gap-1.5 p-5">
          <span className="font-label text-label-sm text-muted-foreground">
            {label}
          </span>
          <span className="font-headline text-headline-sm text-foreground tabular-nums">
            {value}
          </span>
          <span className="font-label text-label-sm text-muted-foreground">
            {hint}
          </span>
        </CardContent>
      </Card>
    </Link>
  )
}

/**
 * Passenger account overview: what is coming up, what is already ticketed,
 * and what was paid. All numbers come from the booking and payment records.
 */
export function AccountOverview({
  name,
  bookings,
}: {
  name: string
  bookings: AccountBooking[]
}) {
  const upcoming = listUpcomingBookings(bookings)
  const tickets = listTickets(bookings)
  const payments = listAllPayments(bookings)
  const nextJourney = upcoming[0] ?? null
  const firstName = name.trim().split(/\s+/)[0] || "traveller"

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-foreground">
          Welcome back, {firstName}
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          Your bookings, tickets, and payments in one place.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Upcoming journeys"
          value={String(upcoming.length)}
          hint={
            nextJourney ? formatDate(nextJourney.travelDate) : "Nothing booked"
          }
          href="/dashboard/passenger/bookings"
        />
        <StatCard
          label="Confirmed tickets"
          value={String(tickets.length)}
          hint="Ready to travel"
          href="/dashboard/passenger/tickets"
        />
        <StatCard
          label="Paid so far"
          value={formatMoneyMinor(paidTotalMinor(bookings)) ?? "৳0"}
          hint={`${payments.filter((payment) => payment.paid).length} verified payments`}
          href="/dashboard/passenger/payments"
        />
        <StatCard
          label="Awaiting payment"
          value={String(pendingPaymentCount(bookings))}
          hint="Gateway still in progress"
          href="/dashboard/passenger/payments"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="gap-0 py-0">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border px-5 py-4">
            <CardTitle className="font-title text-title-md text-foreground">
              Next journey
            </CardTitle>
            <CalendarDays
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          </CardHeader>
          <CardContent className="p-5">
            {nextJourney ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <TrainFront aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p className="font-title text-title-md text-foreground">
                      {nextJourney.trainName}
                    </p>
                    <p className="font-label text-label-md text-muted-foreground">
                      {nextJourney.trainNumber} · {nextJourney.classLabel} ·{" "}
                      {formatDate(nextJourney.travelDate)}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 rounded-lg bg-surface-subtle px-4 py-3">
                  <div>
                    <dt className="font-label text-label-sm text-muted-foreground">
                      Reference
                    </dt>
                    <dd className="mt-0.5 font-mono text-label-md text-foreground">
                      {nextJourney.reference}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-muted-foreground">
                      Seats
                    </dt>
                    <dd className="mt-0.5 font-label text-label-md text-foreground">
                      {nextJourney.seats
                        .map((seat) => seat.displayLabel)
                        .join(", ")}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2">
                  <Button
                    className="h-10 rounded-md px-4"
                    render={<Link href="/dashboard/passenger/tickets" />}
                  >
                    View ticket
                    <ArrowRight aria-hidden="true" className="ml-1 size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 rounded-md px-4"
                    render={
                      <Link
                        href={`/dashboard/passenger/payments?booking=${nextJourney.reference}`}
                      />
                    }
                  >
                    Payment history
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 py-6">
                <p className="font-body text-body-md text-muted-foreground">
                  No upcoming journey. Search a route and hold a seat to get
                  started.
                </p>
                <Button
                  className="h-10 rounded-md px-4"
                  render={<Link href="/search" />}
                >
                  Search trains
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border px-5 py-4">
            <CardTitle className="font-title text-title-md text-foreground">
              Latest payment
            </CardTitle>
            <Wallet
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          </CardHeader>
          <CardContent className="p-5">
            {payments[0] ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-label-md text-foreground">
                    {payments[0].bookingReference}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-transparent bg-surface-subtle font-label text-label-sm text-muted-foreground"
                  >
                    {payments[0].state}
                  </Badge>
                </div>
                <p className="font-headline text-headline-md text-foreground tabular-nums">
                  {formatMoneyMinor(payments[0].amountMinor) ?? "—"}
                </p>
                <p className="flex items-center gap-1.5 font-label text-label-md text-muted-foreground">
                  <Clock3 aria-hidden="true" className="size-3.5" />
                  {payments[0].paid
                    ? `Paid ${formatDate(payments[0].paidAt)}`
                    : `Started ${formatDate(payments[0].initiatedAt)}`}
                </p>
                <Link
                  href="/dashboard/passenger/payments"
                  className="mt-1 inline-flex min-h-9 items-center gap-1 rounded-md font-label text-label-md text-primary hover:underline"
                >
                  All payments
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-2 py-6">
                <TicketCheck
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
                <p className="font-body text-body-md text-muted-foreground">
                  No payment yet. A payment starts from the review page of a
                  held booking.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-title text-title-md text-foreground">
            Recent bookings
          </h2>
          <Link
            href="/dashboard/passenger/bookings"
            className="inline-flex min-h-9 items-center gap-1 rounded-md font-label text-label-md text-primary hover:underline"
          >
            View all
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        {bookings.length > 0 ? (
          <BookingsView bookings={bookings.slice(0, 3)} />
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-surface-subtle/40 px-6 py-10 text-center font-body text-body-md text-muted-foreground">
            No bookings yet. Your first held seat appears here.
          </div>
        )}
      </section>
    </div>
  )
}
