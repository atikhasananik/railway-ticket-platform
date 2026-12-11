import type { Document } from "mongodb";

import { db } from "../../config/db.ts";
import { bookings } from "../booking/booking.model.ts";
import { paymentsCollection } from "../payments/payments.model.ts";
import { trains } from "../train/train.model.ts";
import { users } from "../users/users.model.ts";
import type {
  BookingStateCount,
  DashboardDistributions,
  DashboardKpis,
  DashboardOverview,
  DashboardPoint,
  DashboardRangeDays,
  DashboardRecent,
  DashboardRole,
  DashboardTrends,
  PaymentStateCount,
  RecentAuditEntry,
  RecentBooking,
  RecentPayment,
  RecentUser,
  TrainStatusCount,
  UserRoleCount,
} from "./dashboard.model.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_LIMIT = 5;

/**
 * Bangladesh is UTC+6 with no daylight saving, so a fixed offset is exact and
 * the day buckets line up with the railway's local calendar day.
 */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DHAKA_TIMEZONE = "Asia/Dhaka";

/** The three date bounds every aggregation in this module is built on. */
type DashboardWindow = {
  /** Inclusive start of the selected window. */
  from: Date;
  /** Exclusive end of the selected window (start of tomorrow). */
  to: Date;
  /** Inclusive start of the preceding window of equal length. */
  previousFrom: Date;
};

/** Round `now` down to Dhaka midnight, then step back `rangeDays`. */
function buildWindow(rangeDays: DashboardRangeDays): DashboardWindow {
  const shifted = new Date(Date.now() + DHAKA_OFFSET_MS);
  const dhakaMidnightAsUtc = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  );

  // Exclusive end: start of tomorrow in Dhaka, expressed as an instant.
  const to = new Date(dhakaMidnightAsUtc - DHAKA_OFFSET_MS + DAY_MS);
  const from = new Date(to.getTime() - rangeDays * DAY_MS);
  const previousFrom = new Date(from.getTime() - rangeDays * DAY_MS);

  return { from, to, previousFrom };
}

/** The `YYYY-MM-DD` keys of the window, in order, for zero-filled series. */
function dayKeys(from: Date, rangeDays: number): string[] {
  return Array.from({ length: rangeDays }, (_value, index) =>
    new Date(from.getTime() + index * DAY_MS + DHAKA_OFFSET_MS)
      .toISOString()
      .slice(0, 10),
  );
}

/**
 * Fills the days the aggregation did not return with `0`, so the chart always
 * has one point per day of the window.
 */
function toSeries(
  keys: string[],
  values: Map<string, number>,
): DashboardPoint[] {
  return keys.map((date) => ({ date, value: values.get(date) ?? 0 }));
}

/* -------------------------------------------------------------------------- */
/* Aggregation result shapes                                                  */
/* -------------------------------------------------------------------------- */

type CountRow = { count: number };
type AmountRow = { amountMinor: number };
type DailyCountRow = { _id: string; count: number };
type DailyAmountRow = { _id: string; amountMinor: number };
type GroupRow = { _id: string; count: number };

type RecentBookingRow = {
  reference: string;
  trainNumber: string;
  trainName: string;
  travelDate: string;
  totalMinor: number;
  state: string;
  createdAt: Date;
};

type RecentPaymentRow = {
  reference: string | null;
  state: string;
  amountMinor: number;
  paidAt: Date | null;
};

type RecentUserRow = {
  name: string;
  email: string;
  role: string;
  createdAt: Date;
};

type RecentAuditRow = {
  actorRole: string;
  action: string;
  entityType: string;
  createdAt: Date;
};

type BookingsFacet = {
  totals: CountRow[];
  states: GroupRow[];
  confirmed: CountRow[];
  pendingPayments: CountRow[];
  paid: AmountRow[];
  daily: DailyCountRow[];
  dailyConfirmed: DailyCountRow[];
  dailyRevenue: DailyAmountRow[];
  recent: RecentBookingRow[];
};

type PreviousBookingsFacet = {
  totals: CountRow[];
  confirmed: CountRow[];
  paid: AmountRow[];
};

type PaymentsFacet = {
  states: GroupRow[];
  recent: RecentPaymentRow[];
};

type UsersFacet = {
  totals: CountRow[];
  byRole: GroupRow[];
  newInRange: CountRow[];
  previousNew: CountRow[];
  recent: RecentUserRow[];
};

type TrainsFacet = {
  totals: CountRow[];
  byStatus: GroupRow[];
};

const emptyBookingsFacet: BookingsFacet = {
  totals: [],
  states: [],
  confirmed: [],
  pendingPayments: [],
  paid: [],
  daily: [],
  dailyConfirmed: [],
  dailyRevenue: [],
  recent: [],
};

