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
 * P-25 booking search. The first page is fetched on the server with the
 * caller's session cookie; the client component owns search, filters, and
 * cursor pagination from there.
 */
export default async function AdminBookingsPage({
  searchParams,
}: BookingsPageProps) {
  const params = await searchParams
  const filters = parseBookingFilters(params)
  const result = await loadBookings(filters)

  return (
    <BookingsView
      role="Admin"
      initialFilters={filters}
      initialPage={result.page}
      initialError={result.error}
    />
  )
}
