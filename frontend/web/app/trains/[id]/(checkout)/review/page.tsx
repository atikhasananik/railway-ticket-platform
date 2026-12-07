import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { ReviewBooking } from "@/components/booking/ReviewBooking"
import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import { loadTrainById } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Review your booking — Railway",
  description: "Check the journey, passengers, and fare before continuing.",
}

type ReviewPageProps = {
  params: Promise<{ id: string }>
}

/**
 * P-06 review, step 4 of 4. The draft comes from the checkout layout, so a
 * reload clears it and the page offers to start again.
 */
export default async function ReviewPage({ params }: ReviewPageProps) {
  const { id } = await params
  const result = await loadTrainById(id)

  if (!result.train) {
    if (result.error.status === 404) notFound()
    return <SeatsUnavailable error={result.error} />
  }

  const train = result.train

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        href={`/trains/${train._id}/seats`}
        className="inline-flex w-fit items-center gap-2 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to seats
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

      <ReviewBooking train={train} />
    </div>
  )
}
