import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { PassengerDetailsForm } from "@/components/booking/PassengerDetailsForm"
import { CheckoutStepper } from "@/components/seats/CheckoutStepper"
import { SeatsUnavailable } from "@/components/seats/SeatsUnavailable"
import { loadPurchaser } from "@/lib/auth-server"
import type { SearchParams } from "@/lib/search"
import {
  buildSeatClasses,
  seatClassLabel,
  type SeatClassOption,
} from "@/lib/trains/seat-classes"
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
 * Party size is chosen during search. The upper bound is a page guard, not a
 * policy limit; CP-03 will set the real booking limit.
 */
function readPassengerCount(params: SearchParams): number {
  const parsed = Number.parseInt(firstValue(params.passengers), 10)
  if (!Number.isInteger(parsed) || parsed < 1) return 1
  return Math.min(parsed, 9)
}

/** Match the class carried from the seat step, falling back to the first. */
function resolveClass(
  classes: SeatClassOption[],
  classCode: string,
  coachCode: string
): SeatClassOption {
  if (classCode) {
    const matches = classes.filter((option) => option.classCode === classCode)
    const exact = matches.find(
      (option) => (option.coachCode ?? "") === coachCode
    )
    if (exact) return exact
    if (matches[0]) return matches[0]
  }

  return classes[0]
}

/**
 * P-05 passenger details, step 3 of 4. The form validates in the browser and
 * keeps the draft in memory; no booking or inventory claim is created here.
 */
export default async function PassengersPage({
  params,
  searchParams,
}: PassengersPageProps) {
  const { id } = await params
  const query = await searchParams
  const [result, purchaser] = await Promise.all([
    loadTrainById(id),
    loadPurchaser(),
  ])

  if (!result.train) {
    if (result.error.status === 404) notFound()
    return <SeatsUnavailable error={result.error} />
  }

  const train = result.train
  const classes = buildSeatClasses(train)
  const option = resolveClass(
    classes,
    firstValue(query.class),
    firstValue(query.coach)
  )
  const passengerCount = readPassengerCount(query)
  const label = seatClassLabel(option.classCode)
  const seatsHref = `/trains/${train._id}/seats?class=${encodeURIComponent(
    option.classCode
  )}${option.coachCode ? `&coach=${encodeURIComponent(option.coachCode)}` : ""}&passengers=${passengerCount}`

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <Link
        href={seatsHref}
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
          Passenger details
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Enter names exactly as they appear on the ID used at boarding.
        </p>
      </header>

      <CheckoutStepper current={3} />

      <PassengerDetailsForm
        train={train}
        classOption={option}
        classLabel={label}
        passengerCount={passengerCount}
        purchaser={purchaser}
      />
    </div>
  )
}
