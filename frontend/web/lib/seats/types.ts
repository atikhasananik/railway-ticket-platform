/** Types returned by the coach/seat and hold endpoints (09 §10). */

export type CoachOrientation = "forward" | "backward"

export type SeatAvailability = "available" | "held" | "booked" | "blocked"

export type CompositionLayout = {
  rows: number
  columns: number
  aisleAfter: number
  orientation: CoachOrientation
}

export type CompositionSeat = {
  id: string
  seatNumber: string
  displayLabel: string
  row: number
  column: number
  position: "window" | "aisle" | "middle"
  berthType: "lower" | "upper" | "side" | "seat"
  status: SeatAvailability
}

export type CompositionCounts = {
  available: number
  held: number
  booked: number
  blocked: number
}

export type CompositionCoach = {
  id: string
  code: string
  classCode: string
  classLabel: string
  sequence: number
  seatCount: number
  layout: CompositionLayout
  seats: CompositionSeat[]
  counts: CompositionCounts
}

export type CompositionClass = {
  classCode: string
  label: string
  seatCount: number
  available: number
  held: number
  booked: number
  fareMinor: number | null
  currency: "BDT"
}

export type TrainComposition = {
  trainId: string
  trainNumber: string
  trainName: string
  /** Calendar date the availability and fares apply to (`YYYY-MM-DD`). */
  travelDate: string
  fareMinor: number | null
  currency: "BDT"
  classes: CompositionClass[]
  coaches: CompositionCoach[]
  generatedAt: string
}

export type HoldSeat = {
  seatId: string
  seatNumber: string
  displayLabel: string
}

export type HoldPassenger = {
  passengerId: string
  fullName: string
  dateOfBirth: string
  gender: string
  isPurchaser: boolean
  seat: HoldSeat
}

export type SeatHold = {
  reference: string
  state: string
  trainId: string
  trainNumber: string
  trainName: string
  /** Calendar date the held seats belong to (`YYYY-MM-DD`). */
  travelDate: string
  coachId: string
  coachCode: string
  classCode: string
  classLabel: string
  seats: HoldSeat[]
  passengers: HoldPassenger[]
  contact: { name: string; email: string } | null
  fareMinor: number
  totalMinor: number
  currency: "BDT"
  expiresAt: string
  remainingSeconds: number
  createdAt: string
}

/** RFC 7807 data reduced to what the seat surfaces render. */
export type SeatsError = {
  status: number
  title: string
  detail: string
  code?: string
  messages?: string[]
}
