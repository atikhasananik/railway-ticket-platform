import Link from "next/link"
import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { TrainsError } from "@/lib/trains/types"

/** Failure panel for a train that could not be loaded for reasons other than 404. */
export function SeatsUnavailable({ error }: { error: TrainsError }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-5 py-16 sm:px-8">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-warning-surface text-on-warning-surface">
          <TriangleAlert aria-hidden="true" className="size-5" />
        </span>
        <h1 className="font-headline text-headline-sm text-foreground">
          {error.title}
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          {error.detail}
        </p>
        <div className="mt-2">
          <Button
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
