import { Badge } from "@/components/ui/badge"
import {
  roleBadgeClasses,
  roleLabels,
  statusBadgeClasses,
  statusLabels,
} from "@/config/users"
import type { UserRole, UserStatus } from "@/lib/users/types"
import { cn } from "@/lib/utils"

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        roleBadgeClasses[role]
      )}
    >
      {roleLabels[role]}
    </Badge>
  )
}

export function StatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        statusBadgeClasses[status]
      )}
    >
      {statusLabels[status]}
    </Badge>
  )
}
