import type {
  ClassFare,
  CoachClassCode,
  CoachConfigInput,
  IDefaultComposition,
} from "./types"

export const MAX_COACHES = 30
export const MAX_SEATS_PER_COACH = 120

export const coachClassOptions: Array<{
  value: CoachClassCode
  label: string
}> = [
  { value: "AC_BERTH", label: "AC Berth" },
  { value: "AC_SEAT", label: "AC Seat" },
  { value: "SNIGDHA", label: "Snigdha" },
  { value: "SHOVON_CHAIR", label: "Shovon Chair" },
]

/** Display label for a class code chosen in the coach configuration. */
export function coachClassLabel(code: CoachClassCode): string {
  return (
    coachClassOptions.find((option) => option.value === code)?.label ?? code
  )
}

/** Editable fare text per travel class, keyed by class code. */
export type ClassFaresState = Partial<Record<CoachClassCode, string>>
export type ClassFareErrors = Partial<Record<CoachClassCode, string>>

/** Distinct classes used by the configured coaches, in selection order. */
export function usedClassCodes(rows: CoachFormRow[]): CoachClassCode[] {
  const codes: CoachClassCode[] = []

  for (const row of rows) {
    if (row.classCode && !codes.includes(row.classCode)) {
      codes.push(row.classCode)
    }
  }

  return codes
}

/** Distinct classes in a saved composition, in coach order. */
export function compositionClassCodes(
  composition: IDefaultComposition[] | undefined
): CoachClassCode[] {
  const codes: CoachClassCode[] = []

  for (const coach of composition ?? []) {
    const code = coach.classCode as CoachClassCode
    if (code && !codes.includes(code)) codes.push(code)
  }

  return codes
}

/**
 * One whole-BDT fare is required for every class the train offers. The server
 * repeats this rule and owns the stored value.
 */
export function validateClassFares(
  classCodes: CoachClassCode[],
  fares: ClassFaresState
): ClassFareErrors {
  const errors: ClassFareErrors = {}

  for (const code of classCodes) {
    const value = (fares[code] ?? "").trim()

    if (!value) errors[code] = "Fare is required for this class."
    else if (!Number.isInteger(Number(value)) || Number(value) < 0)
      errors[code] = "Fare must be a whole number of BDT, 0 or more."
  }

  return errors
}

/** Converts validated fare text into the API payload. */
export function classFaresToInput(
  classCodes: CoachClassCode[],
  fares: ClassFaresState
): ClassFare[] {
  return classCodes.map((classCode) => ({
    classCode,
    fare: Number((fares[classCode] ?? "").trim()),
  }))
}

/** Prefills editable fare text from a stored train's class fares. */
export function classFaresToState(
  fares: ClassFare[] | undefined
): ClassFaresState {
  const state: ClassFaresState = {}

  for (const classFare of fares ?? []) {
    state[classFare.classCode] = String(classFare.fare)
  }

  return state
}

/** Editable state for one coach card in the Add Train form. */
export type CoachFormRow = {
  id: string
  code: string
  classCode: CoachClassCode | ""
  seatCount: string
  /** Always populated; automatic numbering writes a compact `1-20` range. */
  seatNumbers: string
  /** True once the admin edits the numbers instead of using the count. */
  customSeating: boolean
}

export type CoachFormField = "code" | "classCode" | "seatCount" | "seatNumbers"

export type CoachFormErrors = Partial<Record<CoachFormField, string>>

export type CoachValidation = {
  errors: Record<string, CoachFormErrors>
  formError: string | null
  hasErrors: boolean
  totalSeats: number
}

const coachCodePattern = /^[A-Z][0-9]{1,2}$/
const seatTokenPattern = /^(\d{1,3})(?:[-–](\d{1,3}))?$/

/**
 * The initial row uses a fixed id so the server-rendered markup and the
 * hydrated client agree. Later rows get ids from a component counter.
 */
export function createInitialCoachRows(): CoachFormRow[] {
  return [emptyCoachRow("coach-1")]
}

export function emptyCoachRow(id: string): CoachFormRow {
  return {
    id,
    code: "",
    classCode: "",
    seatCount: "",
    seatNumbers: "",
    customSeating: false,
  }
}

/** `1..count` as canonical seat numbers; an invalid count yields none. */
export function generateSeatNumbers(count: number): string[] {
  if (!Number.isInteger(count) || count < 1) return []
  return Array.from({ length: count }, (_, index) => String(index + 1))
}

