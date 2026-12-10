/**
 * Types for `GET /api/v1/dashboard/overview` (09 §14.11).
 *
 * The Admin-only keys are optional here because the service removes them from
 * an Operator response rather than hiding them in the browser.
 */

export type DashboardRole = "Admin" | "Operator"

/** The two windows the overview accepts. */
export type DashboardRange = 7 | 30

export type DashboardMetric = {
  value: number
  previous?: number
}

export type DashboardPoint = {
  /** `YYYY-MM-DD` in Asia/Dhaka. */
  date: string
  value: number
}

export type BookingStateCount = {
  state: string
  count: number
}

export type PaymentStateCount = {
  state: string
  count: number
}

export type UserRoleCount = {
  role: string
  count: number
}

export type TrainStatusCount = {
  status: string
  count: number
}

export type RecentBooking = {
  reference: string
  trainNumber: string
  trainName: string
  travelDate: string
  state: string
  createdAt: string
  /** Integer minor units. Admin only. */
  totalMinor?: number
}

export type RecentPayment = {
  reference: string
  state: string
  /** Integer minor units. */
  amountMinor: number
  paidAt: string | null
}

export type RecentUser = {
  name: string
  email: string
  role: string
  createdAt: string
}

export type RecentAuditEntry = {
  actorRole: string
  action: string
  entityType: string
  createdAt: string
}

export type DashboardKpis = {
  totalUsers?: DashboardMetric
  newUsers?: DashboardMetric
  totalTrains?: DashboardMetric
  totalBookings: DashboardMetric
  confirmedBookings: DashboardMetric
  pendingPayments: DashboardMetric
  revenueMinor?: DashboardMetric
  pendingRefunds: null
  heldNow?: DashboardMetric
}

export type DashboardTrends = {
  bookings: DashboardPoint[]
  confirmedBookings: DashboardPoint[]
  revenueMinor?: DashboardPoint[]
}

export type DashboardDistributions = {
  bookingStates: BookingStateCount[]
  paymentStates: PaymentStateCount[]
  usersByRole?: UserRoleCount[]
  trainsByStatus?: TrainStatusCount[]
}

export type DashboardRecent = {
  bookings: RecentBooking[]
  audit: RecentAuditEntry[]
  payments?: RecentPayment[]
  users?: RecentUser[]
}

export type DashboardOverview = {
  role: DashboardRole
  rangeDays: DashboardRange
  from: string
  to: string
  generatedAt: string
  currency: "BDT"
  kpis: DashboardKpis
  trends: DashboardTrends
  distributions: DashboardDistributions
  recent: DashboardRecent
  /** Metrics with no backing module; the page explains each one. */
  notAvailable: string[]
}

/** A failure the page can render without inventing a result. */
export type DashboardProblem = {
  status: number
  title: string
  detail: string
}
