"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CalendarDays,
  CircleAlert,
  Info,
  Loader2,
  RefreshCw,
  Ticket,
  TriangleAlert,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatDate } from "@/lib/format"
import { duration, easing } from "@/lib/motion/tokens"
import { SeatApiError, createSeatHold, fetchComposition } from "@/lib/seats/api"
import { formatMoneyMinor } from "@/lib/seats/format"
import type {
  CompositionClass,
  CompositionCoach,
  CompositionSeat,
  SeatsError,
  TrainComposition,
} from "@/lib/seats/types"
import { isPastTravelDate, isTravelDate } from "@/lib/travel-date"
import type { TrainStatus } from "@/lib/trains/types"
import { cn } from "@/lib/utils"

import { SeatMap } from "./SeatMap"

/**
 * Matches the search page's party-size options. `CP-03` is still unset, so this
 * is a UI ceiling, not a policy value; the backend independently guards at 9.
 */
const MAX_PARTY_SIZE = 4

const passengerOptions = Array.from({ length: MAX_PARTY_SIZE }, (_, index) => {
  const value = String(index + 1)
  return {
    value,
    label: `${value} ${value === "1" ? "passenger" : "passengers"}`,
  }
})

type SeatSelectionProps = {
  trainId: string
  trainNumber: string
  trainName: string
  origin: string
  destination: string
  status: TrainStatus
  passengers: number
  /** Date resolved by the page; availability is scoped to it. */
  travelDate: string
  /** Called when a valid new date is accepted, so the journey header follows. */
  onTravelDateChange: (travelDate: string) => void
  /** Earliest date the date picker accepts (today). */
  minTravelDate: string
  composition: TrainComposition
  /** Class carried back from the passenger step, if any. */
  initialClassCode?: string
  initialCoachCode?: string
  /** Seats kept across a sign-in redirect. */
  initialSeatIds?: string[]
  signedIn: boolean
}

function toSeatsError(error: unknown, fallback: string): SeatsError {
  if (error instanceof SeatApiError) {
    return {
      status: error.status,
      title: fallback,
      detail: error.message,
      code: error.code,
      messages: error.messages,
    }
  }

  return {
    status: 0,
    title: fallback,
    detail: "The seat service did not respond. Try again in a moment.",
  }
}

function ClassCard({
  option,
  selected,
  onSelect,
}: {
  option: CompositionClass
  selected: boolean
  onSelect: () => void
}) {
  const fare = formatMoneyMinor(option.fareMinor)

  return (
    <label className="block cursor-pointer">
      <input
        type="radio"
        name="travel-class"
        value={option.classCode}
        checked={selected}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex flex-col gap-3 rounded-lg border bg-background p-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:p-5",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
          selected
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        )}
      >
        <span className="flex min-w-0 items-start gap-3.5">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border",
              selected ? "border-primary" : "border-muted-foreground/40"
            )}
          >
            {selected ? (
              <span className="size-2.5 rounded-full bg-primary" />
            ) : null}
          </span>

          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-title text-title-md text-foreground">
              {option.label}
            </span>
            <span className="font-label text-label-md text-muted-foreground">
              {option.available} of {option.seatCount} seats available
            </span>
          </span>
        </span>

        <span className="flex shrink-0 flex-col items-start pl-8 sm:items-end sm:pl-0">
          <span className="font-label text-label-lg text-foreground tabular-nums">
            {fare ?? "Fare at checkout"}
          </span>
          {fare ? (
            <span className="font-label text-label-sm text-muted-foreground">
              per seat
            </span>
          ) : null}
        </span>
      </span>
    </label>
  )
}

function CoachCard({
  coach,
  selected,
  onSelect,
}: {
  coach: CompositionCoach
  selected: boolean
  onSelect: () => void
}) {
  return (
    <label className="block cursor-pointer">
      <input
        type="radio"
        name="coach"
        value={coach.id}
        checked={selected}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex flex-col gap-2 rounded-lg border bg-background p-4 transition-colors",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
          selected
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        )}
      >
        <span className="flex items-center justify-between gap-3">
          <span className="font-title text-title-md text-foreground">
            Coach {coach.code}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-label text-label-sm tabular-nums",
              coach.counts.available > 0
                ? "bg-success-surface text-on-success-surface"
                : "bg-danger-surface text-on-danger-surface"
            )}
          >
            {coach.counts.available} available
          </span>
        </span>
        <span className="font-label text-label-sm text-muted-foreground">
          {coach.classLabel} · {coach.counts.held} held · {coach.counts.booked}{" "}
          booked
        </span>
      </span>
    </label>
  )
}

