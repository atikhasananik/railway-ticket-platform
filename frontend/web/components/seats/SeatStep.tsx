"use client"

import { useState } from "react"

import type { TrainComposition } from "@/lib/seats/types"
import type { Train } from "@/lib/trains/types"

import { JourneyBanner } from "./JourneyBanner"
import { SeatSelection } from "./SeatSelection"

type SeatStepProps = {
  train: Train
  /** Date resolved by the page from the URL or the train's timetable. */
  travelDate: string
  minTravelDate: string
  passengers: number
  composition: TrainComposition
  initialClassCode?: string
  initialCoachCode?: string
  initialSeatIds?: string[]
  signedIn: boolean
}

/**
 * Keeps the journey header and the seat map on the same travel date. The seat
 * step owns the date state because changing it reloads availability client
 * side; the header is a plain view of that state.
 */
export function SeatStep({
  train,
  travelDate: initialTravelDate,
  minTravelDate,
  passengers,
  composition,
  initialClassCode,
  initialCoachCode,
  initialSeatIds,
  signedIn,
}: SeatStepProps) {
  const [travelDate, setTravelDate] = useState(initialTravelDate)

  return (
    <>
      <JourneyBanner train={train} travelDate={travelDate} />

      <SeatSelection
        trainId={train._id}
        trainNumber={train.number}
        trainName={train.name}
        origin={train.origin ?? ""}
        destination={train.destination ?? ""}
        status={train.status}
        passengers={passengers}
        travelDate={travelDate}
        onTravelDateChange={setTravelDate}
        minTravelDate={minTravelDate}
        composition={composition}
        initialClassCode={initialClassCode}
        initialCoachCode={initialCoachCode}
        initialSeatIds={initialSeatIds}
        signedIn={signedIn}
      />
    </>
  )
}