/** `[1,2,3,5]` → `1-3, 5`; used for the automatic seat-number preview. */
export function formatSeatNumbers(numbers: string[]): string {
  if (numbers.length === 0) return ""

  const numeric = numbers.map(Number)
  const parts: string[] = []
  let start = numeric[0] as number
  let previous = start

  for (let index = 1; index < numeric.length; index += 1) {
    const current = numeric[index] as number

    if (current === previous + 1) {
      previous = current
      continue
    }

    parts.push(start === previous ? String(start) : `${start}-${previous}`)
    start = current
    previous = current
  }

  parts.push(start === previous ? String(start) : `${start}-${previous}`)
  return parts.join(", ")
}

/** Parses `1-20, 25, 30-32` into distinct, canonical seat numbers. */
export function parseSeatNumbers(input: string): {
  numbers: string[]
  error: string | null
} {
  const tokens = input.split(/[\s,]+/).filter(Boolean)
  if (tokens.length === 0) {
    return { numbers: [], error: "Enter at least one seat number." }
  }

  const numbers: string[] = []
  const seen = new Set<string>()

  for (const token of tokens) {
    const match = seatTokenPattern.exec(token)
    if (!match) {
      return {
        numbers: [],
        error: `"${token}" is not a seat number or range.`,
      }
    }

    const start = Number(match[1])
    const end = match[2] ? Number(match[2]) : start

    if (start < 1 || end > 999) {
      return { numbers: [], error: "Seat numbers must be between 1 and 999." }
    }

    if (end < start) {
      return { numbers: [], error: `"${token}" ends before it starts.` }
    }

    for (let value = start; value <= end; value += 1) {
      const seatNumber = String(value)
      if (seen.has(seatNumber)) {
        return {
          numbers: [],
          error: `Seat ${seatNumber} is listed more than once.`,
        }
      }
      seen.add(seatNumber)
      numbers.push(seatNumber)
    }
  }

  return { numbers, error: null }
}

/** The seat numbers a row currently describes, automatic or custom. */
export function rowSeatNumbers(row: CoachFormRow): {
  numbers: string[]
  error: string | null
} {
  if (!row.customSeating) {
    return { numbers: generateSeatNumbers(Number(row.seatCount)), error: null }
  }

  return parseSeatNumbers(row.seatNumbers)
}

/**
 * Client-side validation for the coach section. The server repeats every rule;
 * this only keeps the form responsive and readable.
 */
export function validateCoaches(rows: CoachFormRow[]): CoachValidation {
  const errors: Record<string, CoachFormErrors> = {}
  let formError: string | null = null
  let totalSeats = 0

  if (rows.length === 0) {
    formError = "Add at least one coach to build the train's inventory."
  }

  const codes = new Map<string, string[]>()

  for (const row of rows) {
    const rowErrors: CoachFormErrors = {}

    const code = row.code.trim().toUpperCase()
    if (!code) rowErrors.code = "Coach number is required."
    else if (!coachCodePattern.test(code))
      rowErrors.code = "Use a letter and up to two digits, such as A1 or B12."
    else {
      const group = codes.get(code) ?? []
      group.push(row.id)
      codes.set(code, group)
    }

    if (!row.classCode) rowErrors.classCode = "Select a coach class."

    const seatCount = Number(row.seatCount)
    const countValid =
      row.seatCount.trim() !== "" &&
      Number.isInteger(seatCount) &&
      seatCount >= 1 &&
      seatCount <= MAX_SEATS_PER_COACH

    if (!row.seatCount.trim()) rowErrors.seatCount = "Seat count is required."
    else if (!countValid)
      rowErrors.seatCount = `Seat count must be a whole number from 1 to ${MAX_SEATS_PER_COACH}.`
    else totalSeats += seatCount

    if (countValid) {
      const seating = rowSeatNumbers(row)
      if (seating.error) rowErrors.seatNumbers = seating.error
      else if (seating.numbers.length !== seatCount)
        rowErrors.seatNumbers = `Provide exactly ${seatCount} seat numbers (currently ${seating.numbers.length}).`
    }

    if (Object.keys(rowErrors).length > 0) errors[row.id] = rowErrors
  }

  for (const [code, rowIds] of codes) {
    if (rowIds.length < 2) continue

    for (const rowId of rowIds) {
      errors[rowId] = {
        ...errors[rowId],
        code: `Coach ${code} appears more than once.`,
      }
    }
  }

  return {
    errors,
    formError,
    hasErrors: formError !== null || Object.keys(errors).length > 0,
    totalSeats,
  }
}

/** Converts valid rows into the API payload. Call only after validation. */
export function coachRowsToInput(rows: CoachFormRow[]): CoachConfigInput[] {
  return rows.map((row) => {
    const seatCount = Number(row.seatCount)
    const input: CoachConfigInput = {
      code: row.code.trim().toUpperCase(),
      classCode: row.classCode as CoachClassCode,
      seatCount,
    }

    if (row.customSeating) {
      input.seatNumbers = parseSeatNumbers(row.seatNumbers).numbers
    }

    return input
  })
}
