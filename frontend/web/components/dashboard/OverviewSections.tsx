import { ArrowUpRight, TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import {
  PaymentDonut,
  StatusBars,
  type DistributionSegment,
} from "@/components/dashboard/Distribution"
import {
  Panel,
  RecentTable,
  Reference,
  StatCard,
  StatusBadge,
  type Column,
  type Row,
  type StatTone,
} from "@/components/dashboard/OperationsPanels"
import { TrendChart } from "@/components/dashboard/TrendChart"
import { Badge } from "@/components/ui/badge"
import {
  formatCount,
  formatTime,
  formatTimestamp,
  formatTravelDate,
  humanizeToken,
  stateBadgeTone,
  totalOf,
  trendChart,
} from "@/lib/dashboard/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import type {
  DashboardPoint,
  DashboardProblem,
  RecentAuditEntry,
  RecentBooking,
  RecentPayment,
  RecentUser,
} from "@/lib/dashboard/types"
import { cn } from "@/lib/utils"

/**
 * Presentational sections of the P-24 overview. Both role variants compose the
 * same pieces, so an Admin and an Operator page cannot drift apart visually.
 */

export type OverviewStat = {
  label: string
  value: string
  hint: string
  /** Omitted for a metric that has no page to open yet. */
  href?: string
  tone: StatTone
}

/* -------------------------------------------------------------------------- */
/* States                                                                     */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="flex w-full flex-col gap-1 rounded-lg border border-dashed border-border bg-surface-subtle/50 px-4 py-5">
      <span className="font-label text-label-md font-semibold text-foreground">
        {title}
      </span>
      <span className="font-label text-label-sm text-muted-foreground">
        {description}
      </span>
    </div>
  )
}

/** A booking state as a readable, colour-coded badge. */
export function StateBadge({ state }: { state: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        stateBadgeTone(state)
      )}
    >
      {humanizeToken(state)}
    </Badge>
  )
}

/* -------------------------------------------------------------------------- */
/* Key figures                                                                */
/* -------------------------------------------------------------------------- */

