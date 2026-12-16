import { LockKeyhole, SearchX, ShieldX, TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { TrainsError } from "@/lib/trains/types"

export function TrainsMobileListSkeleton() {
  return (
    <ul className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-2 sm:p-4 xl:hidden">
      {Array.from({ length: 4 }).map((_, row) => (
        <li
          key={row}
          className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-32 max-w-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 3 }).map((_, cell) => (
              <div key={cell} className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-24 max-w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-8 flex-1" />
            <Skeleton className="h-8 flex-1" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function TrainsTableSkeleton() {
  return (
    <div aria-label="Loading trains" role="status">
      <div className="hidden xl:block">
        <div className="flex h-10 items-center gap-6 border-b border-border px-5">
          {[40, 60, 40, 60].map((width, index) => (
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
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>

      <TrainsMobileListSkeleton />

      <span className="sr-only">Loading trains…</span>
    </div>
  )
}

export function TrainsEmptyState({
  filtered,
  onClear,
}: {
  filtered: boolean
  onClear?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground">
        <SearchX aria-hidden="true" className="size-5" />
      </span>
      <div>
        <p className="font-title text-title-md text-foreground">
          {filtered ? "No trains match" : "No trains yet"}
        </p>
        <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
          {filtered
            ? "Try a different train number or reset the list."
            : "Register the first train in the operator catalogue."}
        </p>
      </div>
      {filtered && onClear ? (
        <Button variant="outline" onClick={onClear}>
          Clear filters
        </Button>
      ) : null}{" "}
    </div>
  )
}

export function TrainsErrorState({
  error,
  onRetry,
}: {
  error: TrainsError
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
            The train catalogue is only available to signed-in Admins.
          </p>
        </div>
        <Link
          href="/login?next=/dashboard/admin/catalogue/trains"
          className={buttonVariants({ variant: "outline" })}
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
            Your role can use the dashboard, but it cannot manage trains.
          </p>
        </div>
        <Link
          href="/dashboard/admin"
          className={buttonVariants({ variant: "outline" })}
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
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
