import {
  emptyBookingFilters,
  isBookingState,
  isTravelDate,
  type BookingFilters,
} from "./types"

export const BOOKINGS_PAGE_SIZE = 20

type SearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/**
 * Keeps the travel-date range ordered. The two inputs are independent, so a
 * range entered backwards is read as `[earlier, later]` instead of being sent
 * to the API as a rejected `from > to` pair.
 */
export function normalizeRange(filters: BookingFilters): BookingFilters {
  const { from, to } = filters
  if (!from || !to || from <= to) return filters

  return { ...filters, from: to, to: from }
}

/**
 * Coerces URL search params into the four supported filters. Dashboard links
 * carry `state`; anything unrecognised falls back to the unfiltered list rather
 * than a 400 page.
 */
export function parseBookingFilters(params: SearchParams): BookingFilters {
  const q = (firstValue(params.q) ?? "").trim().slice(0, 254)
  const state = firstValue(params.state)
  const from = firstValue(params.from)
  const to = firstValue(params.to)

  return normalizeRange({
    q,
    state: isBookingState(state) ? state : emptyBookingFilters.state,
    from: isTravelDate(from) ? from : "",
    to: isTravelDate(to) ? to : "",
  })
}

/**
 * Builds the backend query string shared by the server page and the client
 * request. Empty filters are omitted so the API keeps its documented defaults.
 */
export function buildBookingsQuery(
  filters: BookingFilters,
  cursor?: string,
  limit = BOOKINGS_PAGE_SIZE
): string {
  const params = new URLSearchParams()

  if (filters.q) params.set("q", filters.q)
  if (filters.state !== "all") params.set("state", filters.state)
  if (filters.from) params.set("from", filters.from)
  if (filters.to) params.set("to", filters.to)
  params.set("limit", String(limit))
  if (cursor) params.set("cursor", cursor)

  return params.toString()
}
