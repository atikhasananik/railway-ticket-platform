import type { Metadata } from "next"

import { Reveal } from "@/components/animations/Reveal"
import { OverviewHeader } from "@/components/dashboard/OverviewHeader"
import {
  AttentionBar,
  DistributionSection,
  KpiSection,
  NewUsersPanel,
  OverviewError,
  RecentAuditPanel,
  RecentBookingsPanel,
  RecentPaymentsPanel,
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
import { formatMoneyMinor } from "@/lib/seats/format"
import type { SearchParams } from "@/lib/search"

export const metadata: Metadata = {
  title: "Admin dashboard — Railway",
  description:
    "Live bookings, payments, refunds, and fleet figures for the operations dashboard.",
}

type AdminDashboardPageProps = {
  searchParams: Promise<SearchParams>
}

/** P-24 Admin overview, fed by `GET /api/v1/dashboard/overview`. */
export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const query = await searchParams
  const range = parseDashboardRange(query.range)
  const retryHref = `/dashboard/admin?range=${range}`
  const { overview, error } = await loadDashboardOverview(range)

  if (!overview) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <OverviewHeader
          description="Bookings, payments, and fleet health for the selected window."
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
  const newUsers = kpis.newUsers ?? { value: 0 }
  const totalUsers = kpis.totalUsers ?? { value: 0 }
  const totalTrains = kpis.totalTrains ?? { value: 0 }
  const revenue = kpis.revenueMinor ?? { value: 0 }
  const activeTrains =
    distributions.trainsByStatus?.find((status) => status.status === "active")
      ?.count ?? 0

  const bookingDelta = deltaHint(
    bookings.value,
    bookings.previous ?? 0,
    overview.rangeDays
  )
  const revenueDelta = deltaHint(
    revenue.value,
    revenue.previous ?? 0,
    overview.rangeDays
  )

  const stats: OverviewStat[] = [
    {
      label: "Total users",
      value: formatCount(totalUsers.value),
      hint:
        newUsers.value > 0
          ? `${formatCount(newUsers.value)} joined in the last ${overview.rangeDays} days`
          : "No new registrations",
      href: "/dashboard/admin/users",
      tone: newUsers.value > 0 ? "positive" : "neutral",
    },
    {
      label: "Total trains",
      value: formatCount(totalTrains.value),
      hint:
        activeTrains > 0
          ? `${formatCount(activeTrains)} active`
          : "None active",
      href: "/dashboard/admin/catalogue/trains",
      tone: "neutral",
    },
    {
      label: "Total bookings",
      value: formatCount(bookings.value),
      hint: bookingDelta.text,
      href: "/dashboard/admin/bookings",
      tone: bookingDelta.tone,
    },
    {
      label: "Confirmed bookings",
      value: formatCount(confirmed.value),
      hint: shareHint(confirmed.value, bookings.value),
      href: "/dashboard/admin/bookings?state=Confirmed",
      tone: "neutral",
    },
    {
      label: "Total revenue",
      value: formatMoneyMinor(revenue.value) ?? "—",
      hint: revenueDelta.text,
      tone: revenueDelta.tone,
    },
    {
      label: "Pending payments",
      value: formatCount(kpis.pendingPayments.value),
      hint:
        kpis.pendingPayments.value === 0
          ? "Nothing waiting"
          : "Awaiting verification",
      href: "/dashboard/admin/bookings?state=PaymentPending",
      tone: "info",
    },
    {
      label: "Pending refunds",
      value: "—",
      hint: "No refund records yet",
      tone: "neutral",
    },
  ]

  const attention =
    kpis.pendingPayments.value > 0
      ? [
          {
            label: `${formatCount(kpis.pendingPayments.value)} bookings awaiting payment`,
            href: "/dashboard/admin/bookings?state=PaymentPending",
          },
        ]
      : []

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <OverviewHeader
        description="Bookings, payments, and fleet health for the selected window."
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
            title="Revenue trend (BDT)"
            points={trends.revenueMinor ?? []}
            tone="navy"
            emptyTitle="No verified revenue in this period"
            emptyDescription="The chart fills as server-verified payments are captured."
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
          {/* Five columns need the full width at desktop; the shorter panels
              pair up below. */}
          <div className="xl:col-span-2">
            <RecentBookingsPanel
              bookings={recent.bookings}
              href="/dashboard/admin/bookings"
              showAmount
            />
          </div>
          <RecentPaymentsPanel payments={recent.payments ?? []} />
          <NewUsersPanel
            users={recent.users ?? []}
            href="/dashboard/admin/users"
          />
          <div className="xl:col-span-2">
            <RecentAuditPanel entries={recent.audit} />
          </div>
        </section>
      </Reveal>

      <UnavailableSection keys={overview.notAvailable} />
    </div>
  )
}
