import type { Train } from "@/lib/trains/types"

/** Time-of-day buckets, matching P-02's departure/arrival filters. */
export type TrainTimeBucket = "early" | "morning" | "afternoon" | "evening"

/** Fare ranges, matching P-02 (integer BDT on the train). */
export type TrainPriceRange = "under-800" | "800-1500" | "over-1500"

export type TrainFilters = {
  origin: string
  destination: string
  departureBuckets: TrainTimeBucket[]
  arrivalBuckets: TrainTimeBucket[]
  priceRanges: TrainPriceRange[]
  classes: string[]
}

export type TrainSort = "departure" | "duration" | "fare"

export const TIME_BUCKETS: {
  value: TrainTimeBucket
  label: string
  range: string
}[] = [
  { value: "early", label: "Early", range: "00:00–06:00" },
  { value: "morning", label: "Morning", range: "06:00–12:00" },
  { value: "afternoon", label: "Afternoon", range: "12:00–18:00" },
  { value: "evening", label: "Evening", range: "18:00–24:00" },
]

export const PRICE_RANGES: { value: TrainPriceRange; label: string }[] = [
  { value: "under-800", label: "Under ৳800" },
  { value: "800-1500", label: "৳800 – ৳1,500" },
  { value: "over-1500", label: "Over ৳1,500" },
]

export const SORT_OPTIONS: { value: TrainSort; label: string }[] = [
  { value: "departure", label: "Departure time" },
  { value: "duration", label: "Shortest duration" },
  { value: "fare", label: "Lowest fare" },
]

export const defaultTrainFilters: TrainFilters = {
  origin: "",
  destination: "",
  departureBuckets: [],
  arrivalBuckets: [],
  priceRanges: [],
  classes: [],
}

export const defaultTrainSort: TrainSort = "departure"

/** Immutable toggle for a value inside a string-keyed list. */
export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value]
}

/** Minutes since UTC midnight, or null. */
function minutesOfDay(iso: string | undefined): number | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

function bucketOf(iso: string | undefined): TrainTimeBucket | null {
  const minutes = minutesOfDay(iso)
  if (minutes === null) return null
  if (minutes < 360) return "early"
  if (minutes < 720) return "morning"
  if (minutes < 1080) return "afternoon"
  return "evening"
}

function priceRangeOf(fare: number | undefined): TrainPriceRange | null {
  if (fare == null) return null
  if (fare < 800) return "under-800"
  if (fare <= 1500) return "800-1500"
  return "over-1500"
}

function classesOf(train: Train): string[] {
  return (train.defaultComposition ?? [])
    .map((coach) => coach.classCode)
    .filter(Boolean)
}

/** Real duration in minutes (arrival − start), or null. */
function durationMinutes(train: Train): number | null {
  const start = train.departureTime
    ? new Date(train.departureTime).getTime()
    : NaN
  const end = train.arrivalTime ? new Date(train.arrivalTime).getTime() : NaN
  if (Number.isNaN(start) || Number.isNaN(end)) return null
  return Math.max(0, Math.round((end - start) / 60000))
}

/** Distinct travel classes found across the loaded trains, sorted. */
export function availableClasses(trains: Train[]): string[] {
  return [...new Set(trains.flatMap(classesOf))].sort()
}

export function isFiltersActive(filters: TrainFilters): boolean {
  return (
    filters.origin.trim() !== "" ||
    filters.destination.trim() !== "" ||
    filters.departureBuckets.length > 0 ||
    filters.arrivalBuckets.length > 0 ||
    filters.priceRanges.length > 0 ||
    filters.classes.length > 0
  )
}

function timeOf(iso: string | undefined): number {
  if (!iso) return Number.POSITIVE_INFINITY
  const t = new Date(iso).getTime()
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t
}

/** Pure filtering. No backend calls; applied to the loaded trains. */
export function filterTrains(trains: Train[], filters: TrainFilters): Train[] {
  const origin = filters.origin.trim().toLowerCase()
  const destination = filters.destination.trim().toLowerCase()

  return trains.filter((train) => {
    if (origin && !(train.origin ?? "").toLowerCase().includes(origin))
      return false
    if (
      destination &&
      !(train.destination ?? "").toLowerCase().includes(destination)
    )
      return false

    if (filters.departureBuckets.length > 0) {
      const bucket = bucketOf(train.departureTime)
      if (!bucket || !filters.departureBuckets.includes(bucket)) return false
    }

    if (filters.arrivalBuckets.length > 0) {
      const bucket = bucketOf(train.arrivalTime)
      if (!bucket || !filters.arrivalBuckets.includes(bucket)) return false
    }

    if (filters.priceRanges.length > 0) {
      const range = priceRangeOf(train.fare)
      if (!range || !filters.priceRanges.includes(range)) return false
    }

    if (filters.classes.length > 0) {
      const classes = classesOf(train)
      if (!classes.some((c) => filters.classes.includes(c))) return false
    }

    return true
  })
}

/** Pure, non-mutating sort. */
export function sortTrains(trains: Train[], sort: TrainSort): Train[] {
  const copy = [...trains]

  if (sort === "duration") {
    return copy.sort(
      (a, b) =>
        (durationMinutes(a) ?? Number.POSITIVE_INFINITY) -
        (durationMinutes(b) ?? Number.POSITIVE_INFINITY)
    )
  }

  if (sort === "fare") {
    return copy.sort(
      (a, b) =>
        (a.fare ?? Number.POSITIVE_INFINITY) -
        (b.fare ?? Number.POSITIVE_INFINITY)
    )
  }

  return copy.sort((a, b) => timeOf(a.departureTime) - timeOf(b.departureTime))
}

/** Filter + sort in one pure call. */
export function applyTrainFilters(
  trains: Train[],
  filters: TrainFilters,
  sort: TrainSort
): Train[] {
  return sortTrains(filterTrains(trains, filters), sort)
}
