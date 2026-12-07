/** Shared display helpers for train and journey surfaces. */

/**
 * `৳1,250` for a server-supplied fare. The explicit locale keeps server and
 * client markup identical.
 */
export function formatFare(fare: number | null | undefined): string | null {
  return fare != null ? `৳${fare.toLocaleString("en-US")}` : null
}

/**
 * Minutes since midnight for the wall-clock time encoded in an ISO timestamp.
 * Timestamps are stored with the intended clock time in UTC so the server and
 * browser render the same value regardless of the viewer's timezone.
 */
function clockMinutes(iso: string): number | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

/** `HH:mm` from an ISO timestamp (UTC), or `—`. */
export function formatClock(iso: string | undefined | null): string {
  if (!iso) return "—"
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(11, 16)
}

/**
 * `Xh Ym` between two departure/arrival clock times, or null when a time is
 * missing or invalid. An arrival at or before departure is treated as the next
 * day, so `22:00 → 02:00` is `4h 0m`. Stored calendar dates are deliberately
 * ignored: they describe the timetable entry, not the length of the journey.
 */
export function formatDuration(
  startIso: string | undefined | null,
  endIso: string | undefined | null
): string | null {
  if (!startIso || !endIso) return null

  const start = clockMinutes(startIso)
  const end = clockMinutes(endIso)
  if (start === null || end === null) return null

  const totalMinutes = (end - start + 1440) % 1440
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}
