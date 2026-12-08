/**
 * Travel dates are calendar dates (`YYYY-MM-DD`). The catalogue has no dated
 * services yet, so the date is interpreted as a UTC calendar date until the
 * `services` model exists (NFR-21 records the local date separately).
 */
export const travelDatePattern = /^\d{4}-\d{2}-\d{2}$/;

/** Today as a UTC calendar date, used for the past-date guard. */
export function todayTravelDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** True when `value` is a real calendar date in `YYYY-MM-DD` form. */
export function isTravelDate(value: string): boolean {
  if (!travelDatePattern.test(value)) return false;

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;

  return parsed.toISOString().slice(0, 10) === value;
}

/** Past dates cannot be booked; today is allowed. */
export function isPastTravelDate(value: string): boolean {
  return value < todayTravelDate();
}
