"use client"

import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react"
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

const fallbackClass =
  "bg-primary/10 font-label text-label-md font-semibold text-primary"

/**
 * Session-aware navbar account controls. Signed-out visitors get the usual
 * Sign in / Sign up actions; signed-in users get their avatar, name, and a
 * shadcn dropdown menu with their identity, Dashboard link, and Sign out.
 */
export function UserMenu() {
  const router = useRouter()
  const { data, isPending } = authClient.useSession()
  const [signingOut, setSigningOut] = useState(false)

  // Keep the auth slot stable while the session resolves so the header does
  // not flash Sign in / Sign up for an already signed-in visitor.
  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="block size-9 animate-pulse rounded-full border border-border bg-surface-subtle"
      />
    )
  }

  const user = data?.user

  if (!user) {
    return (
      <>
        <Link
          href="/register"
          className="hidden min-h-[44px] items-center justify-center rounded-md px-2 font-label text-label-lg font-semibold text-primary transition-colors duration-150 hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:inline-flex"
        >
          Sign up
        </Link>
        <Link
          href="/login"
          className="hidden min-h-[44px] items-center justify-center rounded-md border border-border bg-surface px-4 font-label text-label-lg text-foreground transition duration-150 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none active:scale-[0.98] sm:inline-flex"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="font-label text-label-md font-semibold text-primary transition-opacity duration-150 active:opacity-70 sm:hidden"
        >
          Sign up
        </Link>
        <Link
          href="/login"
          className="font-label text-label-md text-muted-foreground transition-opacity duration-150 active:opacity-70 sm:hidden"
        >
          Sign in
        </Link>
      </>
    )
  }

  const initials = getInitials(user.name, user.email)
  const role = user.role ?? "Passenger"
  // The menu link follows the signed-in role, so staff and passengers each
  // land on their own dashboard root.
  const dashboardHref = getDashboardHome(role)
  const dashboardLabel =
    normalizeDashboardRole(role) === "Passenger"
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-transparent p-0.5 transition-colors duration-150 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none data-popup-open:bg-surface-subtle sm:border-border sm:bg-surface sm:pr-2.5 sm:hover:border-primary/25"
      >
        <Avatar className="size-9 border border-border">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className={fallbackClass}>{initials}</AvatarFallback>
        </Avatar>

        <span className="flex max-w-[5rem] flex-col items-start leading-tight min-[360px]:max-w-[7rem] sm:max-w-[9rem]">
          <span className="w-full truncate font-label text-label-md font-semibold text-foreground">
            {user.name}
          </span>
          <span className="hidden font-label text-[11px] leading-tight font-normal text-muted-foreground sm:block">
            {role}
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 text-muted-foreground transition-transform duration-150 group-data-popup-open:rotate-180 sm:block"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <Avatar className="size-9 border border-border">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className={fallbackClass}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-label text-label-md font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate font-label text-label-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          render={<Link href={dashboardHref} />}
          className="gap-2 px-2 py-2 font-label text-label-md"
        >
          <LayoutDashboard aria-hidden="true" />
          {dashboardLabel}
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
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
