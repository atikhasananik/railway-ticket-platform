import { LockKeyhole, SearchX, ShieldX, TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { UsersError } from "@/lib/users/types"

export function UsersTableSkeleton() {
  return (
    <div aria-label="Loading users" role="status">
      <div className="hidden lg:block">
        <div className="flex h-10 items-center gap-6 border-b border-border px-5">
          {[24, 32, 16, 20, 20, 20].map((width, index) => (
            <Skeleton
              key={index}
              className="h-3"
              style={{ width: `${width * 4}px` }}
            />
          ))}
        </div>

        {Array.from({ length: 6 }).map((_, row) => (
          <div
            key={row}
            className="flex h-16 items-center gap-6 border-b border-border px-5 last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-2 sm:p-4 lg:hidden">
        {Array.from({ length: 5 }).map((_, row) => (
          <div
            key={row}
            className="flex flex-col gap-2.5 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="flex items-center gap-3 pl-11">
              <Skeleton className="h-5 w-28 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      <span className="sr-only">Loading users…</span>
    </div>
  )
}

export function UsersEmptyState({
  filtered,
  onClear,
}: {
  filtered: boolean
  onClear: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground">
        <SearchX aria-hidden="true" className="size-5" />
      </span>
      <div>
        <p className="font-title text-title-md text-foreground">
          {filtered ? "No users match these filters" : "No accounts yet"}
        </p>
        <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
          {filtered
            ? "Try a different name or email, or reset the role and status filters."
            : "New registrations appear here as soon as an account is created."}
        </p>
      </div>
      {filtered ? (
        <Button variant="outline" size="lg" onClick={onClear}>
          Clear filters
        </Button>
      ) : null}
    </div>
  )
}

export function UsersErrorState({
  error,
  onRetry,
}: {
  error: UsersError
  onRetry: () => void
}) {
  if (error.status === 401) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-warning-surface text-on-warning-surface">
          <LockKeyhole aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="font-title text-title-md text-foreground">
            Sign in required
          </p>
          <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
            The user directory is only available to signed-in Admins.
          </p>
        </div>
        <Link
          href="/login?next=/dashboard/admin/users"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Sign in
        </Link>
      </div>
    )
  }

  if (error.status === 403) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-on-danger-surface">
          <ShieldX aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="font-title text-title-md text-foreground">
            Admin access required
          </p>
          <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
            Your role can use the dashboard, but it cannot manage users and
            roles.
          </p>
        </div>
        <Link
          href="/dashboard/admin"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-on-danger-surface">
        <TriangleAlert aria-hidden="true" className="size-5" />
      </span>
      <div>
        <p className="font-title text-title-md text-foreground">
          {error.title}
        </p>
        <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
          {error.detail}
        </p>
      </div>
      <Button variant="outline" size="lg" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
