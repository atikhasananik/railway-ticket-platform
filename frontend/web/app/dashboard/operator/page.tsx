import { CalendarDays, ChevronDown, TriangleAlert } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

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
  type StatTone,
} from "@/components/dashboard/OperationsPanels"
import { TrendChart } from "@/components/dashboard/TrendChart"
import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Operator dashboard — Railway",
  description:
    "Operations dashboard for bookings, tickets, deliveries, and reconciliation.",
}

const stats: {
  label: string
  value: string
  hint: string
  href: string
  tone: StatTone
}[] = [
  {
    label: "Total bookings",
    value: "3,214",
    hint: "↑ 6.8% vs prior 7d",
    href: "/dashboard/operator/bookings",
    tone: "positive",
  },
  {
    label: "Confirmed bookings",
    value: "2,906",
    hint: "90.4% verified",
    href: "/dashboard/operator/bookings?state=Confirmed",
    tone: "neutral",
  },
  {
    label: "Tickets issued",
    value: "2,871",
    hint: "Awaiting delivery",
    href: "/dashboard/operator/tickets",
    tone: "info",
  },
  {
    label: "Pending deliveries",
    value: "38",
    hint: "Awaiting send",
    href: "/dashboard/operator/deliveries",
    tone: "warning",
  },
]

const bookingTrend = [268, 312, 296, 358, 384, 402, 431]
const deliveryTrend = [210, 246, 238, 289, 305, 318, 342]
const trendLabels = ["23 Nov", "25 Nov", "27 Nov", "29 Nov"]

const bookingStates: DistributionSegment[] = [
  { label: "Confirmed", value: 2906, tone: "text-primary" },
  { label: "Held", value: 164, tone: "text-chart-3" },
  { label: "Cancelled", value: 96, tone: "text-destructive" },
  { label: "Expired", value: 48, tone: "text-muted-foreground" },
]

const paymentStates: DistributionSegment[] = [
  { label: "Verified", value: 2906, tone: "text-primary" },
  { label: "Pending", value: 38, tone: "text-chart-3" },
  { label: "Failed", value: 22, tone: "text-destructive" },
  { label: "Refunded", value: 12, tone: "text-navy" },
]

