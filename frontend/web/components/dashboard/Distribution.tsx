import { cn } from "@/lib/utils"

export type DistributionSegment = {
  label: string
  value: number
  /** Text colour token, reused with `bg-current` for the bar. */
  tone: string
}

/** Horizontal distribution bars for booking states. */
export function StatusBars({ segments }: { segments: DistributionSegment[] }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  return (
    <div className="flex flex-col gap-4">
      {segments.map((segment) => {
        const percent = total === 0 ? 0 : (segment.value / total) * 100

        return (
          <div key={segment.label} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-label text-label-md text-foreground">
                {segment.label}
              </span>
              <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                {segment.value.toLocaleString("en-US")} · {percent.toFixed(1)}%
              </span>
            </div>
            <div
              role="img"
              aria-label={`${segment.label}: ${segment.value} bookings, ${percent.toFixed(1)} percent`}
              className="h-2 overflow-hidden rounded-full bg-surface-subtle"
            >
              <div
                className={cn("h-full rounded-full bg-current", segment.tone)}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Donut chart for payment states, with a legend and total in the centre. */
export function PaymentDonut({
  segments,
}: {
  segments: DistributionSegment[]
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const radius = 44
  const circumference = 2 * Math.PI * radius

  const arcs = segments.map((segment, index) => {
    const consumed = segments
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.value, 0)
    const length = total === 0 ? 0 : (segment.value / total) * circumference
    const dashOffset = total === 0 ? 0 : -((consumed / total) * circumference)

    return { segment, length, dashOffset }
  })

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
      <div className="relative shrink-0">
        <svg
          viewBox="0 0 120 120"
          className="size-36"
          role="img"
          aria-label={`Payment states: ${segments
            .map((segment) => `${segment.label} ${segment.value}`)
            .join(", ")}`}
        >
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="14"
            stroke="currentColor"
            className="text-surface-subtle"
          />
          {arcs.map(({ segment, length, dashOffset }) => (
            <circle
              key={segment.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeWidth="14"
              stroke="currentColor"
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 60 60)"
              className={segment.tone}
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-headline text-headline-sm text-foreground tabular-nums">
            {total.toLocaleString("en-US")}
          </span>
          <span className="font-label text-label-sm text-muted-foreground">
            payments
          </span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2.5 sm:w-auto sm:min-w-40">
        {segments.map((segment) => (
          <li
            key={segment.label}
            className="flex items-center justify-between gap-4 font-label text-label-md"
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn("size-2.5 rounded-full bg-current", segment.tone)}
              />
              {segment.label}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {segment.value.toLocaleString("en-US")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
