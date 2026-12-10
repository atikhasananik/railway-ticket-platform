"use client"

import { CalendarDays, ChevronDown } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { useTransition } from "react"

import type { DashboardRange } from "@/lib/dashboard/types"

/**
 * P-24 date-range control. The current range is passed down from the page, so
 * this component never reads search params itself, and changing it re-renders
 * the server component with the new window.
 */
export function OverviewRangeSelect({ value }: { value: DashboardRange }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  function handleChange(next: string) {
    startTransition(() => {
      router.replace(`${pathname}?range=${next}`, { scroll: false })
    })
  }

  return (
    <div className="relative">
      <CalendarDays
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <select
        aria-label="Date range"
        value={String(value)}
        disabled={isPending}
        onChange={(event) => handleChange(event.target.value)}
        className="h-11 appearance-none rounded-md border border-border bg-surface pr-9 pl-9 font-label text-label-md text-foreground transition-colors duration-150 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:opacity-60"
      >
        <option value="7">Last 7 days</option>
        <option value="30">Last 30 days</option>
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
