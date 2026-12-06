/** Shared display helpers for train and journey surfaces. */

/**
 * `৳1,250` for a server-supplied fare. The explicit locale keeps server and
 * client markup identical.
 */
export function formatFare(fare: number | null | undefined): string | null {
  return fare != null ? `৳${fare.toLocaleString("en-US")}` : null
}

/** `HH:mm` from an ISO timestamp (UTC), or `—`. */
export function formatClock(iso: string | undefined | null): string {
  if (!iso) return "—"
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(11, 16)
}

/** `Xh Ym` between two ISO timestamps (UTC), or null when not comparable. */
export function formatDuration(
  startIso: string | undefined | null,
  endIso: string | undefined | null
): string | null {
  if (!startIso || !endIso) return null
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime()
  if (Number.isNaN(ms) || ms <= 0) return null

  const totalMinutes = Math.round(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}
