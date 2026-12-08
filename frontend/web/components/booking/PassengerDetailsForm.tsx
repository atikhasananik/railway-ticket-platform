"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, TriangleAlert } from "lucide-react"

import { HoldCountdown } from "@/components/seats/HoldCountdown"
import { JourneySummary } from "@/components/booking/JourneySummary"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { PurchaserIdentity } from "@/lib/auth-server"
import {
  GENDER_OPTIONS,
  createPassenger,
  duplicatePassengerIndexes,
  hasDraftErrors,
  validatePassengers,
  type ContactDraft,
  type DraftErrors,
  type Gender,
  type PassengerDraft,
} from "@/lib/booking/draft"
import { SeatApiError, saveHoldPassengers } from "@/lib/seats/api"
import { formatMoneyMinor } from "@/lib/seats/format"
import type { SeatHold } from "@/lib/seats/types"
import type { Train } from "@/lib/trains/types"
import { cn } from "@/lib/utils"

type PassengerDetailsFormProps = {
  train: Train
  hold: SeatHold
  /** Signed-in purchaser, used only when the hold has no saved details. */
  purchaser: PurchaserIdentity | null
}

const genderItems = GENDER_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}))

function isGender(value: string | null): value is Gender {
  return value === "M" || value === "F" || value === "O"
}

function initialPassengers(
  hold: SeatHold,
  purchaser: PurchaserIdentity | null
): PassengerDraft[] {
  if (hold.passengers.length === hold.seats.length) {
    return hold.passengers.map((passenger) => ({
      fullName: passenger.fullName,
      dateOfBirth: passenger.dateOfBirth,
      gender: passenger.gender as Gender,
      isPurchaser: passenger.isPurchaser,
    }))
  }

  const passengers = Array.from(
    { length: Math.max(1, hold.seats.length) },
    createPassenger
  )

  if (purchaser?.name) {
    passengers[0] = { ...passengers[0], fullName: purchaser.name }
  }

  return passengers
}

/**
 * P-05 passenger details attached to a server-held booking. The hold owns the
 * seats; this form only records who travels in them.
 */
