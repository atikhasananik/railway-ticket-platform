import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const successStates = new Set(["Confirmed", "Captured"])
const pendingStates = new Set([
  "Held",
  "PaymentPending",
  "Initiated",
  "Redirected",
  "Pending",
  "Verified",
  "Reconciled",
])
const dangerStates = new Set([
  "Failed",
  "Declined",
  "TimedOut",
  "Cancelled",
  "Expired",
])

/**
 * One small status pill shared by the booking, ticket, and payment lists.
 * The lifecycle words come straight from the server, so no state is invented.
 */
export function StatusBadge({ state }: { state: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        successStates.has(state) &&
          "bg-success-surface text-on-success-surface",
        pendingStates.has(state) &&
          "bg-warning-surface text-on-warning-surface",
        dangerStates.has(state) && "bg-danger-surface text-on-danger-surface",
        !successStates.has(state) &&
          !pendingStates.has(state) &&
          !dangerStates.has(state) &&
          "bg-surface-subtle text-muted-foreground"
      )}
    >
      {state}
    </Badge>
  )
}
