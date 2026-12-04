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
import { getInitials } from "@/lib/initials"
import { formatDate, formatDateTime } from "@/lib/users/format"
import type { ListedUser } from "@/lib/users/types"
import { cn } from "@/lib/utils"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

export function UsersTable({
  users,
  loading,
}: {
  users: ListedUser[]
  loading: boolean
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
                <RoleBadge role={user.role} />
              </TableCell>

              <TableCell>
                <StatusBadge status={user.status} />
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