export function PassengerDetailsForm({
  train,
  hold,
  purchaser,
}: PassengerDetailsFormProps) {
  const router = useRouter()
  const passengerCount = hold.seats.length
  const [passengerValues, setPassengerValues] = useState<PassengerDraft[]>(() =>
    initialPassengers(hold, purchaser)
  )
  const [contact, setContact] = useState<ContactDraft>(() =>
    hold.contact
      ? { name: hold.contact.name, email: hold.contact.email }
      : { name: purchaser?.name ?? "", email: purchaser?.email ?? "" }
  )
  const [errors, setErrors] = useState<DraftErrors | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [expired, setExpired] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  const duplicates = duplicatePassengerIndexes(passengerValues)
  const fare = formatMoneyMinor(hold.fareMinor)
  const total = formatMoneyMinor(hold.totalMinor)
  const coachQuery = hold.coachCode
    ? `&coach=${encodeURIComponent(hold.coachCode)}`
    : ""
  const seatsHref = `/trains/${train._id}/seats?date=${encodeURIComponent(
    hold.travelDate
  )}&class=${encodeURIComponent(hold.classCode)}${coachQuery}&passengers=${passengerCount}`

  function updatePassenger(index: number, changes: Partial<PassengerDraft>) {
    setPassengerValues((current) =>
      current.map((passenger, position) =>
        position === index ? { ...passenger, ...changes } : passenger
      )
    )
    setErrors((current) =>
      current
        ? {
            ...current,
            passengers: current.passengers.map((passengerErrors, position) =>
              position === index ? {} : passengerErrors
            ),
          }
        : current
    )
    setServerError(null)
  }

  function updateContact(changes: Partial<ContactDraft>) {
    setContact((current) => ({ ...current, ...changes }))
    setErrors((current) => (current ? { ...current, contact: {} } : current))
    setServerError(null)
  }

  function setPurchaser(index: number, checked: boolean) {
    setPassengerValues((current) =>
      current.map((passenger, position) => ({
        ...passenger,
        isPurchaser: position === index ? checked : false,
      }))
    )
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (pendingRef.current || expired) return

    const nextPassengers = passengerValues.map((passenger) => ({
      ...passenger,
      fullName: passenger.fullName.trim(),
    }))
    const nextContact = {
      name: contact.name.trim(),
      email: contact.email.trim(),
    }

    const nextErrors = validatePassengers(nextPassengers, nextContact)
    setErrors(nextErrors)

    if (hasDraftErrors(nextErrors)) {
      window.requestAnimationFrame(() => {
        document.getElementById("passenger-error-summary")?.focus()
      })
      return
    }

    pendingRef.current = true
    setPending(true)
    setServerError(null)

    try {
      const updated = await saveHoldPassengers(hold.reference, {
        passengers: nextPassengers.map((passenger) => ({
          fullName: passenger.fullName,
          dateOfBirth: passenger.dateOfBirth,
          gender: passenger.gender as Gender,
          isPurchaser: passenger.isPurchaser,
        })),
        contact: nextContact,
      })

      router.push(
        `/trains/${train._id}/review?hold=${encodeURIComponent(
          updated.reference
        )}`
      )
    } catch (error) {
      if (error instanceof SeatApiError) {
        if (error.status === 401) {
          router.push(
            `/login?next=${encodeURIComponent(
              `/trains/${train._id}/passengers?hold=${hold.reference}`
            )}`
          )
          return
        }

        if (error.status === 410 || error.code === "hold_expired") {
          setExpired(true)
          return
        }

        setServerError(error.message)
        return
      }

      setServerError(
        "The passenger details could not be saved. Check your connection and try again."
      )
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-busy={pending}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
    >
      <div className="flex flex-col gap-6">
        <JourneySummary
          train={train}
          travelDate={hold.travelDate}
          classLabel={hold.classLabel}
          coachCode={hold.coachCode}
          changeHref={seatsHref}
        />

        {expired || hold.remainingSeconds <= 0 ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-danger-surface px-4 py-3 text-on-danger-surface sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex gap-3">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-label text-label-lg font-semibold">
                  Your seat hold expired
                </p>
                <p className="font-label text-label-md">
                  The seats were released and are available to other passengers.
                  Choose them again to continue.
                </p>
              </div>
            </div>
            <Button
              className="h-9 shrink-0 rounded-md px-3"
              render={<Link href={seatsHref} />}
            >
              Choose seats
            </Button>
          </div>
        ) : null}

        {serverError ? (
          <div
            role="alert"
            className="flex gap-3 rounded-lg border border-destructive/30 bg-danger-surface px-4 py-3 text-on-danger-surface"
          >
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <p className="font-label text-label-md">{serverError}</p>
          </div>
        ) : null}

        {errors && hasDraftErrors(errors) ? (
          <div
            id="passenger-error-summary"
            role="alert"
            tabIndex={-1}
            className="rounded-lg border border-destructive/30 bg-danger-surface px-4 py-3 text-on-danger-surface"
          >
            <div className="flex gap-3">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-label text-label-lg font-semibold">
                  Check the passenger details
                </p>
                <p className="font-label text-label-md">
                  Some required fields are missing or invalid. Fix the
                  highlighted fields and try again.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {duplicates.length > 0 ? (
          <div className="flex gap-3 rounded-lg border border-amber/40 bg-warning-surface px-4 py-3 text-on-warning-surface">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <p className="font-label text-label-md">
              {duplicates.length === 2 ? "Two passengers" : "Some passengers"}{" "}
              share the same name and date of birth. Check the details before
              continuing.
            </p>
          </div>
        ) : null}

        {passengerValues.map((passenger, index) => {
          const passengerErrors = errors?.passengers[index] ?? {}
          const duplicate = duplicates.includes(index)
          const nameId = `passenger-${index}-name`
          const dobId = `passenger-${index}-dob`
          const genderId = `passenger-${index}-gender`
          const seat = hold.seats[index]

          return (
            <fieldset
              key={index}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
            >
              <legend className="sr-only">Passenger {index + 1}</legend>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-title text-title-md text-foreground">
                    Passenger {index + 1}
                  </h2>
                  {seat ? (
                    <Badge
                      variant="outline"
                      className="h-6 rounded-md border-border px-2 font-mono text-label-sm text-foreground"
                    >
                      Seat {seat.displayLabel}
                    </Badge>
                  ) : null}
                  {passenger.isPurchaser ? (
                    <Badge className="h-6 rounded-full border-transparent bg-success-surface px-2.5 font-label text-label-sm text-on-success-surface">
                      Purchaser
                    </Badge>
                  ) : null}
                  {duplicate ? (
                    <Badge className="h-6 rounded-full border-transparent bg-warning-surface px-2.5 font-label text-label-sm text-on-warning-surface">
                      Check details
                    </Badge>
                  ) : null}
                </div>
                <span className="font-label text-label-sm text-muted-foreground">
                  {hold.classLabel} · Coach {hold.coachCode}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label
                    htmlFor={nameId}
                    className="font-label text-label-lg text-foreground"
                  >
                    Full name
                  </label>
                  <Input
                    id={nameId}
                    name={nameId}
                    type="text"
                    autoComplete="name"
                    value={passenger.fullName}
                    onChange={(event) =>
                      updatePassenger(index, { fullName: event.target.value })
                    }
                    aria-invalid={Boolean(passengerErrors.fullName)}
                    aria-describedby={
                      passengerErrors.fullName ? `${nameId}-error` : undefined
                    }
                    placeholder="As printed on the ID used at boarding"
                    className="h-11 rounded-md"
                  />
                  {passengerErrors.fullName ? (
                    <p
                      id={`${nameId}-error`}
                      className="font-label text-label-sm text-on-danger-surface"
                    >
                      {passengerErrors.fullName}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={dobId}
                    className="font-label text-label-lg text-foreground"
                  >
                    Date of birth
                  </label>
                  <Input
                    id={dobId}
                    name={dobId}
                    type="date"
                    autoComplete="bday"
                    value={passenger.dateOfBirth}
                    onChange={(event) =>
                      updatePassenger(index, {
                        dateOfBirth: event.target.value,
                      })
                    }
                    aria-invalid={Boolean(passengerErrors.dateOfBirth)}
                    aria-describedby={
                      passengerErrors.dateOfBirth ? `${dobId}-error` : undefined
                    }
                    className="h-11 rounded-md"
                  />
                  {passengerErrors.dateOfBirth ? (
                    <p
                      id={`${dobId}-error`}
                      className="font-label text-label-sm text-on-danger-surface"
                    >
                      {passengerErrors.dateOfBirth}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={genderId}
                    className="font-label text-label-lg text-foreground"
                  >
                    Gender
                  </label>
                  <Select
                    items={genderItems}
                    value={passenger.gender || null}
                    onValueChange={(value) => {
                      if (isGender(value)) {
                        updatePassenger(index, { gender: value })
                      }
                    }}
                  >
                    <SelectTrigger
                      id={genderId}
                      aria-invalid={Boolean(passengerErrors.gender)}
                      aria-describedby={
                        passengerErrors.gender ? `${genderId}-error` : undefined
                      }
                      className="h-11 w-full rounded-md data-[size=default]:h-11"
                    >
                      <SelectValue placeholder="Choose gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {passengerErrors.gender ? (
                    <p
                      id={`${genderId}-error`}
                      className="font-label text-label-sm text-on-danger-surface"
                    >
                      {passengerErrors.gender}
                    </p>
                  ) : null}
                </div>
              </div>

              <label
                className={cn(
                  "flex w-fit cursor-pointer items-center gap-2.5 font-label text-label-md text-foreground",
                  "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
                )}
              >
                <input
                  type="checkbox"
                  checked={passenger.isPurchaser}
                  onChange={(event) =>
                    setPurchaser(index, event.target.checked)
                  }
                  className="size-4 rounded border-input accent-primary"
                />
                This passenger is the purchaser
              </label>
            </fieldset>
          )
        })}

        <section
          aria-labelledby="contact-heading"
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="contact-heading"
              className="font-title text-title-md text-foreground"
            >
              Contact details
            </h2>
            <p className="font-label text-label-md text-muted-foreground">
              We send the ticket and any booking updates here.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-name"
                className="font-label text-label-lg text-foreground"
              >
                Contact name
              </label>
              <Input
                id="contact-name"
                name="contact-name"
                type="text"
                autoComplete="name"
                value={contact.name}
                onChange={(event) =>
                  updateContact({ name: event.target.value })
                }
                aria-invalid={Boolean(errors?.contact.name)}
                aria-describedby={
                  errors?.contact.name ? "contact-name-error" : undefined
                }
                className="h-11 rounded-md"
              />
              {errors?.contact.name ? (
                <p
                  id="contact-name-error"
                  className="font-label text-label-sm text-on-danger-surface"
                >
                  {errors.contact.name}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-email"
                className="font-label text-label-lg text-foreground"
              >
                Email
              </label>
              <Input
                id="contact-email"
                name="contact-email"
                type="email"
                autoComplete="email"
                value={contact.email}
                onChange={(event) =>
                  updateContact({ email: event.target.value })
                }
                aria-invalid={Boolean(errors?.contact.email)}
                aria-describedby={
                  errors?.contact.email ? "contact-email-error" : undefined
                }
                className="h-11 rounded-md"
              />
              {errors?.contact.email ? (
                <p
                  id="contact-email-error"
                  className="font-label text-label-sm text-on-danger-surface"
                >
                  {errors.contact.email}
                </p>
              ) : null}
            </div>
          </div>

          <p className="border-t border-border pt-3 font-label text-label-sm text-muted-foreground">
            We use these details only for this booking and your ticket.
          </p>
        </section>
      </div>

      <aside aria-label="Order summary" className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-md text-foreground">
                Order summary
              </h2>
              <p className="font-label text-label-sm text-muted-foreground">
                Step 3 of 4
              </p>
            </div>
            <HoldCountdown
              expiresAt={hold.expiresAt}
              onExpired={() => setExpired(true)}
            />
          </div>

          <dl className="flex flex-col gap-3 border-t border-border px-5 py-4 font-label text-label-md">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Class</dt>
              <dd className="text-right text-foreground">{hold.classLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Coach</dt>
              <dd className="text-right text-foreground">{hold.coachCode}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Seats</dt>
              <dd className="text-right font-mono text-foreground">
                {hold.seats.map((seat) => seat.displayLabel).join(", ")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Passengers</dt>
              <dd className="text-right text-foreground tabular-nums">
                {passengerCount}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Fare per seat</dt>
              <dd className="text-right text-foreground tabular-nums">
                {fare ?? "—"}
              </dd>
            </div>
          </dl>

          <div className="relative border-t border-dashed border-border px-5 py-4">
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -left-2.5 size-5 rounded-full border border-border bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -right-2.5 size-5 rounded-full border border-border bg-background"
            />

            <div className="flex items-baseline justify-between gap-3">
              <span className="font-title text-title-md text-foreground">
                Total
              </span>
              <span className="text-right font-label text-title-md text-foreground tabular-nums">
                {total ?? "—"}
              </span>
            </div>
            <p className="mt-1 text-right font-label text-label-sm text-muted-foreground">
              Calculated by the server
            </p>

            <Button
              type="submit"
              disabled={pending || expired}
              className="mt-4 h-12 w-full gap-2 rounded-md"
            >
              {pending ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : null}
              {pending ? "Saving details…" : "Continue to review"}
            </Button>
            <p className="mt-3 text-center font-label text-label-sm text-muted-foreground">
              Your seats stay held until the timer ends or you cancel.
            </p>

            <Link
              href={seatsHref}
              className="mt-3 inline-flex w-full items-center justify-center font-label text-label-lg text-primary hover:underline"
            >
              Choose different seats
            </Link>
          </div>
        </div>
      </aside>
    </form>
  )
}
