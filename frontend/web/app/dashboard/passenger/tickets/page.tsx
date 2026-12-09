import { redirect } from "next/navigation"

import {
  AccountEmpty,
  AccountErrorState,
} from "@/components/account/AccountStates"
import { TicketsView } from "@/components/account/TicketsView"
import { loadSession } from "@/lib/auth-server"
import { loadAccountBookings } from "@/lib/account/server"
import { listTickets } from "@/lib/account/summary"

/**
 * Confirmed bookings presented as tickets. A booking only reaches `Confirmed`
 * after the server validates the payment, so nothing unpaid appears here.
 */
export default async function AccountTicketsPage() {
  const session = await loadSession()
  if (!session) redirect("/login?next=/dashboard/passenger/tickets")

  const result = await loadAccountBookings()
  const tickets = result.bookings ? listTickets(result.bookings) : []

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-foreground">
          Tickets
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          Confirmed journeys, ready to show at the station.
        </p>
      </header>

      {result.error ? (
        <AccountErrorState error={result.error} />
      ) : tickets.length > 0 ? (
        <TicketsView bookings={tickets} />
      ) : (
        <AccountEmpty
          title="No tickets yet"
          body="A booking appears here after the payment gateway confirms it."
        />
      )}
    </div>
  )
}
