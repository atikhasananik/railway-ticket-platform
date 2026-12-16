"use client"

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getDashboardHome, normalizeDashboardRole } from "@/config/dashboard"
import { authClient } from "@/lib/auth-client"
import { getInitials } from "@/lib/initials"

/**
 * Sidebar account block. Shows the signed-in identity when there is one and a
 * sign-in prompt otherwise; the future route guard will make the signed-out
 * state unreachable.
 */
export function DashboardUser() {
  const router = useRouter()
  const { data, isPending } = authClient.useSession()
  const [signingOut, setSigningOut] = useState(false)
  const user = data?.user

  // The link follows the signed-in role: passengers land on their own
  // dashboard, staff land in operations.
  const dashboardHref = getDashboardHome(user?.role)
  const dashboardLabel =
    normalizeDashboardRole(user?.role) === "Passenger"
      ? "My dashboard"
      : "Operations dashboard"

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error("Could not sign out. Please try again.")
        setSigningOut(false)
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Please try again.")
      setSigningOut(false)
    }
  }

  const initials = getInitials(user?.name, user?.email)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={user ? `Account menu for ${user.name}` : "Account menu"}
        title={user?.name ?? "Account"}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-2 text-left transition-colors duration-150 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none data-popup-open:bg-surface-subtle"
      >
        <Avatar className="size-9 border border-border">
          {user?.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-primary/10 font-label text-label-md font-semibold text-primary">
            {isPending ? (
              ""
            ) : user ? (
              initials
            ) : (
              <UserRound className="size-4" />
            )}
          </AvatarFallback>
        </Avatar>

        <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
          <span className="truncate font-label text-label-lg font-semibold text-foreground">
            {isPending ? "Loading…" : (user?.name ?? "Guest")}
          </span>
          <span className="truncate font-label text-label-sm text-muted-foreground">
            {user ? (user.role ?? "Passenger") : "Not signed in"}
          </span>
        </span>

        <ChevronsUpDown
          aria-hidden="true"
          className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="start" className="w-60">
        {user ? (
          <>
            <div className="px-2 py-2">
              <p className="truncate font-label text-label-md font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate font-label text-label-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href={dashboardHref} />}
              className="px-2 py-2 font-label text-label-md"
            >
              {dashboardLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/" />}
              className="px-2 py-2 font-label text-label-md"
            >
              Back to site
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={signingOut}
              onClick={handleSignOut}
              className="gap-2 px-2 py-2 font-label text-label-md"
            >
              <LogOut aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <div className="px-2 py-2">
              <p className="font-label text-label-md font-semibold text-foreground">
                Not signed in
              </p>
              <p className="font-label text-label-sm text-muted-foreground">
                Sign in to view your dashboard.
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href="/login" />}
              className="px-2 py-2 font-label text-label-md"
            >
              Sign in
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/register" />}
              className="px-2 py-2 font-label text-label-md"
            >
              Create an account
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
