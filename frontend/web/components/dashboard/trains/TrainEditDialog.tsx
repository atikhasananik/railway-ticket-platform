"use client"

import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { ClassFareFields } from "@/components/dashboard/trains/ClassFareFields"
import { TrainFormFields } from "@/components/dashboard/trains/TrainFormFields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { updateTrain } from "@/lib/trains/api"
import {
  classFaresToInput,
  classFaresToState,
  compositionClassCodes,
  validateClassFares,
  type ClassFaresState,
} from "@/lib/trains/coach-form"
import {
  diffFormValues,
  formValuesToPatch,
  trainToFormValues,
  validateTrainForm,
  type TrainFormErrors,
  type TrainFormField,
  type TrainFormValues,
} from "@/lib/trains/form"
import type { CoachClassCode, Train } from "@/lib/trains/types"

type TrainEditDialogProps = {
  train: Train
  onClose: () => void
  onSaved: () => void
}

/** Modal to edit an existing train, prefilled with its current values. */
export function TrainEditDialog({
  train,
  onClose,
  onSaved,
}: TrainEditDialogProps) {
  const compositionCodes = compositionClassCodes(train.defaultComposition)
  const classCodes =
    compositionCodes.length > 0
      ? compositionCodes
      : (train.classFares ?? []).map((classFare) => classFare.classCode)
  // Trains created before class pricing keep the single train-level fare.
  const classPriced = (train.classFares?.length ?? 0) > 0

  const [values, setValues] = useState<TrainFormValues>(() =>
    trainToFormValues(train)
  )
  // Snapshot of the prefilled values, used to send only changed fields.
  const [initialValues] = useState<TrainFormValues>(() =>
    trainToFormValues(train)
  )
  const [classFares, setClassFares] = useState<ClassFaresState>(() =>
    classFaresToState(train.classFares)
  )
  const [initialClassFares] = useState<ClassFaresState>(() =>
    classFaresToState(train.classFares)
  )
  const [touched, setTouched] = useState<
    Partial<Record<TrainFormField, boolean>>
  >({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const errors = validateTrainForm(values)
  const originalId = train._id
  const classFareErrors = classPriced
    ? validateClassFares(classCodes, classFares)
    : {}
  const classFaresChanged =
    classPriced &&
    classCodes.some(
      (classCode) =>
        (classFares[classCode] ?? "") !== (initialClassFares[classCode] ?? "")
    )

  // Only the fields the user changed are sent and updated; a blocking error
  // only matters if it is on a changed field. Unchanged fields are left as-is.
  const changed = diffFormValues(initialValues, values)
  const hasErrors =
    (Object.keys(changed) as TrainFormField[]).some((field) => errors[field]) ||
    (classPriced && Object.keys(classFareErrors).length > 0)

  function update(field: TrainFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function updateClassFare(classCode: CoachClassCode, value: string) {
    setClassFares((current) => ({ ...current, [classCode]: value }))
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
      // Only the fields the user changed are sent and updated.
      const patch = formValuesToPatch(changed)
      if (classFaresChanged) {
        patch.classFares = classFaresToInput(classCodes, classFares)
      }
      await updateTrain(originalId, patch)

      toast.success(`Train ${values.number.trim()} updated.`)
      onSaved()
      onClose()
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not save the train. Try again."
      setError(message)
      toast.error("Could not save the train. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !saving) onClose()
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Edit train</DialogTitle>
          <DialogDescription>
            Update this train in the operator catalogue.
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <TrainFormFields
            values={values}
            errors={visibleErrors}
            onUpdate={update}
            onTouch={touch}
            showFare={!classPriced}
          />

          {classPriced ? (
            <ClassFareFields
              classCodes={classCodes}
              fares={classFares}
              errors={classFareErrors}
              showErrors={submitted}
              onChange={updateClassFare}
            />
          ) : null}

          {error ? (
            <p
              role="alert"
              className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface"
            >
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : null}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
