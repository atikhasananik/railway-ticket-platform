import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { JourneyBanner } from "@/components/seats/JourneyBanner"
import { SeatSelection } from "@/components/seats/SeatSelection"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import type { SearchParams } from "@/lib/search"
import { buildSeatClasses } from "@/lib/trains/seat-classes"
import { loadTrainById } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Choose your seats — Railway",
  description:
    "Review the recorded classes, capacity, and fare for this train before booking.",
}

type SeatsPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<SearchParams>
}

/** Party size from the search URL; anything unusable falls back to one. */
function readPassengers(params: SearchParams): number {
  const raw = params.passengers
  const value = Array.isArray(raw) ? raw[0] : raw
  const parsed = Number.parseInt(value ?? "", 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

/**
 * P-04 seat step, dynamic per train. Until DQ-10 is answered the page shows the
 * class and capacity the catalogue actually records and never invents seats,
 * availability, or totals. Continue is intentionally disabled.
 */
export default async function SeatsPage({
  params,
  searchParams,
}: SeatsPageProps) {
  const { id } = await params
  const query = await searchParams

  const result = await loadTrainById(id)

  if (!result.train) {
    if (result.error.status === 404) notFound()
    return <SeatsUnavailable error={result.error} />
  }

  const train = result.train
  const passengers = readPassengers(query)
  const classes = buildSeatClasses(train)

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        href="/search"
        className="inline-flex w-fit items-center gap-2 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to search
      </Link>

      <header className="flex flex-col gap-1">
        <p className="font-label text-label-sm text-muted-foreground tabular-nums">
          {train.name} {train.number}
        </p>
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Choose your seats
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Pick a class for this journey. Seat maps and live availability are not
          open yet.
        </p>
      </header>

      <CheckoutStepper current={2} />

      <JourneyBanner train={train} />

      <SeatSelection
        trainId={train._id}
        trainNumber={train.number}
        trainName={train.name}
        origin={train.origin ?? ""}
        destination={train.destination ?? ""}
        status={train.status}
        passengers={passengers}
        classes={classes}
        initialClassCode={firstValue(query.class)}
        initialCoachCode={firstValue(query.coach)}
      />
    </div>
  )
}
