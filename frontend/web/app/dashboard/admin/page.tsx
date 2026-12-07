import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  TriangleAlert,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

import {
  PaymentDonut,
  StatusBars,
  type DistributionSegment,
} from "@/components/dashboard/Distribution"
import { TrendChart } from "@/components/dashboard/TrendChart"
import { HoverLift } from "@/components/animations/HoverLift"
import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Admin dashboard — Railway",
  description:
    "Operations dashboard for bookings, payments, refunds, and deliveries.",
}

type StatTone = "positive" | "neutral" | "info" | "warning"

const statToneClasses: Record<StatTone, string> = {
  positive: "text-on-success-surface",
  neutral: "text-muted-foreground",
  info: "text-on-info-surface",
  warning: "text-on-warning-surface",
}

const statusToneClasses: Record<string, string> = {
  Confirmed: "bg-success-surface text-on-success-surface",
  Verified: "bg-success-surface text-on-success-surface",
  Pending: "bg-info-surface text-on-info-surface",
  Held: "bg-warning-surface text-on-warning-surface",
  Cancelled: "bg-surface-subtle text-muted-foreground",
  Failed: "bg-danger-surface text-on-danger-surface",
  Passenger: "bg-surface-subtle text-foreground",
  Operator: "bg-info-surface text-on-info-surface",
  Admin: "bg-primary/10 text-primary",
}

const stats: {
  label: string
  value: string
  hint: string
  href: string
  tone: StatTone
}[] = [
  {
    label: "Total users",
    value: "12,480",
    hint: "↑ 4.2% vs prior 7d",
    href: "/dashboard/admin/users",
    tone: "positive",
  },
  {
    label: "Total trains",
    value: "42",
    hint: "Active intercity & mail",
    href: "/dashboard/admin/catalogue/trains",
    tone: "neutral",
  },
  {
    label: "Total bookings",
    value: "3,214",
    hint: "↑ 6.8% vs prior 7d",
    href: "/dashboard/admin/bookings",
    tone: "positive",
  },
  {
    label: "Confirmed bookings",
    value: "2,906",
    hint: "90.4% verified",
    href: "/dashboard/admin/bookings?state=Confirmed",
    tone: "neutral",
  },
  {
    label: "Total revenue",
    value: "৳482,500",
    hint: "↑ 5.1% vs prior 7d",
    href: "/dashboard/admin/reports",
    tone: "positive",
  },
  {
    label: "Pending payments",
    value: "38",
    hint: "Awaiting verification",
    href: "/dashboard/admin/bookings?payment=Pending",
    tone: "info",
  },
  {
    label: "Pending refunds",
    value: "12",
    hint: "Needs decision",
    href: "/dashboard/admin/refunds",
    tone: "warning",
  },
]

const bookingTrend = [268, 312, 296, 358, 384, 402, 431]
const revenueTrend = [38600, 41200, 39800, 44100, 46900, 48300, 51200]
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

function StatCard({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string
  value: string
  hint: string
  href: string
  tone: StatTone
}) {
  return (
    <Link
      href={href}
      className="group h-full rounded-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      <HoverLift className="h-full">
        <Card className="h-full gap-0 py-0 transition-shadow duration-150 group-hover:shadow-sm">
          <CardContent className="flex h-full flex-col gap-1.5 p-5">
            <span className="font-label text-label-sm text-muted-foreground">
              {label}
            </span>
            <span className="font-headline text-headline-sm text-foreground tabular-nums">
              {value}
            </span>
            <span
              className={cn(
                "font-label text-label-sm tabular-nums",
                statToneClasses[tone]
              )}
            >
              {hint}
            </span>
          </CardContent>
        </Card>
      </HoverLift>
    </Link>
  )
}