const emptyPaymentsFacet: PaymentsFacet = { states: [], recent: [] };

const emptyUsersFacet: UsersFacet = {
  totals: [],
  byRole: [],
  newInRange: [],
  previousNew: [],
  recent: [],
};

const emptyTrainsFacet: TrainsFacet = { totals: [], byStatus: [] };

/** `_id: null` group rows carry the sum; a missing row means zero. */
function count(rows: CountRow[]): number {
  return rows[0]?.count ?? 0;
}

function amount(rows: AmountRow[]): number {
  return rows[0]?.amountMinor ?? 0;
}

/* -------------------------------------------------------------------------- */
/* Aggregation pipelines                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Adds `netPaidMinor` to each booking: its paid total minus the refunded part
 * of the captured payment.
 *
 * Refunds exist only for paid bookings. The lookup mirrors
 * `findCapturedPayment` (`paid: true`, `capturedAmountMinor > 0`, latest
 * capture), so an unpaid booking keeps its total untouched, and a refund still
 * `Processing` or `Failed` has not incremented `refundedMinor` yet. `$max`
 * keeps a malformed ledger from turning revenue negative.
 */
const withNetRevenue: Document[] = [
  {
    $lookup: {
      from: "payments",
      let: { bookingId: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$bookingId", "$$bookingId"] },
            paid: true,
            capturedAmountMinor: { $gt: 0 },
          },
        },
        { $sort: { capturedAt: -1 } },
        { $limit: 1 },
        {
          $project: {
            _id: 0,
            refundedMinor: { $ifNull: ["$refundedMinor", 0] },
          },
        },
      ],
      as: "capturedPayment",
    },
  },
  {
    $addFields: {
      netPaidMinor: {
        $max: [
          0,
          {
            $subtract: [
              "$totalMinor",
              {
                $ifNull: [
                  { $arrayElemAt: ["$capturedPayment.refundedMinor", 0] },
                  0,
                ],
              },
            ],
          },
        ],
      },
    },
  },
];

/**
 * One `$facet` over the window answers the booking KPIs, both trend series,
 * the state distribution, and the recent table without a second round trip.
 * `timezone` keeps the day buckets on Dhaka calendar dates.
 */
