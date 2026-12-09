import { X } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

import {
  AccountEmpty,
  AccountErrorState,
} from "@/components/account/AccountStates"
import { PaymentsView } from "@/components/account/PaymentsView"
import { loadSession } from "@/lib/auth-server"
import { loadAccountBookings } from "@/lib/account/server"
import { listAllPayments } from "@/lib/account/summary"

type PaymentsPageProps = {
  searchParams: Promise<{ booking?: string | string[] }>
}

/** Payment history for this account, optionally filtered to one booking. */
export default async function AccountPaymentsPage({
  searchParams,
}: PaymentsPageProps) {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard/passenger/payments")

  const params = await searchParams
  const requested = Array.isArray(params.booking)
    ? params.booking[0]
    : params.booking

  const result = await loadAccountBookings()
  const allPayments = result.bookings ? listAllPayments(result.bookings) : []
  const payments = requested
    ? allPayments.filter((payment) => payment.bookingReference === requested)
    : allPayments

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md text-foreground">
            Payments
          </h1>
          <p className="font-body text-body-md text-muted-foreground">
            Every gateway attempt for your bookings, including failed and
            pending ones.
          </p>
        </div>

        {requested ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm text-muted-foreground">
              Filtered to
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-mono text-label-md text-primary">
              {requested}
              <Link
                href="/dashboard/payments"
                aria-label={`Clear the ${requested} filter`}
                className="rounded-full transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <X aria-hidden="true" className="size-3.5" />
              </Link>
            </span>
          </div>
        ) : null}
      </header>

      {result.error ? (
        <AccountErrorState error={result.error} />
      ) : payments.length > 0 ? (
        <PaymentsView payments={payments} />
      ) : (
        <AccountEmpty
          title={requested ? "No payments for this booking" : "No payments yet"}
          body={
            requested
              ? "This booking has no payment attempt recorded. Clear the filter to see all payments."
              : "Start a payment from a held booking and its attempt will appear here."
          }
          actionHref={requested ? "/dashboard/payments" : "/search"}
          actionLabel={requested ? "Show all payments" : "Find a train"}
        />
      )}
    </div>
  )
}
