/**
 * Client-side booking draft for the checkout steps. Nothing here is persisted:
 * the draft lives in the React tree for the current tab session and is cleared
 * on reload. No booking, hold, fare, or payment is created from it yet.
 */

export const GENDER_OPTIONS = [
  { value: "M", label: "Male" },
  { value: "F", label: "Female" },
  { value: "O", label: "Other" },
] as const

export type Gender = (typeof GENDER_OPTIONS)[number]["value"]

export type PassengerDraft = {
  fullName: string
  /** `YYYY-MM-DD` from the date input. */
  dateOfBirth: string
  gender: Gender | ""
  isPurchaser: boolean
}

export type ContactDraft = {
  name: string
  email: string
}

export type BookingDraft = {
  trainId: string
  classCode: string
  coachCode: string | null
  passengers: PassengerDraft[]
  contact: ContactDraft
}

export type PassengerField = "fullName" | "dateOfBirth" | "gender"
export type ContactField = "name" | "email"

export type DraftErrors = {
  passengers: Partial<Record<PassengerField, string>>[]
  contact: Partial<Record<ContactField, string>>
}

export function createPassenger(): PassengerDraft {
  return { fullName: "", dateOfBirth: "", gender: "", isPurchaser: false }
}

export function genderLabel(gender: Gender | ""): string {
  return GENDER_OPTIONS.find((option) => option.value === gender)?.label ?? "—"
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Validates the draft. Used on submit; fields stay editable on failure. */
export function validateDraft(draft: BookingDraft): DraftErrors {
  const passengers = draft.passengers.map((passenger) => {
    const errors: Partial<Record<PassengerField, string>> = {}
    const name = passenger.fullName.trim()

    if (!name) {
      errors.fullName = "Enter the passenger’s full name."
    } else if (name.length < 2) {
      errors.fullName = "Use at least 2 characters."
    } else if (name.length > 80) {
      errors.fullName = "Use 80 characters or fewer."
    }

    if (!passenger.dateOfBirth) {
      errors.dateOfBirth = "Enter a date of birth."
    } else if (!ISO_DATE_PATTERN.test(passenger.dateOfBirth)) {
      errors.dateOfBirth = "Use a valid date."
    } else {
      const date = new Date(`${passenger.dateOfBirth}T00:00:00Z`)
      if (Number.isNaN(date.getTime())) {
        errors.dateOfBirth = "Use a valid date."
      } else if (passenger.dateOfBirth > todayIso()) {
        errors.dateOfBirth = "Date of birth cannot be in the future."
      } else if (date.getUTCFullYear() < 1900) {
        errors.dateOfBirth = "Enter a year from 1900 onwards."
      }
    }

    if (!passenger.gender) {
      errors.gender = "Choose a gender."
    }

    return errors
  })

  const contact: DraftErrors["contact"] = {}
  const contactName = draft.contact.name.trim()

  if (!contactName) {
    contact.name = "Enter a contact name."
  } else if (contactName.length < 2) {
    contact.name = "Use at least 2 characters."
  } else if (contactName.length > 80) {
    contact.name = "Use 80 characters or fewer."
  }

  const email = draft.contact.email.trim()
  if (!email) {
    contact.email = "Enter an email address."
  } else if (!EMAIL_PATTERN.test(email)) {
    contact.email = "Enter a valid email address."
  }

  return { passengers, contact }
}

export function hasDraftErrors(errors: DraftErrors): boolean {
  return (
    Object.keys(errors.contact).length > 0 ||
    errors.passengers.some((passenger) => Object.keys(passenger).length > 0)
  )
}

/**
 * Indexes of passengers with identical name and date of birth. The review
 * warns about them; it does not block, because the requirements allow it.
 */
export function duplicatePassengerIndexes(
  passengers: PassengerDraft[]
): number[] {
  const seen = new Map<string, number>()
  const duplicates = new Set<number>()

  passengers.forEach((passenger, index) => {
    const name = passenger.fullName.trim().toLowerCase()
    if (!name || !passenger.dateOfBirth) return

    const key = `${name}|${passenger.dateOfBirth}`
    const previous = seen.get(key)
    if (previous === undefined) {
      seen.set(key, index)
      return
    }

    duplicates.add(previous)
    duplicates.add(index)
  })

  return [...duplicates]
}
