import type { Metadata } from "next"

import { BookingsView } from "@/components/dashboard/bookings/BookingsView"
import { parseBookingFilters } from "@/lib/bookings/query"
import { loadBookings } from "@/lib/bookings/server"

export const metadata: Metadata = {
  title: "Bookings — Railway",
  description:
    "Every booking in the system, searchable by reference or purchaser and filterable by state and travel date.",
}

type BookingsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * P-25 booking search for the Operator console. The API omits every money
 * field for this role, so the shared view renders no total column.
 */
export default async function OperatorBookingsPage({
  searchParams,
}: BookingsPageProps) {
  const params = await searchParams
  const filters = parseBookingFilters(params)
  const result = await loadBookings(filters)

  return (
    <BookingsView
      role="Operator"
      initialFilters={filters}
      initialPage={result.page}
      initialError={result.error}
    />
  )
}
