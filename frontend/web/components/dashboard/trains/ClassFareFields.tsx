"use client"

import { Field, inputClass } from "@/components/auth/form-field"
import { Input } from "@/components/ui/input"
import {
  coachClassLabel,
  type ClassFareErrors,
  type ClassFaresState,
} from "@/lib/trains/coach-form"
import type { CoachClassCode } from "@/lib/trains/types"

type ClassFareFieldsProps = {
  /** Classes the train actually offers; one fare is set per class. */
  classCodes: CoachClassCode[]
  fares: ClassFaresState
  errors: ClassFareErrors
  /** Fare errors appear only after a submit attempt. */
  showErrors: boolean
  onChange: (classCode: CoachClassCode, value: string) => void
}

/**
 * One whole-BDT fare per travel class. Every coach of a class shares the same
 * fare, and the server derives the advertised "from" fare from the lowest one.
 */
export function ClassFareFields({
  classCodes,
  fares,
  errors,
  showErrors,
  onChange,
}: ClassFareFieldsProps) {
  if (classCodes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-3">
        <p className="font-label text-label-md text-muted-foreground">
          Choose a coach class to set the fare for each seat in that class.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-surface-subtle/50 p-4">
      <div className="mb-3">
        <h3 className="font-label text-label-lg text-foreground">
          Fare per class
        </h3>
        <p className="text-body-sm mt-1 font-body text-muted-foreground">
          One BDT price per seat for each class. Every coach of the same class
          shares this fare.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {classCodes.map((classCode) => {
          const error = showErrors ? errors[classCode] : undefined

          return (
            <Field
              key={classCode}
              id={`class-fare-${classCode}`}
              label={`${coachClassLabel(classCode)} fare (BDT)`}
              error={error}
            >
              <Input
                id={`class-fare-${classCode}`}
                name={`classFares.${classCode}`}
                type="number"
                min={0}
                step={1}
                value={fares[classCode] ?? ""}
                onChange={(event) => onChange(classCode, event.target.value)}
                placeholder="0"
                autoComplete="off"
                aria-invalid={Boolean(error)}
                className={inputClass(Boolean(error))}
                required
              />
            </Field>
          )
        })}
      </div>
    </div>
  )
}
