import { CreditCard } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Payment is tracked separately from the booking state: a `Confirmed` booking
 * can still be unpaid when it was repaired or seeded without a captured
 * payment, so the list states the flag rather than implying it from the state.
 */
export function PaymentBadge({
  paid,
  paidAt,
}: {
  paid: boolean
  paidAt: string | null
}) {
  return (
    <span className="flex flex-col items-start gap-0.5">
      <Badge
        variant="outline"
        className={cn(
          "gap-1 border-transparent font-label text-label-sm",
          paid
            ? "bg-success-surface text-on-success-surface"
            : "bg-surface-subtle text-muted-foreground"
        )}
      >
        <CreditCard aria-hidden="true" />
        {paid ? "Paid" : "Unpaid"}
      </Badge>
      {paid && paidAt ? (
        <span className="font-label text-label-sm text-muted-foreground tabular-nums">
          {formatDateTime(paidAt)}
        </span>
      ) : null}
    </span>
  )
}
