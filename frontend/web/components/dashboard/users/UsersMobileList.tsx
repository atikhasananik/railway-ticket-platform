import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { RoleBadge, StatusBadge } from "@/components/dashboard/users/UserBadges"
import { UserAttributeMenu } from "@/components/dashboard/users/UserAttributeMenu"
import { USER_ROLE_OPTIONS, USER_STATUS_ACTION_OPTIONS } from "@/config/users"
import { getInitials } from "@/lib/initials"
import { formatDate, formatDateTime } from "@/lib/format"
import {
  isAssignableUserStatus,
  isUserRole,
  type AssignableUserStatus,
  type ListedUser,
  type UserRole,
} from "@/lib/users/types"
import { cn } from "@/lib/utils"

/** Compact directory cards for narrow screens; the table returns at `lg`. */
export function UsersMobileList({
  users,
  loading,
  onRoleSelect,
  onStatusSelect,
}: {
  users: ListedUser[]
  loading: boolean
  onRoleSelect: (user: ListedUser, role: UserRole) => void
  onStatusSelect: (user: ListedUser, status: AssignableUserStatus) => void
}) {
  return (
    <ul
      aria-busy={loading}
      className={cn(
        "flex flex-col gap-3 p-3 transition-opacity duration-150 sm:grid sm:grid-cols-2 sm:p-4 lg:hidden",
        loading && "pointer-events-none opacity-60"
      )}
    >
      {users.map((user) => (
        <li
          key={user.id}
          className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-start gap-3">
            <Avatar className="mt-0.5 border border-border">
              <AvatarFallback className="bg-primary/10 font-label text-label-md font-semibold text-primary">
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate font-label text-label-md font-semibold text-foreground">
                {user.name || "Unnamed account"}
              </p>
              <p className="font-label text-label-sm break-all text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pl-11">
            <UserAttributeMenu
              label="role"
              subject={user.name || user.email}
              value={user.role}
              options={USER_ROLE_OPTIONS}
              onSelect={(value) => {
                if (isUserRole(value)) onRoleSelect(user, value)
              }}
            >
              <RoleBadge role={user.role} />
            </UserAttributeMenu>
            <UserAttributeMenu
              label="status"
              subject={user.name || user.email}
              value={user.status}
              options={USER_STATUS_ACTION_OPTIONS}
              onSelect={(value) => {
                if (isAssignableUserStatus(value)) onStatusSelect(user, value)
              }}
            >
              <StatusBadge status={user.status} />
            </UserAttributeMenu>
            <span className="font-label text-label-sm text-muted-foreground">
              Joined {formatDate(user.createdAt)}
            </span>
            <span className="font-label text-label-sm text-muted-foreground">
              Last sign-in {formatDateTime(user.lastLoginAt)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
