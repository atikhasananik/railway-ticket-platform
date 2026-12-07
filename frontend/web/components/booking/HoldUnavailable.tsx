import Link from "next/link"
import { TimerOff, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { SeatsError } from "@/lib/seats/types"

type HoldUnavailableProps = {
  error: SeatsError
  /** Seat step to return to; already includes class, coach, and party size. */
  seatsHref: string
}

/**
 * Failure panel for a hold that cannot be read: expired, cancelled, missing,
 * or owned by someone else. The copy is derived from the API problem code so
 * the visitor always has an honest next step.
 */
export function HoldUnavailable({ error, seatsHref }: HoldUnavailableProps) {
  const expired = error.status === 410 || error.code === "hold_expired"
  const forbidden = error.status === 403
  const signIn = error.status === 401

  const title = expired
    ? "Your seat hold expired"
    : forbidden
      ? "This hold belongs to another passenger"
      : signIn
        ? "Sign in to see this hold"
        : "This seat hold is no longer active"

  const detail = expired
    ? "The ten-minute hold ended and the seats were released to other passengers. Choose seats again to continue."
    : forbidden
      ? "Holds are private to the passenger who created them. Start a new selection with your own account."
      : signIn
        ? "Your session ended before the passenger details were saved. Sign in and choose seats again."
        : error.detail

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-5 py-16 sm:px-8">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-warning-surface text-on-warning-surface">
          {expired ? (
            <TimerOff aria-hidden="true" className="size-5" />
          ) : (
            <TriangleAlert aria-hidden="true" className="size-5" />
          )}
        </span>
        <h1 className="font-headline text-headline-sm text-foreground">
          {title}
        </h1>
        <p className="font-body text-body-md text-muted-foreground">{detail}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {signIn ? (
            <Button
              className="h-11 rounded-md px-5"
              render={
                <Link href={`/login?next=${encodeURIComponent(seatsHref)}`} />
              }
            >
              Sign in
            </Button>
          ) : (
            <Button
              className="h-11 rounded-md px-5"
              render={<Link href={seatsHref} />}
            >
              Choose seats again
            </Button>
          )}
          <Button
            variant="outline"
            className="h-11 rounded-md px-5"
            render={<Link href="/search" />}
          >
            Back to search
          </Button>
        </div>
      </div>
    </div>
  )
}
