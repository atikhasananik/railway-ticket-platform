import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { HoldUnavailable } from "@/components/booking/HoldUnavailable"
import { PassengerDetailsForm } from "@/components/booking/PassengerDetailsForm"
import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { ReleaseHoldButton } from "@/components/booking/ReleaseHoldButton"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import { loadPurchaser } from "@/lib/auth-server"
import { loadHold } from "@/lib/seats/server"
import type { SearchParams } from "@/lib/search"
import { loadTrainById } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Passenger details — Railway",
  description: "Enter one complete record per traveller for this booking.",
}

type PassengersPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<SearchParams>
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

/**
 * P-05 passenger details, step 3 of 4. The seats already belong to a
 * server-side hold; this page only records who travels in them.
 */
export default async function PassengersPage({
  params,
  searchParams,
}: PassengersPageProps) {
  const { id } = await params
  const query = await searchParams
  const reference = firstValue(query.hold).trim()
  const seatsHref = `/trains/${id}/seats`

  if (!reference) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col px-5 py-16 sm:px-8">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="font-headline text-headline-sm text-foreground">
            No seat hold yet
          </h1>
          <p className="font-body text-body-md text-muted-foreground">
            Choose your seats first. Your selection is held for ten minutes once
            you continue from the seat map.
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

  const [result, holdResult, purchaser] = await Promise.all([
    loadTrainById(id),
    loadHold(reference),
    loadPurchaser(),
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

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <ReleaseHoldButton reference={hold.reference} href={seatsHref} />

      <header className="flex flex-col gap-1">
        <p className="font-label text-label-sm text-muted-foreground tabular-nums">
          {train.name} {train.number}
        </p>
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Passenger details
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Enter names exactly as they appear on the ID used at boarding. Seats{" "}
          {hold.seats.map((seat) => seat.displayLabel).join(", ")} are held for
          you.
        </p>
      </header>

      <CheckoutStepper current={3} />

      <PassengerDetailsForm train={train} hold={hold} purchaser={purchaser} />
    </div>
  )
}
