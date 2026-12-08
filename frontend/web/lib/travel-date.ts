/**
 * Provisional calendar travel dates (`YYYY-MM-DD`). The catalogue has no dated
 * services yet, so a date is interpreted as a UTC calendar date until the
 * `services` model exists. Defaulting and validation mirror the backend guard
 * in `backend/src/lib/travel-date.ts`.
 */
export const travelDatePattern = /^\d{4}-\d{2}-\d{2}$/

/** Today as a UTC calendar date. */
export function todayTravelDate(): string {
  return new Date().toISOString().slice(0, 10)
}

/** True when `value` is a real calendar date in `YYYY-MM-DD` form. */
export function isTravelDate(value: string): boolean {
  if (!travelDatePattern.test(value)) return false

  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime())) return false

  return parsed.toISOString().slice(0, 10) === value
}

/** Past dates cannot be booked; today is allowed. */
export function isPastTravelDate(value: string): boolean {
  return value < todayTravelDate()
}

/** Calendar date of an ISO timestamp, read in UTC like the rest of the app. */
export function dateFromTimestamp(
  value: string | null | undefined
): string | null {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toISOString().slice(0, 10)
}

/**
 * Resolves the seat page date. A valid requested date wins; otherwise the
 * train's scheduled departure date when it is not in the past; otherwise
 * today. Invalid or past requests fall back rather than blocking the page.
 */
export function resolveTravelDate(
  requested: string | undefined,
  departureTime: string | null | undefined
): string {
  const candidate = requested?.trim() ?? ""
  if (isTravelDate(candidate) && !isPastTravelDate(candidate)) return candidate

  const scheduled = dateFromTimestamp(departureTime)
  if (scheduled && !isPastTravelDate(scheduled)) return scheduled

  return todayTravelDate()
}
