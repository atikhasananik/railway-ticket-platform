import { LockKeyhole, SearchX, ShieldX, TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { BookingsError } from "@/lib/bookings/types"

export function BookingsTableSkeleton() {
  return (
    <div aria-label="Loading bookings" role="status">
      <div className="hidden xl:block">
        <div className="flex h-10 items-center gap-6 border-b border-border px-5">
          {[20, 28, 24, 16, 20, 18, 16, 14, 12].map((width, index) => (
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
            className="flex h-[72px] items-center gap-6 border-b border-border px-5 last:border-b-0"
          >
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-36" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-4 w-20" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="ml-auto h-4 w-16" />
          </div>
        ))}
      </div>

      <ul className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-2 sm:p-4 xl:hidden">
        {Array.from({ length: 4 }).map((_, row) => (
          <li
            key={row}
            className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, cell) => (
                <div key={cell} className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <span className="sr-only">Loading bookings…</span>
    </div>
  )
}

export function BookingsEmptyState({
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
          {filtered ? "No bookings match." : "No bookings yet"}
        </p>
        <p className="mt-1 max-w-md font-body text-body-md text-muted-foreground">
          {filtered
            ? "Check the reference or email, or widen the state and travel-date filters."
            : "Bookings appear here as soon as a passenger holds seats."}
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

export function BookingsErrorState({
  error,
  signInHref,
  homeHref,
  onRetry,
}: {
  error: BookingsError
  signInHref: string
  homeHref: string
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
            The booking list is only available to signed-in staff.
          </p>
        </div>
        <Link
          href={signInHref}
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
            Staff access required
          </p>
          <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
            Every booking is readable by an Admin or an Operator only.
          </p>
        </div>
        <Link
          href={homeHref}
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
