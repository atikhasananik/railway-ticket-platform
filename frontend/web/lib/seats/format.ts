/** Money and countdown formatting for the seat/hold surfaces. */

/**
 * `৳300` or `৳12.50` from integer minor units.
 *
 * A thin space follows the taka sign: the Bengali rupee glyph overhangs its
 * advance width, so `৳300` collides with the first digit in the approved
 * typefaces. The space is small enough to read as the documented `৳2,500`
 * while keeping the symbol and the amount apart.
 */
export function formatMoneyMinor(
  minor: number | null | undefined
): string | null {
  if (minor == null || !Number.isFinite(minor)) return null

  const amount = minor / 100
  return `৳\u2009${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/** `09:59` from a whole number of seconds. */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