function Panel({
  title,
  href,
  actionLabel = "View all",
  children,
  className,
  contentClassName,
}: {
  title: string
  href?: string
  actionLabel?: string
  children: ReactNode
  className?: string
  contentClassName?: string
}) {
  return (
    <Card className={cn("h-full gap-0 py-0", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border px-5 py-4">
        <CardTitle className="font-title text-title-md text-foreground">
          {title}
        </CardTitle>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
          >
            {actionLabel}
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className={cn("p-0", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        statusToneClasses[status] ?? "bg-surface-subtle text-muted-foreground"
      )}
    >
      {status}
    </Badge>
  )
}

function Reference({ children }: { children: string }) {
  return (
    <span className="font-mono text-mono-md text-foreground">{children}</span>
  )
}

type Column = { label: string; align?: "left" | "right" }
type Row = { key: string; cells: ReactNode[] }

function RecentTable({ columns, rows }: { columns: Column[]; rows: Row[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((column) => (
            <TableHead
              key={column.label}
              className={cn(
                "h-9 px-4 font-label text-label-sm text-muted-foreground",
                column.align === "right" && "text-right"
              )}
            >
              {column.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key} className="h-13">
            {row.cells.map((cell, index) => (
              <TableCell
                key={columns[index]?.label ?? index}
                className={cn(
                  "px-4 font-label text-label-md",
                  columns[index]?.align === "right" && "text-right"
                )}
              >
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** P-24 Admin operations dashboard. */
export default function AdminDashboardPage() {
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
            href="/dashboard/admin/deliveries"
            className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
          >
            3 deliveries failed
          </Link>
          <Link
            href="/dashboard/admin/reconciliation"
            className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
          >
            2 settlements unmatched
          </Link>
          <Link
            href="/dashboard/admin/refunds"
            className="text-foreground underline decoration-amber/60 underline-offset-4 transition-colors duration-150 hover:text-primary hover:decoration-primary"
          >
            1 refund failed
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
            href="/dashboard/admin/reports"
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
            title="Revenue trend (BDT)"
            href="/dashboard/admin/reports"
            actionLabel="View table"
            contentClassName="px-5 pt-4 pb-5"
          >
            <TrendChart
              label="Daily revenue in BDT over the last seven days, rising from 38,600 to 51,200."
              data={revenueTrend}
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
          <Panel title="Recent bookings" href="/dashboard/admin/bookings">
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

          <Panel title="Recent payments" href="/dashboard/admin/reconciliation">
            <RecentTable
              columns={[
                { label: "Reference" },
                { label: "Method" },
                { label: "Amount", align: "right" },
                { label: "State", align: "right" },
              ]}
              rows={[
                {
                  key: "pay_01J8X4C2",
                  cells: [
                    <Reference key="ref">pay_01J8X4C2</Reference>,
                    "SSLCommerz",
                    "৳2,500",
                    <StatusBadge key="status" status="Verified" />,
                  ],
                },
                {
                  key: "pay_01J8X4C3",
                  cells: [
                    <Reference key="ref">pay_01J8X4C3</Reference>,
                    "SSLCommerz",
                    "৳1,250",
                    <StatusBadge key="status" status="Pending" />,
                  ],
                },
                {
                  key: "pay_01J8X4C4",
                  cells: [
                    <Reference key="ref">pay_01J8X4C4</Reference>,
                    "SSLCommerz",
                    "৳1,800",
                    <StatusBadge key="status" status="Failed" />,
                  ],
                },
              ]}
            />
          </Panel>

          <Panel title="New users" href="/dashboard/admin/users">
            <RecentTable
              columns={[
                { label: "User" },
                { label: "Joined" },
                { label: "Role", align: "right" },
              ]}
              rows={[
                {
                  key: "nusrat",
                  cells: [
                    <div key="user" className="flex flex-col leading-tight">
                      <span className="font-label text-label-md text-foreground">
                        Nusrat Jahan
                      </span>
                      <span className="font-label text-label-sm text-muted-foreground">
                        nusrat@example.com
                      </span>
                    </div>,
                    "Today",
                    <StatusBadge key="role" status="Passenger" />,
                  ],
                },
                {
                  key: "rahim",
                  cells: [
                    <div key="user" className="flex flex-col leading-tight">
                      <span className="font-label text-label-md text-foreground">
                        Rahim Uddin
                      </span>
                      <span className="font-label text-label-sm text-muted-foreground">
                        rahim@example.com
                      </span>
                    </div>,
                    "Yesterday",
                    <StatusBadge key="role" status="Passenger" />,
                  ],
                },
                {
                  key: "tanvir",
                  cells: [
                    <div key="user" className="flex flex-col leading-tight">
                      <span className="font-label text-label-md text-foreground">
                        Tanvir Ahmed
                      </span>
                      <span className="font-label text-label-sm text-muted-foreground">
                        tanvir@example.com
                      </span>
                    </div>,
                    "2 days ago",
                    <StatusBadge key="role" status="Operator" />,
                  ],
                },
              ]}
            />
          </Panel>

          <Panel title="Audit activity" href="/dashboard/admin/audit">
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
                    "Nusrat Jahan",
                    "Changed refund policy",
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
                    "Re-sent ticket RM-7K4Q2P",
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