export function KpiSection({ stats }: { stats: OverviewStat[] }) {
  return (
    <Stagger
      as="section"
      aria-label="Key figures"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      amount={0.05}
      staggerChildren={0.05}
    >
      {stats.map((stat) => (
        <StaggerItem key={stat.label} className="h-full">
          <StatCard {...stat} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/**
 * Real exceptions only. The bar disappears when nothing needs attention, so it
 * never becomes noise. `href` is optional: an exception with no queue page yet
 * is stated, not linked to a 404.
 */
export function AttentionBar({
  items,
}: {
  items: { label: string; href?: string }[]
}) {
  if (items.length === 0) return null

  return (
    <Reveal delay={0.05} y={12}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 font-label text-label-md sm:px-5">
        <span className="inline-flex items-center gap-2 font-semibold text-on-warning-surface">
          <TriangleAlert aria-hidden="true" className="size-4" />
          Needs attention
        </span>
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
            >
              {item.label}
            </Link>
          ) : (
            <span key={item.label} className="text-foreground">
              {item.label}
            </span>
          )
        )}
      </div>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------- */
/* Trends and distributions                                                   */
/* -------------------------------------------------------------------------- */

export function TrendPanel({
  title,
  points,
  tone = "primary",
  href,
  emptyTitle,
  emptyDescription,
}: {
  title: string
  points: DashboardPoint[]
  tone?: "primary" | "navy"
  href?: string
  emptyTitle: string
  emptyDescription: string
}) {
  const chart = trendChart(points)
  const total = totalOf(points)

  return (
    <Panel
      title={title}
      href={href}
      actionLabel="View table"
      contentClassName="px-5 pt-4 pb-5"
    >
      {total === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <TrendChart
          label={`${title}: ${formatCount(total)} in total across ${points.length} days.`}
          data={chart.data}
          labels={chart.labels}
          tone={tone}
        />
      )}
    </Panel>
  )
}

export function DistributionSection({
  bookingStates,
  paymentStates,
}: {
  bookingStates: DistributionSegment[]
  paymentStates: DistributionSegment[]
}) {
  return (
    <Reveal>
      <section aria-label="Distribution" className="grid gap-4 lg:grid-cols-2">
        <Panel title="Booking status" contentClassName="px-5 py-5">
          {bookingStates.length === 0 ? (
            <EmptyState
              title="No bookings in this period"
              description="State distribution appears once bookings exist in the selected window."
            />
          ) : (
            <StatusBars segments={bookingStates} />
          )}
        </Panel>

        <Panel title="Payment status" contentClassName="px-5 py-5">
          {paymentStates.length === 0 ? (
            <EmptyState
              title="No payments in this period"
              description="Attempts appear here once a booking starts a payment."
            />
          ) : (
            <PaymentDonut segments={paymentStates} />
          )}
        </Panel>
      </section>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------- */
/* Recent activity                                                            */
/* -------------------------------------------------------------------------- */

export function RecentBookingsPanel({
  bookings,
  href,
  showAmount,
}: {
  bookings: RecentBooking[]
  /** Omitted until a bookings page exists; the panel then has no action link. */
  href?: string
  /** Admin sees the booking total; an Operator does not receive it. */
  showAmount: boolean
}) {
  const columns: Column[] = showAmount
    ? [
        { label: "Reference" },
        { label: "Train" },
        { label: "Travel" },
        { label: "Total", align: "right" },
        { label: "State", align: "right" },
      ]
    : [
        { label: "Reference" },
        { label: "Train" },
        { label: "Travel" },
        { label: "State", align: "right" },
      ]

  const rows: Row[] = bookings.map((booking) => ({
    key: booking.reference,
    cells: [
      <Reference key="ref">{booking.reference}</Reference>,
      <div key="train" className="flex flex-col leading-tight">
        <span className="font-label text-label-md text-foreground">
          {booking.trainName}
        </span>
        <span className="font-label text-label-sm text-muted-foreground tabular-nums">
          {booking.trainNumber}
        </span>
      </div>,
      <span key="travel" className="tabular-nums">
        {formatTravelDate(booking.travelDate)}
      </span>,
      ...(showAmount
        ? [
            <span key="total" className="tabular-nums">
              {formatMoneyMinor(booking.totalMinor) ?? "—"}
            </span>,
          ]
        : []),
      <StateBadge key="state" state={booking.state} />,
    ],
  }))

  return (
    <Panel title="Recent bookings" href={href}>
      {bookings.length === 0 ? (
        <div className="flex h-full items-center px-5 py-5">
          <EmptyState
            title="No bookings in this period"
            description="The newest bookings appear here as soon as they are created."
          />
        </div>
      ) : (
        <RecentTable columns={columns} rows={rows} />
      )}
    </Panel>
  )
}

export function RecentPaymentsPanel({
  payments,
  href,
}: {
  payments: RecentPayment[]
  href?: string
}) {
  const rows: Row[] = payments.map((payment) => ({
    key: `${payment.reference}-${payment.paidAt ?? payment.state}`,
    cells: [
      <Reference key="ref">{payment.reference}</Reference>,
      <StateBadge key="state" state={payment.state} />,
      <span key="amount" className="tabular-nums">
        {formatMoneyMinor(payment.amountMinor) ?? "—"}
      </span>,
      <span key="paid" className="text-muted-foreground tabular-nums">
        {payment.paidAt ? formatTimestamp(payment.paidAt) : "—"}
      </span>,
    ],
  }))

  return (
    <Panel title="Recent payments" href={href}>
      {payments.length === 0 ? (
        <div className="flex h-full items-center px-5 py-5">
          <EmptyState
            title="No verified payments in this period"
            description="Server-verified captures appear here with their booking reference."
          />
        </div>
      ) : (
        <RecentTable
          columns={[
            { label: "Reference" },
            { label: "State" },
            { label: "Amount", align: "right" },
            { label: "Paid", align: "right" },
          ]}
          rows={rows}
        />
      )}
    </Panel>
  )
}

export function NewUsersPanel({
  users,
  href,
}: {
  users: RecentUser[]
  href?: string
}) {
  const rows: Row[] = users.map((user) => ({
    key: user.email,
    cells: [
      <div key="user" className="flex flex-col leading-tight">
        <span className="font-label text-label-md text-foreground">
          {user.name}
        </span>
        <span className="font-label text-label-sm text-muted-foreground">
          {user.email}
        </span>
      </div>,
      <span key="joined" className="text-muted-foreground tabular-nums">
        {formatTimestamp(user.createdAt)}
      </span>,
      <StatusBadge key="role" status={user.role} />,
    ],
  }))

  return (
    <Panel title="New users" href={href}>
      {users.length === 0 ? (
        <div className="flex h-full items-center px-5 py-5">
          <EmptyState
            title="No registrations in this period"
            description="Accounts created in the selected window appear here."
          />
        </div>
      ) : (
        <RecentTable
          columns={[
            { label: "User" },
            { label: "Joined" },
            { label: "Role", align: "right" },
          ]}
          rows={rows}
        />
      )}
    </Panel>
  )
}

export function RecentAuditPanel({
  entries,
  href,
}: {
  entries: RecentAuditEntry[]
  href?: string
}) {
  const rows: Row[] = entries.map((entry) => ({
    key: `${entry.createdAt}-${entry.action}-${entry.actorRole}`,
    cells: [
      <span key="actor" className="text-foreground">
        {entry.actorRole}
      </span>,
      <span key="action" className="text-foreground">
        {humanizeToken(entry.action)}
      </span>,
      <span key="entity" className="text-muted-foreground">
        {humanizeToken(entry.entityType)}
      </span>,
      <span key="time" className="text-muted-foreground tabular-nums">
        {formatTime(entry.createdAt)}
      </span>,
    ],
  }))

  return (
    <Panel title="Audit activity" href={href}>
      {entries.length === 0 ? (
        <div className="flex h-full items-center px-5 py-5">
          <EmptyState
            title="No audit entries in this period"
            description="Role, status, and repair actions are recorded here."
          />
        </div>
      ) : (
        <RecentTable
          columns={[
            { label: "Actor" },
            { label: "Action" },
            { label: "Entity" },
            { label: "Time", align: "right" },
          ]}
          rows={rows}
        />
      )}
    </Panel>
  )
}

/* -------------------------------------------------------------------------- */
/* Metrics with no backing module                                             */
/* -------------------------------------------------------------------------- */

const unavailableCopy: Record<string, { title: string; description: string }> =
  {
    pendingRefunds: {
      title: "Refunds",
      description:
        "No refund records exist yet. The refund flow is blocked on decision DQ-13, so nothing is pending or failed.",
    },
    deliveries: {
      title: "Deliveries",
      description:
        "No notification or delivery module has been built, so delivery states cannot be reported.",
    },
    reconciliation: {
      title: "Reconciliation",
      description:
        "No settlement or reconciliation records exist yet, so no exceptions can be listed.",
    },
  }

export function UnavailablePanel({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Panel title={title} contentClassName="px-5 py-5">
      <EmptyState title="Not tracked yet" description={description} />
    </Panel>
  )
}

/** Renders one honest panel per metric the API reports as unavailable. */
export function UnavailableSection({ keys }: { keys: string[] }) {
  const panels = keys.flatMap((key) => {
    const copy = unavailableCopy[key]
    return copy ? [{ key, ...copy }] : []
  })

  if (panels.length === 0) return null

  return (
    <Reveal>
      <section
        aria-label="Not tracked yet"
        className="grid gap-4 lg:grid-cols-3"
      >
        {panels.map((panel) => (
          <UnavailablePanel
            key={panel.key}
            title={panel.title}
            description={panel.description}
          />
        ))}
      </section>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------- */
/* Failure                                                                    */
/* -------------------------------------------------------------------------- */

export function OverviewError({
  error,
  retryHref,
}: {
  error: DashboardProblem
  retryHref: string
}) {
  return (
    <Reveal>
      <Panel title="Figures unavailable" contentClassName="px-5 py-6">
        <div className="flex flex-col gap-3">
          <p className="font-title text-title-md text-foreground">
            {error.title}
          </p>
          <p className="font-body text-body-md text-muted-foreground">
            {error.detail}
          </p>
          <div className="flex flex-wrap items-center gap-4 font-label text-label-md">
            <span className="text-muted-foreground">Status {error.status}</span>
            <Link
              href={retryHref}
              className="inline-flex items-center gap-1 font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
            >
              Reload figures
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </Panel>
    </Reveal>
  )
}