/**
 * P-04 seat step. Classes and coaches come from the train's coach
 * configuration; availability is derived by the backend. Selecting seats only
 * changes local state; the server claims them when the visitor continues.
 */
export function SeatSelection({
  trainId,
  trainNumber,
  trainName,
  origin,
  destination,
  status,
  passengers,
  travelDate,
  onTravelDateChange,
  minTravelDate,
  composition,
  initialClassCode,
  initialCoachCode,
  initialSeatIds,
  signedIn,
}: SeatSelectionProps) {
  const router = useRouter()
  const retired = status === "retired"

  const firstClass =
    composition.classes.find(
      (option) => option.classCode === (initialClassCode ?? "")
    ) ?? composition.classes[0]

  const firstCoach =
    composition.coaches.find(
      (coach) =>
        coach.classCode === (firstClass?.classCode ?? "") &&
        coach.code === (initialCoachCode ?? "")
    ) ??
    composition.coaches.find(
      (coach) => coach.classCode === (firstClass?.classCode ?? "")
    ) ??
    composition.coaches[0]

  const [live, setLive] = useState(composition)
  const [classCode, setClassCode] = useState(firstClass?.classCode ?? "")
  const [coachId, setCoachId] = useState(firstCoach?.id ?? "")
  const [partySize, setPartySize] = useState(() =>
    Math.min(Math.max(1, passengers), MAX_PARTY_SIZE)
  )
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const initial = new Set(initialSeatIds ?? [])
    return (
      firstCoach?.seats
        .filter((seat) => initial.has(seat.id) && seat.status === "available")
        .map((seat) => seat.id)
        .slice(0, partySize) ?? []
    )
  })
  const [pending, setPending] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<SeatsError | null>(null)
  const [conflict, setConflict] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const pendingRef = useRef(false)
  const dateRequestRef = useRef(0)
  const reduce = usePrefersReducedMotion()

  const selectedClass =
    live.classes.find((option) => option.classCode === classCode) ??
    live.classes[0] ??
    null
  const classCoaches = live.coaches.filter(
    (coach) => coach.classCode === selectedClass?.classCode
  )
  const selectedCoach =
    classCoaches.find((coach) => coach.id === coachId) ??
    classCoaches[0] ??
    null
  const selectedSeatSet = new Set(selectedIds)
  const selectedSeats =
    selectedCoach?.seats.filter((seat) => selectedSeatSet.has(seat.id)) ?? []
  const remaining = Math.max(0, partySize - selectedIds.length)
  // The fare belongs to the selected travel class, not to the whole train.
  // `live.fareMinor` is the train's cheapest class, so reading it here froze
  // the summary on the minimum price whenever the class changed.
  const classFareMinor = selectedClass?.fareMinor ?? null
  const fare = formatMoneyMinor(classFareMinor)
  const totalMinor =
    classFareMinor === null ? null : classFareMinor * selectedIds.length
  const total = formatMoneyMinor(totalMinor)
  const loginNext = `/trains/${trainId}/seats?date=${encodeURIComponent(
    travelDate
  )}&class=${encodeURIComponent(classCode)}${
    selectedCoach ? `&coach=${encodeURIComponent(selectedCoach.code)}` : ""
  }&passengers=${partySize}&seats=${encodeURIComponent(selectedIds.join(","))}`

  function chooseClass(nextClass: string) {
    setClassCode(nextClass)
    setSelectedIds([])
    setError(null)
    setConflict(null)
    setNotice(null)

    const nextCoach = live.coaches.find(
      (coach) => coach.classCode === nextClass
    )
    setCoachId(nextCoach?.id ?? "")
  }

  function chooseCoach(nextCoachId: string) {
    setCoachId(nextCoachId)
    setSelectedIds([])
    setError(null)
    setConflict(null)
    setNotice(null)
  }

  /**
   * Party size can be changed on this step, not only in the search. Increasing
   * it keeps the current seats; decreasing it trims the extra ones so the
   * selection always matches the number of passengers.
   */
  function changePartySize(value: string | null) {
    const parsed = Number.parseInt(value ?? "", 10)
    if (!Number.isInteger(parsed)) return

    const next = Math.min(Math.max(1, parsed), MAX_PARTY_SIZE)
    if (next === partySize) return

    const removed = Math.max(0, selectedIds.length - next)
    setPartySize(next)
    setSelectedIds(selectedIds.slice(0, next))
    setConflict(null)
    setError(null)
    setNotice(
      removed > 0
        ? `Removed ${removed} selected seat${
            removed === 1 ? "" : "s"
          } because this booking is now for ${next} passenger${
            next === 1 ? "" : "s"
          }.`
        : null
    )

    // Keep the address bar and any reload or sign-in redirect consistent.
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      url.searchParams.set("passengers", String(next))
      window.history.replaceState(null, "", url)
    }
  }

  function toggleSeat(seat: CompositionSeat) {
    if (retired) return

    setConflict(null)
    setNotice(null)

    if (selectedSeatSet.has(seat.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== seat.id))
      return
    }

    if (seat.status !== "available") return

    if (selectedIds.length >= partySize) {
      setNotice(
        `This booking is for ${partySize} passenger${
          partySize === 1 ? "" : "s"
        }. Increase the passenger count above, or deselect a seat before choosing another.`
      )
      return
    }

    setSelectedIds([...selectedIds, seat.id])
  }

  /**
   * Changing the date reloads availability for that dated run and clears the
   * selection, because seats belong to a single travel date. The URL keeps the
   * date so a reload or sign-in redirect returns to the same run.
   */
  async function changeTravelDate(next: string) {
    if (next === travelDate) return

    if (!isTravelDate(next) || isPastTravelDate(next)) {
      setError({
        status: 400,
        title: "Choose a valid travel date",
        detail:
          "The travel date must be a real date and cannot be in the past.",
      })
      return
    }

    onTravelDateChange(next)
    setSelectedIds([])
    setError(null)
    setConflict(null)
    setNotice(null)

    const previous = travelDate

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      url.searchParams.set("date", next)
      window.history.replaceState(null, "", url)
    }

    const request = ++dateRequestRef.current
    setRefreshing(true)

    try {
      const nextComposition = await fetchComposition(trainId, next)
      if (request !== dateRequestRef.current) return

      setLive(nextComposition)
      setNotice(`Showing seat availability for ${formatDate(next)}.`)
    } catch (dateError) {
      if (request !== dateRequestRef.current) return

      // The map still belongs to the previous date, so keep the header and URL
      // in step with it instead of showing the failed date over stale seats.
      onTravelDateChange(previous)
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href)
        url.searchParams.set("date", previous)
        window.history.replaceState(null, "", url)
      }

      setError(toSeatsError(dateError, "Could not load that travel date."))
    } finally {
      if (request === dateRequestRef.current) setRefreshing(false)
    }
  }

  async function refreshSeats(quiet = false) {
    setRefreshing(true)

    try {
      const next = await fetchComposition(trainId, travelDate)
      setLive(next)

      const currentCoach = next.coaches.find(
        (coach) => coach.id === selectedCoach?.id
      )
      const stillAvailable = new Set(
        currentCoach?.seats
          .filter((seat) => seat.status === "available")
          .map((seat) => seat.id) ?? []
      )

      setSelectedIds((current) =>
        current.filter((seatId) => stillAvailable.has(seatId))
      )

      if (!quiet) setNotice("Seat availability refreshed.")
    } catch (refreshError) {
      setError(toSeatsError(refreshError, "Could not refresh the seat map."))
    } finally {
      setRefreshing(false)
    }
  }

  async function holdSeats() {
    if (retired || !selectedCoach || remaining > 0) return

    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(loginNext)}`)
      return
    }

    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError(null)
    setConflict(null)
    setNotice(null)

    try {
      const hold = await createSeatHold({
        trainId,
        travelDate,
        coachId: selectedCoach.id,
        seatIds: selectedIds,
      })

      router.push(
        `/trains/${trainId}/passengers?hold=${encodeURIComponent(hold.reference)}`
      )
    } catch (holdError) {
      if (holdError instanceof SeatApiError) {
        if (holdError.status === 401) {
          router.push(`/login?next=${encodeURIComponent(loginNext)}`)
          return
        }

        if (holdError.status === 409) {
          setConflict(holdError.message)
          await refreshSeats(true)
          return
        }

        setError(toSeatsError(holdError, "Could not hold those seats."))
        return
      }

      setError(toSeatsError(holdError, "Could not hold those seats."))
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  if (live.classes.length === 0 || live.coaches.length === 0) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-warning-surface text-on-warning-surface">
          <Ticket aria-hidden="true" className="size-5" />
        </span>
        <h2 className="font-headline text-headline-sm text-foreground">
          Seats are not configured for this train
        </h2>
        <p className="max-w-xl font-body text-body-md text-muted-foreground">
          No coaches have been added to this train yet, so there is nothing to
          hold. An administrator can add coaches and seats from the catalogue.
        </p>
        <div className="mt-1">
          <Button
            className="h-11 rounded-md px-5"
            render={<Link href="/search" />}
          >
            Back to search
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="flex flex-col gap-6">
        {retired ? (
          <div className="flex gap-3 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 text-on-warning-surface">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <p className="font-label text-label-md">
              This train is retired, so seats cannot be held. The coach map is
              shown for reference only.
            </p>
          </div>
        ) : null}

        <section
          aria-labelledby="seat-date-heading"
          aria-busy={refreshing}
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="seat-date-heading"
              className="font-title text-title-md text-foreground"
            >
              1. Choose your travel date
            </h2>
            <p className="font-body text-label-md text-muted-foreground">
              Seats are tracked per date. Changing the date shows that
              day&apos;s availability and clears seats selected for another
              date.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:max-w-xs">
            <label
              htmlFor="seat-travel-date"
              className="font-label text-label-lg text-foreground"
            >
              Travel date
            </label>
            <Input
              id="seat-travel-date"
              type="date"
              min={minTravelDate}
              value={travelDate}
              onChange={(event) => void changeTravelDate(event.target.value)}
              disabled={refreshing}
              className="h-11 rounded-md"
            />
            <p className="flex items-center gap-2 font-label text-label-sm text-muted-foreground">
              {refreshing ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-3.5 animate-spin"
                  />
                  Updating availability…
                </>
              ) : (
                <>
                  <CalendarDays aria-hidden="true" className="size-3.5" />
                  Showing {formatDate(travelDate)}. Past dates cannot be booked.
                </>
              )}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="seat-class-heading"
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="seat-class-heading"
              className="font-title text-title-md text-foreground"
            >
              2. Choose your class
            </h2>
            <p className="font-body text-label-md text-muted-foreground">
              Classes and availability come from this train&apos;s coach
              configuration for {formatDate(travelDate)}.
            </p>
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Travel class</legend>
            {live.classes.map((option) => (
              <ClassCard
                key={option.classCode}
                option={option}
                selected={option.classCode === selectedClass?.classCode}
                onSelect={() => chooseClass(option.classCode)}
              />
            ))}
          </fieldset>
        </section>

        <section
          aria-labelledby="seat-coach-heading"
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="seat-coach-heading"
              className="font-title text-title-md text-foreground"
            >
              3. Choose a coach
            </h2>
            <p className="font-body text-label-md text-muted-foreground">
              {selectedClass?.label ?? "This class"} has {classCoaches.length}{" "}
              coach
              {classCoaches.length === 1 ? "" : "es"} on this train.
            </p>
          </div>

          {classCoaches.length === 0 ? (
            <p className="rounded-lg border border-border bg-surface-subtle px-4 py-3 font-label text-label-md text-muted-foreground">
              No coach is configured for this class.
            </p>
          ) : (
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Coach</legend>
              {classCoaches.map((coach) => (
                <CoachCard
                  key={coach.id}
                  coach={coach}
                  selected={coach.id === selectedCoach?.id}
                  onSelect={() => chooseCoach(coach.id)}
                />
              ))}
            </fieldset>
          )}
        </section>

        <section
          aria-labelledby="seat-map-heading"
          className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2
                id="seat-map-heading"
                className="font-title text-title-md text-foreground"
              >
                4. Choose your seats
              </h2>
              <p className="font-body text-label-md text-muted-foreground">
                Select {partySize} seat{partySize === 1 ? "" : "s"} for this
                booking.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => refreshSeats()}
              disabled={refreshing}
              className="h-9 gap-2 rounded-md px-3"
            >
              <RefreshCw
                aria-hidden="true"
                className={cn("size-3.5", refreshing && "animate-spin")}
              />
              Refresh
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle px-4 py-3">
            <label htmlFor="seat-party-size" className="flex flex-col gap-0.5">
              <span className="font-label text-label-lg text-foreground">
                Passengers
              </span>
              <span className="font-label text-label-sm text-muted-foreground">
                Choose how many seats you need
              </span>
            </label>
            <Select
              items={passengerOptions}
              value={String(partySize)}
              onValueChange={changePartySize}
            >
              <SelectTrigger
                id="seat-party-size"
                className="h-10 w-40 rounded-md data-[size=default]:h-10"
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

          {selectedCoach ? (
            <>
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  {
                    label: "Available",
                    value: selectedCoach.counts.available,
                    tone: "text-on-success-surface bg-success-surface",
                  },
                  {
                    label: "Selected",
                    value: selectedSeats.length,
                    tone: "text-on-info-surface bg-info-surface",
                  },
                  {
                    label: "Held",
                    value: selectedCoach.counts.held,
                    tone: "text-on-warning-surface bg-warning-surface",
                  },
                  {
                    label: "Booked",
                    value: selectedCoach.counts.booked,
                    tone: "text-on-danger-surface bg-danger-surface",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={cn("rounded-lg px-3 py-2", stat.tone)}
                  >
                    <dt className="font-label text-label-sm">{stat.label}</dt>
                    <dd className="font-mono text-title-md tabular-nums">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <SeatMap
                coach={selectedCoach}
                selectedIds={selectedSeatSet}
                onToggle={toggleSeat}
                disabled={retired}
              />
            </>
          ) : (
            <p className="rounded-lg border border-border bg-surface-subtle px-4 py-3 font-label text-label-md text-muted-foreground">
              Choose a class and coach to see its seat layout.
            </p>
          )}

          {conflict ? (
            <motion.div
              role="alert"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.15 : duration.base + 0.05,
                ease: reduce ? "easeOut" : easing.standard,
              }}
              className="flex gap-3 rounded-lg border border-destructive/30 bg-danger-surface px-4 py-3 text-on-danger-surface"
            >
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-lg font-semibold">
                  Seats changed while you were choosing
                </p>
                <p className="font-label text-label-md">{conflict}</p>
                <p className="font-label text-label-sm">
                  The map was refreshed and any unavailable seats were cleared.
                  Pick another seat to continue.
                </p>
              </div>
            </motion.div>
          ) : null}

          {notice ? (
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.15 : duration.base + 0.05,
                ease: reduce ? "easeOut" : easing.standard,
              }}
              className="flex gap-3 rounded-lg border border-border bg-info-surface px-4 py-3 text-on-info-surface"
            >
              <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p className="font-label text-label-md">{notice}</p>
            </motion.div>
          ) : null}

          {error ? (
            <motion.div
              role="alert"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.15 : duration.base + 0.05,
                ease: reduce ? "easeOut" : easing.standard,
              }}
              className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-danger-surface px-4 py-3 text-on-danger-surface sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex gap-3">
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <p className="font-label text-label-lg font-semibold">
                    {error.title}
                  </p>
                  <p className="font-label text-label-md">{error.detail}</p>
                  {error.messages && error.messages.length > 0 ? (
                    <ul className="list-inside list-disc font-label text-label-sm">
                      {error.messages.map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => refreshSeats()}
                disabled={refreshing}
                className="h-9 shrink-0 rounded-md px-3"
              >
                Try again
              </Button>
            </motion.div>
          ) : null}
        </section>
      </div>

      <aside aria-label="Your selection" className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="font-title text-title-md text-foreground">
                Your selection
              </h2>
              <p className="truncate font-label text-label-sm text-muted-foreground">
                {trainName} {trainNumber}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-warning-surface px-2.5 py-1 font-label text-label-sm text-on-warning-surface">
              No hold yet
            </span>
          </div>

          <dl className="flex flex-col gap-3 border-t border-border px-5 py-4 font-label text-label-md">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Travel date</dt>
              <dd className="text-right text-foreground">
                {formatDate(travelDate)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Class</dt>
              <dd className="text-right text-foreground">
                {selectedClass?.label ?? "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Coach</dt>
              <dd className="text-right text-foreground">
                {selectedCoach?.code ?? "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Route</dt>
              <dd className="text-right text-foreground">
                {origin || "—"} → {destination || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Passengers</dt>
              <dd className="text-right text-foreground tabular-nums">
                {partySize}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Fare per seat</dt>
              <dd className="text-right text-foreground tabular-nums">
                {fare ?? "Not priced"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-3 border-t border-border px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-label-md text-muted-foreground">
                Seats
              </span>
              <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                {selectedSeats.length} of {partySize} selected
              </span>
            </div>

            {selectedSeats.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                <AnimatePresence initial={false}>
                  {selectedSeats.map((seat) => (
                    <motion.li
                      key={seat.id}
                      layout={!reduce}
                      initial={
                        reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }
                      }
                      transition={{
                        duration: duration.instant + 0.03,
                        ease: easing.standard,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSeat(seat)}
                        disabled={retired}
                        aria-label={`Remove seat ${seat.displayLabel}`}
                        className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/5 px-2 py-1 font-mono text-xs text-primary hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {seat.displayLabel}
                        <span aria-hidden="true" className="text-[10px]">
                          ×
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <p className="rounded-md border border-dashed border-border px-3 py-2 font-label text-label-sm text-muted-foreground">
                Select seats on the map.
              </p>
            )}
          </div>

          <div className="relative border-t border-dashed border-border px-5 py-4">
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -left-2.5 size-5 rounded-full border border-border bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -right-2.5 size-5 rounded-full border border-border bg-background"
            />

            <div className="flex items-start justify-between gap-3">
              <span className="font-title text-title-md text-foreground">
                Total
              </span>
              <span className="text-right font-label text-label-sm text-muted-foreground">
                {total ? (
                  <span className="font-label text-title-md text-foreground tabular-nums">
                    {total}
                  </span>
                ) : (
                  "Calculated on hold"
                )}
              </span>
            </div>

            <Button
              type="button"
              onClick={holdSeats}
              disabled={
                pending || retired || remaining > 0 || classFareMinor === null
              }
              aria-describedby="seats-hold-reason"
              className="mt-4 h-12 w-full gap-2 rounded-md"
            >
              {pending ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : null}
              {pending
                ? "Holding seats…"
                : retired
                  ? "Not bookable"
                  : remaining > 0
                    ? `Select ${remaining} more seat${remaining === 1 ? "" : "s"}`
                    : signedIn
                      ? "Hold seats and continue"
                      : "Sign in and hold seats"}
            </Button>
            <p
              id="seats-hold-reason"
              className="mt-3 text-center font-label text-label-sm text-muted-foreground"
            >
              {retired
                ? "This service is retired. Seats cannot be held."
                : classFareMinor === null
                  ? "This class has no fare configured, so seats cannot be held."
                  : signedIn
                    ? "Holding locks these seats for 10 minutes while you enter passenger details."
                    : "You will sign in first; your selected seats are kept in the link."}
            </p>

            <p className="mt-2 text-center font-label text-label-sm text-muted-foreground">
              Availability is checked and held by the server.
            </p>

            <Link
              href="/search"
              className="mt-3 inline-flex w-full items-center justify-center font-label text-label-lg text-primary hover:underline"
            >
              Back to search results
            </Link>
          </div>
        </div>
      </aside>
    </div>
  )
}
