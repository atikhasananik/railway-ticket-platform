import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { HoverLift } from "@/components/animations/HoverLift"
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

export type StatTone = "positive" | "neutral" | "info" | "warning"

const statToneClasses: Record<StatTone, string> = {
  positive: "text-on-success-surface",
  neutral: "text-muted-foreground",
  info: "text-on-info-surface",
  warning: "text-on-warning-surface",
}

const statusToneClasses: Record<string, string> = {
  Confirmed: "bg-success-surface text-on-success-surface",
  Verified: "bg-success-surface text-on-success-surface",
  Delivered: "bg-success-surface text-on-success-surface",
  Pending: "bg-info-surface text-on-info-surface",
  Held: "bg-warning-surface text-on-warning-surface",
  Unmatched: "bg-warning-surface text-on-warning-surface",
  Cancelled: "bg-surface-subtle text-muted-foreground",
  Failed: "bg-danger-surface text-on-danger-surface",
  Passenger: "bg-surface-subtle text-foreground",
  Operator: "bg-info-surface text-on-info-surface",
  Admin: "bg-primary/10 text-primary",
}

/**
 * Small presentational pieces shared by the Admin and Operator dashboards.
 * Keeping them here means both role variants stay visually identical.
 */
export function StatCard({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string
  value: string
  hint: string
  /** Omit to render a non-interactive card, e.g. a metric with no page yet. */
  href?: string
  tone: StatTone
}) {
  const card = (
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
  )

  if (!href) return <div className="h-full">{card}</div>

  return (
    <Link
      href={href}
      className="group h-full rounded-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      {card}
    </Link>
  )
}

export function Panel({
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
      <CardContent className={cn("flex-1 p-0", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  )
}

export function StatusBadge({ status }: { status: string }) {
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

export function Reference({ children }: { children: string }) {
  return (
    <span className="font-mono text-mono-md text-foreground">{children}</span>
  )
}

export type Column = { label: string; align?: "left" | "right" }
export type Row = { key: string; cells: ReactNode[] }

export function RecentTable({
  columns,
  rows,
}: {
  columns: Column[]
  rows: Row[]
}) {
  return (
    <>
      <div className="hidden lg:block">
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
      </div>

      <ul className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-2 sm:p-4 lg:hidden">
        {rows.map((row) => {
          const [titleCell, ...restCells] = row.cells
          const prominentCells = restCells
            .map((cell, restIndex) => ({
              cell,
              column: columns[restIndex + 1],
              index: restIndex + 1,
            }))
            .filter(({ column }) => column?.align === "right")
          const detailCells = restCells
            .map((cell, restIndex) => ({
              cell,
              column: columns[restIndex + 1],
              index: restIndex + 1,
            }))
            .filter(({ column }) => column?.align !== "right")

          return (
            <li
              key={row.key}
              className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 font-label text-label-md [overflow-wrap:anywhere] text-foreground">
                  {titleCell}
                </div>
                {prominentCells.length > 0 ? (
                  <div className="flex shrink-0 flex-col items-end gap-2 text-right tabular-nums">
                    {prominentCells.map(({ cell, column, index }) => (
                      <div
                        key={column?.label ?? index}
                        className="flex flex-col items-end gap-0.5"
                      >
                        {column?.label ? (
                          <span className="font-label text-label-sm text-muted-foreground">
                            {column.label}
                          </span>
                        ) : null}
                        {cell}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {detailCells.length > 0 ? (
                <dl className="flex flex-col gap-2.5">
                  {detailCells.map(({ cell, column, index }) => (
                    <div
                      key={column?.label ?? index}
                      className="flex items-start justify-between gap-4 font-label text-label-md"
                    >
                      <dt className="shrink-0 text-label-sm text-muted-foreground">
                        {column?.label}
                      </dt>
                      <dd className="min-w-0 flex-1 text-right [overflow-wrap:anywhere] text-foreground">
                        {cell}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </li>
          )
        })}
      </ul>
    </>
  )
}
