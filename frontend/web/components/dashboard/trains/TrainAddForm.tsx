"use client"

import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CoachConfiguration } from "@/components/dashboard/trains/CoachConfiguration"
import { TrainFormFields } from "@/components/dashboard/trains/TrainFormFields"
import { createTrain } from "@/lib/trains/api"
import {
  classFaresToInput,
  coachRowsToInput,
  createInitialCoachRows,
  usedClassCodes,
  validateClassFares,
  validateCoaches,
  type ClassFaresState,
  type CoachFormRow,
} from "@/lib/trains/coach-form"
import {
  emptyTrainFormValues,
  formValuesToInput,
  validateTrainForm,
  type TrainFormErrors,
  type TrainFormField,
  type TrainFormValues,
} from "@/lib/trains/form"
import type { CoachClassCode } from "@/lib/trains/types"

const trainsPage = "/dashboard/admin/catalogue/trains"

/** Add-train form for the `/train-add` page. The server owns status and timestamps. */
export function TrainAddForm() {
  const router = useRouter()
  const [values, setValues] = useState<TrainFormValues>(emptyTrainFormValues)
  const [coaches, setCoaches] = useState<CoachFormRow[]>(createInitialCoachRows)
  const [classFares, setClassFares] = useState<ClassFaresState>({})
  const [touched, setTouched] = useState<
    Partial<Record<TrainFormField, boolean>>
  >({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Capacity and the advertised fare are derived from the coach inventory and
  // class fares, so those fields are not part of the Add Train form.
  const errors = validateTrainForm(values, {
    requireCapacity: false,
    requireFare: false,
  })
  const coachValidation = validateCoaches(coaches)
  const classCodes = usedClassCodes(coaches)
  const classFareErrors = validateClassFares(classCodes, classFares)
  const hasErrors =
    Object.keys(errors).length > 0 ||
    coachValidation.hasErrors ||
    Object.keys(classFareErrors).length > 0

  function update(field: TrainFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function updateCoaches(next: CoachFormRow[]) {
    setCoaches(next)
    setError(null)
  }

  function updateClassFare(classCode: CoachClassCode, value: string) {
    setClassFares((current) => ({ ...current, [classCode]: value }))
    setError(null)
  }

  function touch(field: TrainFormField) {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  /** Show a field error only once it is touched or a submit was attempted. */
  const visibleErrors: TrainFormErrors = {}
  for (const field of Object.keys(errors) as TrainFormField[]) {
    if (touched[field] || submitted) visibleErrors[field] = errors[field]
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError(null)

    if (hasErrors) return

    setSaving(true)

    try {
      const result = await createTrain({
        ...formValuesToInput(values, coachValidation.totalSeats),
        classFares: classFaresToInput(classCodes, classFares),
        coaches: coachRowsToInput(coaches),
      })
      const seatCount = result.meta?.seatCount ?? coachValidation.totalSeats

      toast.success(
        `Train ${result.train.number} added with ${seatCount} seats.`
      )
      router.refresh()
      router.push(trainsPage)
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not add the train. Try again."
      setError(message)
      toast.error("Could not add the train. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b border-border px-0 py-0">
        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-headline text-headline-sm text-foreground">
              Add train
            </CardTitle>
            <CardDescription className="max-w-2xl font-body text-body-md text-muted-foreground">
              Register a new train and its coach and seat inventory in one
              workflow. It starts as Active.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(trainsPage)}
            disabled={saving}
          >
            Cancel
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <form noValidate onSubmit={submit} className="flex flex-col gap-5 p-5">
          <TrainFormFields
            values={values}
            errors={visibleErrors}
            onUpdate={update}
            onTouch={touch}
            showCapacity={false}
            showFare={false}
          />

          <CoachConfiguration
            rows={coaches}
            validation={coachValidation}
            classFares={classFares}
            classFareErrors={classFareErrors}
            showErrors={submitted}
            onChange={updateCoaches}
            onClassFareChange={updateClassFare}
          />

          {error ? (
            <p
              role="alert"
              className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(trainsPage)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : null}
              Add train
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
