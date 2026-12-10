import { Reveal } from "@/components/animations/Reveal"
import { OverviewRangeSelect } from "@/components/dashboard/OverviewRangeSelect"
import { Badge } from "@/components/ui/badge"
import { formatTime } from "@/lib/dashboard/format"
import type { DashboardRange } from "@/lib/dashboard/types"

/**
 * Page title, freshness stamp, and the date-range control shared by the Admin
 * and Operator overviews. The stamp is the server's `generatedAt`, so it says
 * exactly when the figures were aggregated.
 */
export function OverviewHeader({
  description,
  range,
  generatedAt,
}: {
  description: string
  range: DashboardRange
  generatedAt?: string
}) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4" y={16}>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
            Dashboard
          </h1>
          <Badge
            variant="outline"
            className="border-border bg-surface font-label text-label-sm text-muted-foreground tabular-nums"
          >
            {generatedAt
              ? `Updated ${formatTime(generatedAt)}`
              : "Figures unavailable"}
          </Badge>
        </div>
        <p className="mt-1 font-body text-body-md text-muted-foreground">
          {description}
        </p>
      </div>

      <OverviewRangeSelect value={range} />
    </Reveal>
  )
}
