import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { JourneyBanner } from "@/components/seats/JourneyBanner"
import { SeatSelection } from "@/components/seats/SeatSelection"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import { loadPurchaser } from "@/lib/auth-server"
import { loadComposition } from "@/lib/seats/server"
import type { SearchParams } from "@/lib/search"
import { loadTrainById } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Choose your seats — Railway",
  description:
    "Pick a class, coach, and available seats for this train. Seats are held by the server while you check out.",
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

/** Seat ids kept in the URL across a sign-in redirect. */
function readSeatIds(params: SearchParams): string[] {
  return firstValue(params.seats)
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 9)
}

/**
 * P-04 seat step, dynamic per train. Classes, coaches, seats, and live
 * availability all come from the backend; the page never invents inventory.
 */
export default async function SeatsPage({
  params,
  searchParams,
}: SeatsPageProps) {
  const { id } = await params
  const query = await searchParams

  const [result, compositionResult, purchaser] = await Promise.all([
    loadTrainById(id),
    loadComposition(id),
    loadPurchaser(),
  ])

  if (!result.train) {
    if (result.error.status === 404) notFound()
    return <SeatsUnavailable error={result.error} />
  }

  if (!compositionResult.composition) {
    return <SeatsUnavailable error={compositionResult.error} />
  }

  const train = result.train
  const passengers = readPassengers(query)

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
          Pick a class and coach, then choose your seats. The server checks live
          availability and holds them while you enter passenger details.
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
        composition={compositionResult.composition}
        initialClassCode={firstValue(query.class)}
        initialCoachCode={firstValue(query.coach)}
        initialSeatIds={readSeatIds(query)}
        signedIn={purchaser !== null}
      />
    </div>
  )
}
