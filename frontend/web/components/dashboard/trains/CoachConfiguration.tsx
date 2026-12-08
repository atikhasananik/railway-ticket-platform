"use client"

import { Plus, RotateCcw, Trash2 } from "lucide-react"
import { useRef } from "react"

import { Field, inputClass } from "@/components/auth/form-field"
import { ClassFareFields } from "@/components/dashboard/trains/ClassFareFields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  MAX_COACHES,
  MAX_SEATS_PER_COACH,
  coachClassOptions,
  emptyCoachRow,
  formatSeatNumbers,
  generateSeatNumbers,
  rowSeatNumbers,
  usedClassCodes,
  type ClassFareErrors,
  type ClassFaresState,
  type CoachFormRow,
  type CoachValidation,
} from "@/lib/trains/coach-form"
import { cn } from "@/lib/utils"
import type { CoachClassCode } from "@/lib/trains/types"

type CoachConfigurationProps = {
  rows: CoachFormRow[]
  validation: CoachValidation
  /** Per-class fare text, keyed by class code. */
  classFares: ClassFaresState
  classFareErrors: ClassFareErrors
  /** Coach and fare errors appear only after a submit attempt. */
  showErrors: boolean
  onChange: (rows: CoachFormRow[]) => void
  onClassFareChange: (classCode: CoachClassCode, value: string) => void
}

/**
 * Dynamic coach and seat configuration for the Add Train form. Seat numbers
 * follow the seat count automatically until the admin edits them; the server
 * regenerates and validates the same inventory on submit.
 */
