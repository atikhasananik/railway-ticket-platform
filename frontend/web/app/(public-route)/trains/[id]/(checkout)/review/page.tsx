import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { HoldUnavailable } from "@/components/booking/HoldUnavailable"
import { ReviewBooking } from "@/components/booking/ReviewBooking"
import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import { loadHold } from "@/lib/seats/server"
import type { SearchParams } from "@/lib/search"
import { loadTrainById } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Review your booking — Railway",
  description: "Check the journey, passengers, and fare before continuing.",
}

type ReviewPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<SearchParams>
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

/**
 * P-06 review, step 4 of 4. The hold is read from the server, so a reload keeps
 * the seats and passengers until the countdown ends.
 */
export default async function ReviewPage({
  params,
  searchParams,
}: ReviewPageProps) {
  const { id } = await params
  const query = await searchParams
  const reference = firstValue(query.hold).trim()
  const seatsHref = `/trains/${id}/seats`

  if (!reference) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col px-5 py-16 sm:px-8">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="font-headline text-headline-sm text-foreground">
            No seat hold to review
          </h1>
          <p className="font-body text-body-md text-muted-foreground">
            Choose seats first. The hold is created when you continue from the
            seat map.
          </p>
          <div className="mt-2">
            <Link
              href={seatsHref}
              className="inline-flex h-11 items-center rounded-md bg-primary px-5 font-label text-label-lg text-primary-foreground hover:bg-primary-dark"
            >
              Choose seats
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const [result, holdResult] = await Promise.all([
    loadTrainById(id),
    loadHold(reference),
  ])

  if (!result.train) {
    if (result.error.status === 404) notFound()
    return <SeatsUnavailable error={result.error} />
  }

  if (holdResult.error) {
    return <HoldUnavailable error={holdResult.error} seatsHref={seatsHref} />
  }

  const train = result.train
  const hold = holdResult.hold

  if (hold.trainId !== train._id) {
    return (
      <HoldUnavailable
        error={{
          status: 404,
          title: "Hold not found",
          detail: "This seat hold belongs to a different train.",
          messages: [],
        }}
        seatsHref={seatsHref}
      />
    )
  }

  const backHref = `/trains/${train._id}/passengers?hold=${encodeURIComponent(
    hold.reference
  )}`

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        href={backHref}
        className="inline-flex w-fit items-center gap-2 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to passenger details
      </Link>

      <header className="flex flex-col gap-1">
        <p className="font-label text-label-sm text-muted-foreground tabular-nums">
          {train.name} {train.number}
        </p>
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Review your booking
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Check the journey, passengers, and fare before continuing.
        </p>
      </header>

      <CheckoutStepper current={4} />

      <ReviewBooking train={train} hold={hold} />
    </div>
  )
}
