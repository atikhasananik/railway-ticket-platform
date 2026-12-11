import { z } from "zod";

/**
 * The dashboard is role-scoped: an Admin and an Operator see the same page
 * shell, but the service removes the Admin-only metrics from an Operator
 * response rather than hiding them in the browser.
 */
export type DashboardRole = "Admin" | "Operator";

/**
 * The two windows offered by the P-24 date-range control. A fixed pair keeps
 * the aggregation range small and the trend series short.
 */
export type DashboardRangeDays = 7 | 30;

/** The same values as they arrive in the query string. */
const rangeValues = ["7", "30"] as const;

/** Query accepted by `GET /api/v1/dashboard/overview`. */
export const dashboardOverviewQuerySchema = z.strictObject({
  range: z
    .enum(rangeValues, { error: "Use a range of 7 or 30 days" })
    .default("7")
    .transform((value): DashboardRangeDays => (value === "7" ? 7 : 30)),
});

/** One KPI value plus the same metric in the preceding equal-length window. */
export type DashboardMetric = {
  value: number;
  previous?: number;
};

/** One day of a trend series; `date` is `YYYY-MM-DD` in Asia/Dhaka. */
export type DashboardPoint = {
  date: string;
  value: number;
};

export type BookingStateCount = {
  state: string;
  count: number;
};

export type PaymentStateCount = {
  state: string;
  count: number;
};

export type UserRoleCount = {
  role: string;
  count: number;
};

export type TrainStatusCount = {
  status: string;
  count: number;
};

/** A booking row for the overview table; no Mongo `_id` leaves the service. */
export type RecentBooking = {
  reference: string;
  trainNumber: string;
  trainName: string;
  travelDate: string;
  state: string;
  createdAt: string;
  /** Booking total in integer minor units. Admin only. */
  totalMinor?: number;
};

export type RecentPayment = {
  reference: string;
  state: string;
  amountMinor: number;
  paidAt: string | null;
};

export type RecentUser = {
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export type RecentAuditEntry = {
  actorRole: string;
  action: string;
  entityType: string;
  createdAt: string;
};

export type DashboardKpis = {
  /** Registered accounts, all time. Admin only. */
  totalUsers?: DashboardMetric;
  /** Registrations inside the window. Admin only. */
  newUsers?: DashboardMetric;
  /** Train records, all time. Admin only. */
  totalTrains?: DashboardMetric;
  /** Bookings created inside the window. */
  totalBookings: DashboardMetric;
  /** Bookings in `Confirmed` inside the window. */
  confirmedBookings: DashboardMetric;
  /** Bookings waiting for a verified payment inside the window. */
  pendingPayments: DashboardMetric;
  /** Sum of server-verified paid booking totals, net of completed refunds. Integer minor units. Admin only. */
  revenueMinor?: DashboardMetric;
  /**
   * Always `null`: no refunds module or collection exists yet, and the policy
   * is blocked on DQ-13. Reported here so the page can say so honestly.
   */
  pendingRefunds: null;
  /** Bookings in `Held` whose hold has not expired, right now. Operator only. */
  heldNow?: DashboardMetric;
};

export type DashboardTrends = {
  bookings: DashboardPoint[];
  confirmedBookings: DashboardPoint[];
  /** Admin only. */
  revenueMinor?: DashboardPoint[];
};

export type DashboardDistributions = {
  bookingStates: BookingStateCount[];
  paymentStates: PaymentStateCount[];
  /** Admin only. */
  usersByRole?: UserRoleCount[];
  /** Admin only. */
  trainsByStatus?: TrainStatusCount[];
};

export type DashboardRecent = {
  bookings: RecentBooking[];
  audit: RecentAuditEntry[];
  /** Admin only. */
  payments?: RecentPayment[];
  /** Admin only. */
  users?: RecentUser[];
};

export type DashboardOverview = {
  role: DashboardRole;
  rangeDays: DashboardRangeDays;
  /** Inclusive start of the window, ISO 8601 UTC. */
  from: string;
  /** Exclusive end of the window, ISO 8601 UTC. */
  to: string;
  generatedAt: string;
  currency: "BDT";
  kpis: DashboardKpis;
  trends: DashboardTrends;
  distributions: DashboardDistributions;
  recent: DashboardRecent;
  /**
   * Metrics the page must not invent: the module behind each one does not
   * exist yet. The frontend renders an explanatory placeholder for these.
   */
  notAvailable: string[];
};
