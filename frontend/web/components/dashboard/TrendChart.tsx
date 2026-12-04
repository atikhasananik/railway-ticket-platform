import { cn } from "@/lib/utils"

type TrendChartProps = {
  /** Accessible description of what the line shows. */
  label: string
  data: number[]
  labels: string[]
  tone?: "primary" | "navy"
}

const VIEW_WIDTH = 420
const VIEW_HEIGHT = 132
const PAD_X = 6
const PAD_TOP = 10
const PAD_BOTTOM = 14

/**
 * Server-rendered sparkline used by the dashboard trend cards. No chart
 * dependency: the line is plain SVG so it stays crisp and cheap.
 */
export function TrendChart({
  label,
  data,
  labels,
  tone = "primary",
}: TrendChartProps) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const plotHeight = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM
  const plotWidth = VIEW_WIDTH - PAD_X * 2
  const baseline = VIEW_HEIGHT - PAD_BOTTOM

  const points = data.map((value, index) => {
    const x = PAD_X + (index * plotWidth) / Math.max(data.length - 1, 1)
    const y = PAD_TOP + (1 - (value - min) / span) * plotHeight
    return { x, y }
  })

  const line = points.map((point) => `${point.x},${point.y}`).join(" ")
  const area = `M ${points[0].x},${baseline} L ${line.replaceAll(" ", " L ")} L ${
    points[points.length - 1].x
  },${baseline} Z`
  const last = points[points.length - 1]

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className={cn("w-full", tone === "navy" ? "text-navy" : "text-primary")}
        role="img"
        aria-label={label}
      >
        <g className="text-border">
          {[0.25, 0.5, 0.75].map((fraction) => {
            const y = PAD_TOP + fraction * plotHeight
            return (
              <line
                key={fraction}
                x1={PAD_X}
                x2={VIEW_WIDTH - PAD_X}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeDasharray="2 5"
                strokeWidth={1}
              />
            )
          })}
        </g>

        <path d={area} fill="currentColor" opacity={0.08} />
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={last.x}
          cy={last.y}
          r={5.5}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={2}
        />
        <circle cx={last.x} cy={last.y} r={3} fill="currentColor" />
      </svg>

      <div className="flex justify-between font-label text-label-sm text-muted-foreground tabular-nums">
        {labels.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
    </div>
  )
}