async function readBookings(
  window: DashboardWindow,
): Promise<BookingsFacet> {
  const rows = await bookings()
    .aggregate<BookingsFacet>([
      {
        $match: {
          createdAt: { $gte: window.from, $lt: window.to },
        },
      },
      ...withNetRevenue,
      {
        $facet: {
          totals: [{ $group: { _id: null, count: { $sum: 1 } } }],
          states: [
            { $group: { _id: "$state", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          confirmed: [
            { $match: { state: "Confirmed" } },
            { $count: "count" },
          ],
          pendingPayments: [
            { $match: { state: "PaymentPending" } },
            { $count: "count" },
          ],
          paid: [
            { $match: { paid: true } },
            {
              $group: { _id: null, amountMinor: { $sum: "$netPaidMinor" } },
            },
          ],
          daily: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: DHAKA_TIMEZONE,
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
          dailyConfirmed: [
            { $match: { state: "Confirmed" } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: DHAKA_TIMEZONE,
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
          dailyRevenue: [
            { $match: { paid: true, paidAt: { $ne: null } } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$paidAt",
                    timezone: DHAKA_TIMEZONE,
                  },
                },
                amountMinor: { $sum: "$netPaidMinor" },
              },
            },
          ],
          recent: [
            { $sort: { createdAt: -1 } },
            { $limit: RECENT_LIMIT },
            {
              $project: {
                _id: 0,
                reference: 1,
                trainNumber: 1,
                trainName: 1,
                travelDate: 1,
                totalMinor: 1,
                state: 1,
                createdAt: 1,
              },
            },
          ],
        },
      },
    ])
    .toArray();

  return rows[0] ?? emptyBookingsFacet;
}

/** The preceding window, used only for the delta hints on the KPI cards. */
async function readPreviousBookings(
  previousFrom: Date,
  from: Date,
): Promise<PreviousBookingsFacet> {
  const rows = await bookings()
    .aggregate<PreviousBookingsFacet>([
      { $match: { createdAt: { $gte: previousFrom, $lt: from } } },
      ...withNetRevenue,
      {
        $facet: {
          totals: [{ $count: "count" }],
          confirmed: [
            { $match: { state: "Confirmed" } },
            { $count: "count" },
          ],
          paid: [
            { $match: { paid: true } },
            {
              $group: { _id: null, amountMinor: { $sum: "$netPaidMinor" } },
            },
          ],
        },
      },
    ])
    .toArray();

  return rows[0] ?? { totals: [], confirmed: [], paid: [] };
}

/**
 * Payment attempts in the window, reduced to one row per booking: the latest
 * attempt. A retried booking therefore does not inflate the distribution, and
 * a captured attempt still counts after the service clears `active`.
 */
async function readPayments(
  window: DashboardWindow,
): Promise<PaymentsFacet> {
  const rows = await paymentsCollection
    .aggregate<PaymentsFacet>([
      {
        $match: {
          initiatedAt: { $gte: window.from, $lt: window.to },
        },
      },
      // Highest attempt number per booking is that booking's current attempt.
      { $sort: { bookingId: 1, attemptNo: -1 } },
      {
        $group: {
          _id: "$bookingId",
          latest: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$latest" } },
      {
        $facet: {
          states: [
            { $group: { _id: "$state", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          recent: [
            { $match: { paid: true } },
            { $sort: { paidAt: -1 } },
            { $limit: RECENT_LIMIT },
            {
              $lookup: {
                from: "bookings",
                let: { bookingId: "$bookingId" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$_id", "$$bookingId"] } } },
                  { $project: { _id: 0, reference: 1 } },
                ],
                as: "booking",
              },
            },
            {
              $project: {
                _id: 0,
                state: 1,
                amountMinor: {
                  $ifNull: ["$capturedAmountMinor", "$amountMinor"],
                },
                paidAt: 1,
                reference: {
                  $arrayElemAt: ["$booking.reference", 0],
                },
              },
            },
          ],
        },
      },
    ])
    .toArray();

  return rows[0] ?? emptyPaymentsFacet;
}

/** Account totals plus registrations in the window; Admin only. */
async function readUsers(window: DashboardWindow): Promise<UsersFacet> {
  const rows = await users()
    .aggregate<UsersFacet>([
      {
        $facet: {
          totals: [{ $count: "count" }],
          byRole: [
            { $group: { _id: "$role", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          newInRange: [
            {
              $match: {
                createdAt: { $gte: window.from, $lt: window.to },
              },
            },
            { $count: "count" },
          ],
          previousNew: [
            {
              $match: {
                createdAt: {
                  $gte: window.previousFrom,
                  $lt: window.from,
                },
              },
            },
            { $count: "count" },
          ],
          recent: [
            {
              $match: {
                createdAt: { $gte: window.from, $lt: window.to },
              },
            },
            { $sort: { createdAt: -1 } },
            { $limit: RECENT_LIMIT },
            {
              $project: {
                _id: 0,
                name: 1,
                email: 1,
                role: 1,
                createdAt: 1,
              },
            },
          ],
        },
      },
    ])
    .toArray();

  return rows[0] ?? emptyUsersFacet;
}

/** Fleet totals by status; Admin only. */
async function readTrains(): Promise<TrainsFacet> {
  const rows = await trains()
    .aggregate<TrainsFacet>([
      {
        $facet: {
          totals: [{ $count: "count" }],
          byStatus: [
            { $group: { _id: "$status", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
        },
      },
    ])
    .toArray();

  return rows[0] ?? emptyTrainsFacet;
}

/**
 * Holds that are still running right now. Expired holds whose seats have not
 * been swept yet must not be counted, hence the `holdExpiresAt` bound.
 */
async function readHeldNow(now: Date): Promise<number> {
  const rows = await bookings()
    .aggregate<CountRow>([
      { $match: { state: "Held", holdExpiresAt: { $gt: now } } },
      { $count: "count" },
    ])
    .toArray();

  return count(rows);
}

/** Newest audit entries in the window; read-only for both staff roles. */
async function readAudit(window: DashboardWindow): Promise<RecentAuditRow[]> {
  return db
    .collection("auditLogs")
    .aggregate<RecentAuditRow>([
      {
        $match: {
          createdAt: { $gte: window.from, $lt: window.to },
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: RECENT_LIMIT },
      {
        $project: {
          _id: 0,
          action: 1,
          entityType: 1,
          createdAt: 1,
          actorRole: { $ifNull: ["$actor.role", "System"] },
        },
      },
    ])
    .toArray();
}

/* -------------------------------------------------------------------------- */
/* Response shaping                                                           */
/* -------------------------------------------------------------------------- */

function toRecentBookings(
  rows: RecentBookingRow[],
  includeMoney: boolean,
): RecentBooking[] {
  return rows.map((row) => ({
    reference: row.reference,
    trainNumber: row.trainNumber,
    trainName: row.trainName,
    travelDate: row.travelDate,
    state: row.state,
    createdAt: row.createdAt.toISOString(),
    ...(includeMoney ? { totalMinor: row.totalMinor } : {}),
  }));
}

function toRecentPayments(rows: RecentPaymentRow[]): RecentPayment[] {
  return rows.map((row) => ({
    reference: row.reference ?? "—",
    state: row.state,
    amountMinor: row.amountMinor,
    paidAt: row.paidAt ? row.paidAt.toISOString() : null,
  }));
}

function toRecentUsers(rows: RecentUserRow[]): RecentUser[] {
  return rows.map((row) => ({
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt.toISOString(),
  }));
}

function toRecentAudit(rows: RecentAuditRow[]): RecentAuditEntry[] {
  return rows.map((row) => ({
    actorRole: row.actorRole,
    action: row.action,
    entityType: row.entityType,
    createdAt: row.createdAt.toISOString(),
  }));
}

function toBookingStates(rows: GroupRow[]): BookingStateCount[] {
  return rows.map((row) => ({ state: row._id, count: row.count }));
}

function toPaymentStates(rows: GroupRow[]): PaymentStateCount[] {
  return rows.map((row) => ({ state: row._id, count: row.count }));
}

function toUserRoles(rows: GroupRow[]): UserRoleCount[] {
  return rows.map((row) => ({ role: row._id, count: row.count }));
}

function toTrainStatuses(rows: GroupRow[]): TrainStatusCount[] {
  return rows.map((row) => ({ status: row._id, count: row.count }));
}

/**
 * Collects the P-24 overview for one role in a single pass.
 *
 * Admin-only collections (`users`, `trains`) are not queried for an Operator at
 * all, and money fields are omitted from the shaped payload rather than hidden
 * by the client. Metrics with no backing module are listed in `notAvailable`.
 */
export async function getOverview(
  role: DashboardRole,
  rangeDays: DashboardRangeDays,
): Promise<DashboardOverview> {
  const window = buildWindow(rangeDays);
  const isAdmin = role === "Admin";
  const now = new Date();

  const [bookings, previous, payments, audit, adminData, heldNow] =
    await Promise.all([
      readBookings(window),
      readPreviousBookings(window.previousFrom, window.from),
      readPayments(window),
      readAudit(window),
      isAdmin
        ? Promise.all([readUsers(window), readTrains()]).then(
            ([users, trains]) => ({ users, trains }),
          )
        : Promise.resolve(null),
      isAdmin ? Promise.resolve(0) : readHeldNow(now),
    ]);

  const keys = dayKeys(window.from, rangeDays);

  const kpis: DashboardKpis = {
    totalBookings: {
      value: count(bookings.totals),
      previous: count(previous.totals),
    },
    confirmedBookings: {
      value: count(bookings.confirmed),
      previous: count(previous.confirmed),
    },
    pendingPayments: { value: count(bookings.pendingPayments) },
    pendingRefunds: null,
  };

  if (adminData) {
    kpis.totalUsers = { value: count(adminData.users.totals) };
    kpis.newUsers = {
      value: count(adminData.users.newInRange),
      previous: count(adminData.users.previousNew),
    };
    kpis.totalTrains = { value: count(adminData.trains.totals) };
    kpis.revenueMinor = {
      value: amount(bookings.paid),
      previous: amount(previous.paid),
    };
  } else {
    kpis.heldNow = { value: heldNow };
  }

  const trends: DashboardTrends = {
    bookings: toSeries(
      keys,
      new Map(bookings.daily.map((row) => [row._id, row.count])),
    ),
    confirmedBookings: toSeries(
      keys,
      new Map(bookings.dailyConfirmed.map((row) => [row._id, row.count])),
    ),
  };

  if (adminData) {
    trends.revenueMinor = toSeries(
      keys,
      new Map(
        bookings.dailyRevenue.map((row) => [row._id, row.amountMinor]),
      ),
    );
  }

  const distributions: DashboardDistributions = {
    bookingStates: toBookingStates(bookings.states),
    paymentStates: toPaymentStates(payments.states),
  };

  if (adminData) {
    distributions.usersByRole = toUserRoles(adminData.users.byRole);
    distributions.trainsByStatus = toTrainStatuses(
      adminData.trains.byStatus,
    );
  }

  const recent: DashboardRecent = {
    bookings: toRecentBookings(bookings.recent, isAdmin),
    audit: toRecentAudit(audit),
  };

  if (adminData) {
    recent.payments = toRecentPayments(payments.recent);
    recent.users = toRecentUsers(adminData.users.recent);
  }

  return {
    role,
    rangeDays,
    from: window.from.toISOString(),
    to: window.to.toISOString(),
    generatedAt: now.toISOString(),
    currency: "BDT",
    kpis,
    trends,
    distributions,
    recent,
    notAvailable: ["pendingRefunds", "deliveries", "reconciliation"],
  };
}

export default { getOverview };
