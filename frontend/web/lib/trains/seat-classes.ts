import type { Train } from "./types"

/** Fallback class code used when the catalogue has no composition rows. */
export const GENERAL_CLASS_CODE = "GENERAL"

/** One selectable travel class on the seat page. */
export type SeatClassOption = {
  /** Stable key for the radio input. */
  id: string
  classCode: string
  /** Human label, e.g. `AC Chair`. */
  label: string
  coachCode: string | null
  seatCount: number | null
  /** Server-provided fare per seat; never invented on the client. */
  fare: number | null
}

/**
 * `AC_CHAIR` → `AC Chair`, `SHOVAN` → `Shovan`. The catalogue stores codes,
 * not display names, so formatting lives here.
 */
export function formatClassCode(code: string): string {
  const cleaned = code.trim().replace(/[_-]+/g, " ")
  if (!cleaned) return "Unnamed class"

  return cleaned
    .split(/\s+/)
    .map((word) =>
      word.toLowerCase() === "ac"
        ? "AC"
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(" ")
}

/**
 * Display label for a class code from a saved draft. Keeps the neutral
 * fallback consistent with the seat step.
 */
export function seatClassLabel(classCode: string): string {
  if (!classCode || classCode === GENERAL_CLASS_CODE) return "General seating"
  return formatClassCode(classCode)
}

/**
 * Turns a train's `defaultComposition` into selectable classes. When the
 * catalogue has no composition rows, the page falls back to a single neutral
 * "General seating" option built from the real `capacity`. No seat numbers or
 * availability are invented.
 */
export function buildSeatClasses(train: Train): SeatClassOption[] {
  const composition = train.defaultComposition ?? []
  const fareFor = (classCode: string): number | null => {
    if (train.classFares && train.classFares.length > 0) {
      return (
        train.classFares.find((classFare) => classFare.classCode === classCode)
          ?.fare ?? null
      )
    }

    return train.fare ?? null
  }

  if (composition.length === 0) {
    return [
      {
        id: "general",
        classCode: GENERAL_CLASS_CODE,
        label: "General seating",
        coachCode: null,
        seatCount: train.capacity ?? null,
        fare: fareFor(GENERAL_CLASS_CODE),
      },
    ]
  }

  return composition.map((coach, index) => ({
    id: `${coach.coachCode || "coach"}-${index}`,
    classCode: coach.classCode,
    label: coach.classCode
      ? formatClassCode(coach.classCode)
      : `Coach ${coach.coachCode}`,
    coachCode: coach.coachCode || null,
    seatCount: coach.seatCount ?? null,
    fare: fareFor(coach.classCode),
  }))
}
