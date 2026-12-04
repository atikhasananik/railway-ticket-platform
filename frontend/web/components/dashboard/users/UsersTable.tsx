import { BadgeCheck } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RoleBadge, StatusBadge } from "@/components/dashboard/users/UserBadges"
import { UserAttributeMenu } from "@/components/dashboard/users/UserAttributeMenu"
import { USER_ROLE_OPTIONS, USER_STATUS_ACTION_OPTIONS } from "@/config/users"
import { getInitials } from "@/lib/initials"
import { formatDate, formatDateTime } from "@/lib/users/format"
import {
  isAssignableUserStatus,
  isUserRole,
  type AssignableUserStatus,
  type ListedUser,
  type UserRole,
} from "@/lib/users/types"
import { cn } from "@/lib/utils"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

export function UsersTable({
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
    <div
      className={cn(
        "transition-opacity duration-150",
        loading && "pointer-events-none opacity-60"
      )}
      aria-busy={loading}
    >
      <Table>
        <TableCaption className="sr-only">
          Railway accounts, newest first
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>User</TableHead>
            <TableHead className={headClasses}>Email</TableHead>
            <TableHead className={headClasses}>Role</TableHead>
            <TableHead className={headClasses}>Status</TableHead>
            <TableHead className={headClasses}>Registered</TableHead>
            <TableHead className={cn(headClasses, "pr-5")}>
              Last sign-in
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="h-16">
              <TableCell className="pl-5">
                <div className="flex items-center gap-3">
                  <Avatar className="border border-border">
                    <AvatarFallback className="bg-primary/10 font-label text-label-md font-semibold text-primary">
                      {getInitials(user.name, user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-48 truncate font-label text-label-md font-semibold text-foreground">
                    {user.name || "Unnamed account"}
                  </span>
                </div>
              </TableCell>

              <TableCell>
                <span className="block font-label text-label-md text-foreground">
                  {user.email}
                </span>
                <span className="mt-0.5 flex items-center gap-1 font-label text-label-sm text-muted-foreground">
                  {user.emailVerified ? (
                    <>
                      <BadgeCheck
                        aria-hidden="true"
                        className="size-3.5 text-primary"
                      />
                      Verified
                    </>
                  ) : (
                    user.phone || "Not verified"
                  )}
                </span>
              </TableCell>

              <TableCell>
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
              </TableCell>

              <TableCell>
                <UserAttributeMenu
                  label="status"
                  subject={user.name || user.email}
                  value={user.status}
                  options={USER_STATUS_ACTION_OPTIONS}
                  onSelect={(value) => {
                    if (isAssignableUserStatus(value))
                      onStatusSelect(user, value)
                  }}
                >
                  <StatusBadge status={user.status} />
                </UserAttributeMenu>
              </TableCell>

              <TableCell className="font-label text-label-md text-muted-foreground">
                {formatDate(user.createdAt)}
              </TableCell>

              <TableCell className="pr-5 font-label text-label-md text-muted-foreground">
                {formatDateTime(user.lastLoginAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