export function CoachConfiguration({
  rows,
  validation,
  classFares,
  classFareErrors,
  showErrors,
  onChange,
  onClassFareChange,
}: CoachConfigurationProps) {
  const nextId = useRef(2)
  const classCodes = usedClassCodes(rows)

  function updateRow(id: string, patch: Partial<CoachFormRow>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function addCoach() {
    if (rows.length >= MAX_COACHES) return

    onChange([...rows, emptyCoachRow(`coach-${nextId.current}`)])
    nextId.current += 1
  }

  function removeCoach(id: string) {
    if (rows.length <= 1) return
    onChange(rows.filter((row) => row.id !== id))
  }

  function changeSeatCount(row: CoachFormRow, value: string) {
    const count = Number(value)

    updateRow(row.id, {
      seatCount: value,
      ...(row.customSeating
        ? {}
        : {
            seatNumbers: formatSeatNumbers(generateSeatNumbers(count)),
          }),
    })
  }

  function changeSeatNumbers(row: CoachFormRow, value: string) {
    updateRow(row.id, { seatNumbers: value, customSeating: true })
  }

  function applyAutomaticNumbers(row: CoachFormRow) {
    const count = Number(row.seatCount)
    updateRow(row.id, {
      customSeating: false,
      seatNumbers: formatSeatNumbers(generateSeatNumbers(count)),
    })
  }

  return (
    <section
      aria-labelledby="coach-configuration-heading"
      className="flex flex-col gap-4 border-t border-border pt-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="coach-configuration-heading"
            className="font-title text-title-md text-foreground"
          >
            Coach &amp; Seat Configuration
          </h2>
          <p className="text-body-sm mt-1 max-w-2xl font-body text-muted-foreground">
            Add each coach, choose its class, and define the seat inventory.
            Seat numbers follow the seat count automatically until you edit
            them.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addCoach}
          disabled={rows.length >= MAX_COACHES}
        >
          <Plus aria-hidden="true" />
          Add coach
        </Button>
      </div>

      {showErrors && validation.formError ? (
        <p
          role="alert"
          className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface"
        >
          {validation.formError}
        </p>
      ) : null}

      <ClassFareFields
        classCodes={classCodes}
        fares={classFares}
        errors={classFareErrors}
        showErrors={showErrors}
        onChange={(classCode, value) => onClassFareChange(classCode, value)}
      />

      <ul className="flex flex-col gap-3">
        {rows.map((row, index) => {
          const errors = validation.errors[row.id] ?? {}
          const seating = rowSeatNumbers(row)
          const seatCount = Number(row.seatCount)
          const assignedHint =
            !Number.isInteger(seatCount) || seatCount < 1
              ? "Enter a seat count to generate seat numbers."
              : `${seating.numbers.length} of ${seatCount} seats assigned${
                  row.customSeating ? "" : " automatically"
                }.`

          return (
            <li
              key={row.id}
              className="rounded-xl border border-border bg-surface-subtle/50 p-4"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="font-label text-label-lg text-foreground">
                  Coach {index + 1}
                  {row.code.trim() ? (
                    <span className="ml-2 font-mono text-label-sm text-muted-foreground">
                      {row.code.trim().toUpperCase()}
                    </span>
                  ) : null}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCoach(row.id)}
                  disabled={rows.length <= 1}
                  title={
                    rows.length <= 1
                      ? "A train needs at least one coach"
                      : undefined
                  }
                  aria-label={`Remove coach ${index + 1}`}
                >
                  <Trash2 aria-hidden="true" />
                  Remove
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Field
                  id={`coach-${row.id}-code`}
                  label="Coach number"
                  error={showErrors ? errors.code : undefined}
                >
                  <Input
                    id={`coach-${row.id}-code`}
                    name={`coaches.${index}.code`}
                    value={row.code}
                    onChange={(event) =>
                      updateRow(row.id, {
                        code: event.target.value.toUpperCase(),
                      })
                    }
                    placeholder="A1"
                    autoComplete="off"
                    maxLength={3}
                    aria-invalid={showErrors && Boolean(errors.code)}
                    className={inputClass(showErrors && Boolean(errors.code))}
                    required
                  />
                </Field>

                <Field
                  id={`coach-${row.id}-class`}
                  label="Coach class"
                  error={showErrors ? errors.classCode : undefined}
                >
                  <select
                    id={`coach-${row.id}-class`}
                    name={`coaches.${index}.classCode`}
                    value={row.classCode}
                    onChange={(event) =>
                      updateRow(row.id, {
                        classCode: event.target
                          .value as CoachFormRow["classCode"],
                      })
                    }
                    aria-invalid={showErrors && Boolean(errors.classCode)}
                    className={cn(
                      inputClass(showErrors && Boolean(errors.classCode)),
                      "appearance-none"
                    )}
                    required
                  >
                    <option value="" disabled>
                      Select class
                    </option>
                    {coachClassOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id={`coach-${row.id}-seats`}
                  label="Seat count"
                  error={showErrors ? errors.seatCount : undefined}
                >
                  <Input
                    id={`coach-${row.id}-seats`}
                    name={`coaches.${index}.seatCount`}
                    type="number"
                    min={1}
                    max={MAX_SEATS_PER_COACH}
                    step={1}
                    value={row.seatCount}
                    onChange={(event) =>
                      changeSeatCount(row, event.target.value)
                    }
                    placeholder="20"
                    autoComplete="off"
                    aria-invalid={showErrors && Boolean(errors.seatCount)}
                    className={inputClass(
                      showErrors && Boolean(errors.seatCount)
                    )}
                    required
                  />
                </Field>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <Field
                      id={`coach-${row.id}-numbers`}
                      label="Seat numbers"
                      hint={assignedHint}
                      error={showErrors ? errors.seatNumbers : undefined}
                    >
                      <Input
                        id={`coach-${row.id}-numbers`}
                        name={`coaches.${index}.seatNumbers`}
                        value={row.seatNumbers}
                        onChange={(event) =>
                          changeSeatNumbers(row, event.target.value)
                        }
                        placeholder="1-20"
                        autoComplete="off"
                        aria-invalid={showErrors && Boolean(errors.seatNumbers)}
                        className={inputClass(
                          showErrors && Boolean(errors.seatNumbers)
                        )}
                      />
                    </Field>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-7"
                    onClick={() => applyAutomaticNumbers(row)}
                    disabled={!row.customSeating}
                    title="Replace the numbers with 1 to the seat count"
                  >
                    <RotateCcw aria-hidden="true" />
                    Auto
                  </Button>
                </div>
                <p className="font-label text-label-sm text-muted-foreground">
                  Accepts a range such as 1-20, or a list such as 1-10, 12,
                  15-20.
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="font-label text-label-md text-muted-foreground">
        Total capacity:{" "}
        <span className="font-mono text-foreground tabular-nums">
          {validation.totalSeats}
        </span>{" "}
        seat{validation.totalSeats === 1 ? "" : "s"} across {rows.length} coach
        {rows.length === 1 ? "" : "es"}. This becomes the train capacity.
      </p>
    </section>
  )
}
