"use client"

import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field, inputClass } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { createTrain } from "@/lib/trains/api"
import type { Train, TrainInput } from "@/lib/trains/types"

type TrainFormProps = {
  open: boolean
  onClose: () => void
  onCreated: (train: Train) => void
}

const initialValues: TrainInput = {
  number: "",
  name: "",
  operatorName: "",
}

/** Train insert form. The server owns status, timestamps, and the unique number. */
export function TrainForm({ open, onClose, onCreated }: TrainFormProps) {
  const [values, setValues] = useState<TrainInput>(initialValues)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function update(field: keyof TrainInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const train = await createTrain({
        number: values.number.trim(),
        name: values.name.trim(),
        operatorName: values.operatorName.trim(),
      })

      onCreated(train)
      setValues(initialValues)
      onClose()
      toast.success(`Train ${train.number} added.`)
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
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !saving) {
          onClose()
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add train</DialogTitle>
          <DialogDescription>
            Register a new train in the operator catalogue. It starts as Active
            and can be retired later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {error ? (
            <p
              role="alert"
              className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-4">
            <Field
              id="train-number"
              label="Train number"
              error={
                values.number.trim() ? undefined : "Train number is required."
              }
            >
              <Input
                id="train-number"
                name="number"
                value={values.number}
                onChange={(event) => update("number", event.target.value)}
                placeholder="701"
                autoComplete="off"
                className={inputClass(values.number.trim() === "")}
                required
              />
            </Field>

            <Field
              id="train-name"
              label="Train name"
              error={values.name.trim() ? undefined : "Train name is required."}
            >
              <Input
                id="train-name"
                name="name"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Subarna Express"
                autoComplete="off"
                className={inputClass(values.name.trim() === "")}
                required
              />
            </Field>

            <Field
              id="train-operator"
              label="Operator name"
              error={
                values.operatorName.trim()
                  ? undefined
                  : "Operator name is required."
              }
            >
              <Input
                id="train-operator"
                name="operatorName"
                value={values.operatorName}
                onChange={(event) => update("operatorName", event.target.value)}
                placeholder="Bangladesh Railway"
                autoComplete="off"
                className={inputClass(values.operatorName.trim() === "")}
                required
              />
            </Field>
          </div>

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
              Add train
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
