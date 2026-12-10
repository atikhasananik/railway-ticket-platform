import type { Metadata } from "next"

import { Reveal } from "@/components/animations/Reveal"
import { OverviewHeader } from "@/components/dashboard/OverviewHeader"
import {
  AttentionBar,
  DistributionSection,
  KpiSection,
  OverviewError,
  RecentAuditPanel,
  RecentBookingsPanel,
  TrendPanel,
  UnavailableSection,
  type OverviewStat,
} from "@/components/dashboard/OverviewSections"
import {
  deltaHint,
  formatCount,
  shareHint,
  toBookingSegments,
  toPaymentSegments,
} from "@/lib/dashboard/format"
import {
  loadDashboardOverview,
  parseDashboardRange,
} from "@/lib/dashboard/server"
import type { SearchParams } from "@/lib/search"

export const metadata: Metadata = {
  title: "Operator dashboard — Railway",
  description:
    "Live bookings, holds, and payment activity for the operations dashboard.",
}

type OperatorDashboardPageProps = {
  searchParams: Promise<SearchParams>
}

/**
 * P-24 Operator overview, fed by `GET /api/v1/dashboard/overview`.
 *
 * The Operator response carries no money keys at all — the service omits them —
 * so this page composes the same sections as the Admin overview without a
 * revenue card, revenue trend, or amounts in the recent-bookings table.
 */
export default async function OperatorDashboardPage({
  searchParams,
}: OperatorDashboardPageProps) {
  const query = await searchParams
  const range = parseDashboardRange(query.range)
  const retryHref = `/dashboard/operator?range=${range}`
  const { overview, error } = await loadDashboardOverview(range)

  if (!overview) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <OverviewHeader
          description="What needs attention today, for the selected window."
          range={range}
        />
        <OverviewError
          error={
            error ?? {
              status: 500,
              title: "Could not load the dashboard",
              detail: "The dashboard service returned no figures.",
            }
          }
          retryHref={retryHref}
        />
      </div>
    )
  }

  const { kpis, distributions, trends, recent } = overview
  const bookings = kpis.totalBookings
  const confirmed = kpis.confirmedBookings
  const heldNow = kpis.heldNow ?? { value: 0 }

  const bookingDelta = deltaHint(
    bookings.value,
    bookings.previous ?? 0,
    overview.rangeDays
  )
  const confirmedDelta = deltaHint(
    confirmed.value,
    confirmed.previous ?? 0,
    overview.rangeDays
  )

  const stats: OverviewStat[] = [
    {
      label: "Total bookings",
      value: formatCount(bookings.value),
      hint: bookingDelta.text,
      href: "/dashboard/operator/bookings",
      tone: bookingDelta.tone,
    },
    {
      label: "Confirmed bookings",
      value: formatCount(confirmed.value),
      hint: shareHint(confirmed.value, bookings.value),
      href: "/dashboard/operator/bookings?state=Confirmed",
      tone: confirmedDelta.tone,
    },
    {
      label: "Held right now",
      value: formatCount(heldNow.value),
      hint:
        heldNow.value === 0
          ? "No seats on hold"
          : "Seats held while payment completes",
      href: "/dashboard/operator/bookings?state=Held",
      tone: heldNow.value === 0 ? "neutral" : "warning",
    },
    {
      label: "Pending payments",
      value: formatCount(kpis.pendingPayments.value),
      hint:
        kpis.pendingPayments.value === 0
          ? "Nothing waiting"
          : "Awaiting verification",
      href: "/dashboard/operator/bookings?state=PaymentPending",
      tone: "info",
    },
  ]

  const attention =
    kpis.pendingPayments.value > 0
      ? [
          {
            label: `${formatCount(kpis.pendingPayments.value)} bookings awaiting payment`,
            href: "/dashboard/operator/bookings?state=PaymentPending",
          },
        ]
      : []

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <OverviewHeader
        description="What needs attention today, for the selected window."
        range={range}
        generatedAt={overview.generatedAt}
      />

      <AttentionBar items={attention} />

      <KpiSection stats={stats} />

      <Reveal>
        <section aria-label="Trends" className="grid gap-4 lg:grid-cols-2">
          <TrendPanel
            title={`Booking trend (${overview.rangeDays} days)`}
            points={trends.bookings}
            emptyTitle="No bookings in this period"
            emptyDescription="Daily booking counts appear once bookings are created."
          />

          <TrendPanel
            title={`Confirmed bookings (${overview.rangeDays} days)`}
            points={trends.confirmedBookings}
            tone="navy"
            emptyTitle="No confirmed bookings in this period"
            emptyDescription="The chart fills as server-verified payments confirm bookings."
          />
        </section>
      </Reveal>

      <DistributionSection
        bookingStates={toBookingSegments(distributions.bookingStates)}
        paymentStates={toPaymentSegments(distributions.paymentStates)}
      />

      <Reveal>
        <section
          aria-label="Recent activity"
          className="grid gap-4 xl:grid-cols-2"
        >
          <RecentBookingsPanel
            bookings={recent.bookings}
            href="/dashboard/operator/bookings"
            showAmount={false}
          />
          <RecentAuditPanel entries={recent.audit} />
        </section>
      </Reveal>

      <UnavailableSection keys={overview.notAvailable} />
    </div>
  )
}
