import { redirect } from "next/navigation"

import { BookingsView } from "@/components/account/BookingsView"
import {
  AccountEmpty,
  AccountErrorState,
} from "@/components/account/AccountStates"
import { loadSession } from "@/lib/auth-server"
import { loadAccountBookings } from "@/lib/account/server"

/** P-18 my bookings. */
export default async function AccountBookingsPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard/passenger/bookings")

  const result = await loadAccountBookings()

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-foreground">
          My bookings
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          Every seat hold, confirmed journey, and closed booking on this
          account.
        </p>
      </header>

      {result.error ? (
        <AccountErrorState error={result.error} />
      ) : result.bookings.length > 0 ? (
        <BookingsView bookings={result.bookings} />
      ) : (
        <AccountEmpty
          title="No bookings yet"
          body="Search a route, pick a seat, and your booking will appear here."
        />
      )}
    </div>
  )
}
