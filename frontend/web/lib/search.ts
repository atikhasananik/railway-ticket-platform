/** Shape of a journey search submitted from the search form. */
export type JourneyQuery = {
  from: string
  to: string
  date: string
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
  const date = firstValue(params.date)
  const passengers = firstValue(params.passengers)

  // Nothing submitted yet.
  if (
    from === undefined &&
    to === undefined &&
    date === undefined &&
    passengers === undefined
  ) {
    return null
  }

  return {
    from: from?.trim() ?? "",
    to: to?.trim() ?? "",
    date: date?.trim() ?? "",
    passengers: passengers ?? "1",
  }
}

/** Builds the query string used to navigate to `/search`. */
export function journeyQueryToSearchParams(query: JourneyQuery): string {
  return new URLSearchParams({
    from: query.from,
    to: query.to,
    date: query.date,
    passengers: query.passengers,
  }).toString()
}
