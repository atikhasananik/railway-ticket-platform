/** One payment attempt, as shown on the account dashboard. */
export type AccountPayment = {
  tranId: string
  attemptNo: number
  state: string
  paid: boolean
  amountMinor: number
  currency: string
  initiatedAt: string
  paidAt: string | null
  resolvedAt: string | null
}

/** One booking, with the payments that belong to it. */
export type AccountBooking = {
  reference: string
  state: string
  paid: boolean
  paidAt: string | null
  trainNumber: string
  trainName: string
  travelDate: string
  coachCode: string
  classCode: string
  classLabel: string
  seats: { seatNumber: string; displayLabel: string }[]
  passengers: { fullName: string; gender: string; seatLabel: string }[]
  passengerCount: number
  totalMinor: number
  currency: string
  createdAt: string
  payments: AccountPayment[]
}

export type AccountError = {
  status: number
  title: string
  detail: string
}

export type AccountLoadResult =
  | { bookings: AccountBooking[]; error: null }
  | { bookings: null; error: AccountError }
