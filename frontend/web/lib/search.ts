import type { Train } from "@/lib/trains/types"

/** Shape of a journey search submitted from the search form. */
export type JourneyQuery = {
  from: string
  to: string
  passengers: string
}

/** `/search` params arrive as `string | string[] | undefined`. */
export type SearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/**
 * Reads a submitted journey search from URL params. Returns `null` when the
 * visitor hasn't searched yet. Unknown/missing values fall back to defaults.
 */
export function parseJourneyQuery(params: SearchParams): JourneyQuery | null {
  const from = firstValue(params.from)
  const to = firstValue(params.to)
  const passengers = firstValue(params.passengers)

  // Nothing submitted yet.
  if (from === undefined && to === undefined && passengers === undefined) {
    return null
  }

  return {
    from: from?.trim() ?? "",
    to: to?.trim() ?? "",
    passengers: passengers ?? "1",
  }
}

/** Builds the query string used to navigate to `/search`. */
export function journeyQueryToSearchParams(query: JourneyQuery): string {
  return new URLSearchParams({
    from: query.from,
    to: query.to,
    passengers: query.passengers,
  }).toString()
}

/**
 * Pure filtering on the loaded trains, ONLY by `from`, `to`, and `passengers`.
 */
export function filterTrains(
  trains: Train[],
  query: JourneyQuery | null
): Train[] {
  if (!query) return trains

  const from = query.from.trim().toLowerCase()
  const to = query.to.trim().toLowerCase()
  const passengers = Number.parseInt(query.passengers, 10)
  const requiredSeats =
    Number.isNaN(passengers) || passengers < 1 ? 1 : passengers

  return trains.filter((train) => {
    if (from && !(train.origin ?? "").toLowerCase().includes(from)) return false
    if (to && !(train.destination ?? "").toLowerCase().includes(to))
      return false

    if (train.capacity != null && train.capacity < requiredSeats) return false

    return true
  })
}
