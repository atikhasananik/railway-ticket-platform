"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftRight, Circle, MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { journeyQueryToSearchParams, type JourneyQuery } from "@/lib/search"

type JourneySearchFormProps = {
  /** Pre-fill values (e.g. the current search). */
  defaultValues?: Partial<JourneyQuery>
  /** Route the form navigates to on submit. */
  action?: string
}

const defaults: JourneyQuery = {
  from: "",
  to: "",
  passengers: "1",
}

const passengerOptions = ["1", "2", "3", "4"].map((value) => ({
  value,
  label: `${value} ${value === "1" ? "passenger" : "passengers"}`,
}))

/**
 * Reusable shadcn journey-search form. Controlled fields + swap, submits by
 * navigating to `${action}?...`. No backend call happens here.
 */
export function JourneySearchForm({
  defaultValues,
  action = "/search",
}: JourneySearchFormProps) {
  const router = useRouter()
  const [from, setFrom] = useState(defaultValues?.from ?? defaults.from)
  const [to, setTo] = useState(defaultValues?.to ?? defaults.to)
  const [passengers, setPassengers] = useState(
    defaultValues?.passengers ?? defaults.passengers
  )

  function swapStations() {
    setFrom(to)
    setTo(from)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const params = journeyQueryToSearchParams({
      from: from.trim(),
      to: to.trim(),
      passengers,
    })

    router.push(`${action}?${params}`)
  }

  return (
    <form
      onSubmit={submit}
      className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_44px_1fr_1fr_auto]"
    >
      <div className="flex flex-col gap-2">
        <label
          htmlFor="search-from"
          className="font-label text-label-lg text-foreground"
        >
          From
        </label>
        <div className="relative flex items-center">
          <Circle
            aria-hidden="true"
            className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
          />
          <Input
            id="search-from"
            name="from"
            type="text"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            placeholder="From station"
            className="h-11 rounded-md pl-10"
          />
        </div>
      </div>

      <div className="hidden justify-center lg:flex">
        <Button
          type="button"
          variant="outline"
          aria-label="Swap origin and destination"
          onClick={swapStations}
          className="size-11 rounded-full border-border bg-background p-0"
        >
          <ArrowLeftRight aria-hidden="true" className="size-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="search-to"
          className="font-label text-label-lg text-foreground"
        >
          To
        </label>
        <div className="relative flex items-center">
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
          />
          <Input
            id="search-to"
            name="to"
            type="text"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            placeholder="To station"
            className="h-11 rounded-md pl-10"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="search-passengers"
          className="font-label text-label-lg text-foreground"
        >
          Passengers
        </label>
        <Select
          items={passengerOptions}
          value={passengers}
          onValueChange={(value) => {
            if (value) setPassengers(value)
          }}
        >
          <SelectTrigger
            id="search-passengers"
            name="passengers"
            className="h-11 w-full rounded-md data-[size=default]:h-11"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {passengerOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        className="h-11 w-full gap-2 rounded-md px-5 lg:w-auto"
      >
        <Search aria-hidden="true" className="size-4" />
        Search trains
      </Button>
    </form>
  )
}