/** P-24 Operator variant of the operations dashboard. */
export default function OperatorDashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <Reveal className="flex flex-wrap items-end justify-between gap-4" y={16}>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
              Dashboard
            </h1>
            <Badge
              variant="outline"
              className="border-border bg-surface font-label text-label-sm text-muted-foreground"
            >
              Sample data for design review
            </Badge>
          </div>
          <p className="mt-1 font-body text-body-md text-muted-foreground">
            What needs attention today.
          </p>
        </div>

        <div className="relative">
          <CalendarDays
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <select
            aria-label="Date range"
            defaultValue="7"
            className="h-11 appearance-none rounded-md border border-border bg-surface pr-9 pl-9 font-label text-label-md text-foreground transition-colors duration-150 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </Reveal>

      <Reveal delay={0.05} y={12}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 font-label text-label-md sm:px-5">
          <span className="inline-flex items-center gap-2 font-semibold text-on-warning-surface">
            <TriangleAlert aria-hidden="true" className="size-4" />
            Needs attention
          </span>
          <Link
            href="/dashboard/operator/deliveries?state=Failed"
            className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
          >
            3 deliveries failed
          </Link>
          <Link
            href="/dashboard/operator/reconciliation"
            className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
          >
            2 settlements unmatched
          </Link>
        </div>
      </Reveal>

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

      <Reveal>
        <section aria-label="Trends" className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Booking trend (7 days)"
            href="/dashboard/operator/reports"
            actionLabel="View table"
            contentClassName="px-5 pt-4 pb-5"
          >
            <TrendChart
              label="Daily bookings over the last seven days, rising from 268 to 431."
              data={bookingTrend}
              labels={trendLabels}
            />
          </Panel>

          <Panel
            title="Ticket delivery trend"
            href="/dashboard/operator/reports"
            actionLabel="View table"
            contentClassName="px-5 pt-4 pb-5"
          >
            <TrendChart
              label="Tickets delivered over the last seven days, rising from 210 to 342."
              data={deliveryTrend}
              labels={trendLabels}
              tone="navy"
            />
          </Panel>
        </section>
      </Reveal>

      <Reveal>
        <section
          aria-label="Distribution"
          className="grid gap-4 lg:grid-cols-2"
        >
          <Panel title="Booking status" contentClassName="px-5 py-5">
            <StatusBars segments={bookingStates} />
          </Panel>

          <Panel title="Payment status" contentClassName="px-5 py-5">
            <PaymentDonut segments={paymentStates} />
          </Panel>
        </section>
      </Reveal>

      <Reveal>
        <section
          aria-label="Recent activity"
          className="grid gap-4 xl:grid-cols-2"
        >
          <Panel title="Recent bookings" href="/dashboard/operator/bookings">
            <RecentTable
              columns={[
                { label: "Reference" },
                { label: "Route" },
                { label: "Total", align: "right" },
                { label: "State", align: "right" },
              ]}
              rows={[
                {
                  key: "RM-7K4Q2P",
                  cells: [
                    <Reference key="ref">RM-7K4Q2P</Reference>,
                    "Dhaka → Chattogram",
                    "৳2,500",
                    <StatusBadge key="status" status="Confirmed" />,
                  ],
                },
                {
                  key: "RM-7K4Q2Q",
                  cells: [
                    <Reference key="ref">RM-7K4Q2Q</Reference>,
                    "Dhaka → Sylhet",
                    "৳1,250",
                    <StatusBadge key="status" status="Pending" />,
                  ],
                },
                {
                  key: "RM-7K4Q2R",
                  cells: [
                    <Reference key="ref">RM-7K4Q2R</Reference>,
                    "Dhaka → Rajshahi",
                    "৳900",
                    <StatusBadge key="status" status="Cancelled" />,
                  ],
                },
              ]}
            />
          </Panel>

          <Panel title="Delivery queue" href="/dashboard/operator/deliveries">
            <RecentTable
              columns={[
                { label: "Reference" },
                { label: "Channel" },
                { label: "Attempts", align: "right" },
                { label: "State", align: "right" },
              ]}
              rows={[
                {
                  key: "RM-7K4Q2P",
                  cells: [
                    <Reference key="ref">RM-7K4Q2P</Reference>,
                    "Email",
                    "1",
                    <StatusBadge key="status" status="Delivered" />,
                  ],
                },
                {
                  key: "RM-7K4Q2Q",
                  cells: [
                    <Reference key="ref">RM-7K4Q2Q</Reference>,
                    "SMS",
                    "2",
                    <StatusBadge key="status" status="Pending" />,
                  ],
                },
                {
                  key: "RM-7K4Q2R",
                  cells: [
                    <Reference key="ref">RM-7K4Q2R</Reference>,
                    "Email",
                    "3",
                    <StatusBadge key="status" status="Failed" />,
                  ],
                },
              ]}
            />
          </Panel>

          <Panel
            title="Reconciliation exceptions"
            href="/dashboard/operator/reconciliation"
          >
            <RecentTable
              columns={[
                { label: "Settlement" },
                { label: "Amount", align: "right" },
                { label: "Reason" },
                { label: "State", align: "right" },
              ]}
              rows={[
                {
                  key: "STL-2408",
                  cells: [
                    <Reference key="ref">STL-2408</Reference>,
                    "৳48,200",
                    "Gateway total mismatch",
                    <StatusBadge key="status" status="Unmatched" />,
                  ],
                },
                {
                  key: "STL-2409",
                  cells: [
                    <Reference key="ref">STL-2409</Reference>,
                    "৳12,750",
                    "Missing settlement line",
                    <StatusBadge key="status" status="Unmatched" />,
                  ],
                },
                {
                  key: "STL-2410",
                  cells: [
                    <Reference key="ref">STL-2410</Reference>,
                    "৳2,500",
                    "Duplicate capture",
                    <StatusBadge key="status" status="Pending" />,
                  ],
                },
              ]}
            />
          </Panel>

          <Panel title="Audit activity" href="/dashboard/operator/audit">
            <RecentTable
              columns={[
                { label: "Actor" },
                { label: "Action" },
                { label: "Time", align: "right" },
              ]}
              rows={[
                {
                  key: "audit-1",
                  cells: [
                    "Tanvir Ahmed",
                    "Re-sent ticket RM-7K4Q2P",
                    <span
                      key="time"
                      className="text-muted-foreground tabular-nums"
                    >
                      10:42
                    </span>,
                  ],
                },
                {
                  key: "audit-2",
                  cells: [
                    "Tanvir Ahmed",
                    "Retried delivery RM-7K4Q2R",
                    <span
                      key="time"
                      className="text-muted-foreground tabular-nums"
                    >
                      09:18
                    </span>,
                  ],
                },
                {
                  key: "audit-3",
                  cells: [
                    "System",
                    "Reconciled 42 payments",
                    <span
                      key="time"
                      className="text-muted-foreground tabular-nums"
                    >
                      08:00
                    </span>,
                  ],
                },
              ]}
            />
          </Panel>
        </section>
      </Reveal>

      <Reveal y={10}>
        <p className="font-label text-label-sm text-muted-foreground">
          Sample data for design review. Figures are not production records.
        </p>
      </Reveal>
    </div>
  )
}
