"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

import { formatCountdown } from "@/lib/seats/format"
import { cn } from "@/lib/utils"

type HoldCountdownProps = {
  expiresAt: string
  /** Called once the timer reaches zero so the parent can lock the step. */
  onExpired?: () => void
  className?: string
}

function secondsRemaining(expiresAt: string): number {
  const expiry = new Date(expiresAt).getTime()
  if (Number.isNaN(expiry)) return 0

  return Math.max(0, Math.ceil((expiry - Date.now()) / 1000))
}

/**
 * Live countdown to the server-owned hold expiry. The timer is display only;
 * the backend decides whether a hold is still valid.
 */
export function HoldCountdown({
  expiresAt,
  onExpired,
  className,
}: HoldCountdownProps) {
  const [remaining, setRemaining] = useState(() => secondsRemaining(expiresAt))

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(secondsRemaining(expiresAt))
    }, 1000)

    return () => clearInterval(timer)
  }, [expiresAt])

  useEffect(() => {
    if (remaining === 0) onExpired?.()
  }, [remaining, onExpired])

  const expired = remaining === 0
  const urgent = !expired && remaining <= 60

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-md tabular-nums transition-colors duration-200",
        expired
          ? "bg-danger-surface text-on-danger-surface"
          : urgent
            ? "bg-warning-surface text-on-warning-surface"
            : "bg-success-surface text-on-success-surface",
        className
      )}
      role="timer"
      aria-live={urgent || expired ? "polite" : "off"}
      aria-label={
        expired
          ? "Seat hold expired"
          : `${formatCountdown(remaining)} left in the seat hold`
      }
    >
      <Clock aria-hidden="true" className="size-3.5" />
      {expired ? "Hold expired" : formatCountdown(remaining)}
    </span>
  )
}
