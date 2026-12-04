"use client"

import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Field, inputClass } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { createTrain } from "@/lib/trains/api"

type TrainAddValues = {
  number: string
  name: string
  operatorName: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: string
  capacity: string
}

type FieldName = keyof TrainAddValues
type FieldErrors = Partial<Record<FieldName, string>>

const initialValues: TrainAddValues = {
  number: "",
  name: "",
  operatorName: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fare: "",
  capacity: "",
}

const trainsPage = "/dashboard/admin/catalogue/trains"

function isValidDate(value: string): boolean {
  return value !== "" && !Number.isNaN(new Date(value).getTime())
}

/**
 * Client-side validation. Errors show only after a field is touched or a
 * submit is attempted; the server validates again authoritatively.
 */
function validate(values: TrainAddValues): FieldErrors {
  const errors: FieldErrors = {}

  const number = values.number.trim()
  if (!number) errors.number = "Train number is required."
  else if (number.length > 6)
    errors.number = "Train number must be 6 characters or fewer."

  const name = values.name.trim()
  if (!name) errors.name = "Train name is required."
  else if (name.length < 2)
    errors.name = "Train name must be at least 2 characters."
  else if (name.length > 120)
    errors.name = "Train name must be 120 characters or fewer."

  const operatorName = values.operatorName.trim()
  if (!operatorName) errors.operatorName = "Operator name is required."
  else if (operatorName.length < 2)
    errors.operatorName = "Operator name must be at least 2 characters."
  else if (operatorName.length > 120)
    errors.operatorName = "Operator name must be 120 characters or fewer."

  const origin = values.origin.trim()
  if (!origin) errors.origin = "Origin is required."
  else if (origin.length < 2)
    errors.origin = "Origin must be at least 2 characters."
  else if (origin.length > 120)
    errors.origin = "Origin must be 120 characters or fewer."

  const destination = values.destination.trim()
  if (!destination) errors.destination = "Destination is required."
  else if (destination.length < 2)
    errors.destination = "Destination must be at least 2 characters."
  else if (destination.length > 120)
    errors.destination = "Destination must be 120 characters or fewer."

  if (!values.departureTime)
    errors.departureTime = "Departure time is required."
  else if (!isValidDate(values.departureTime))
    errors.departureTime = "Departure time is not a valid date."

  if (!values.arrivalTime) errors.arrivalTime = "Arrival time is required."
  else if (!isValidDate(values.arrivalTime))
    errors.arrivalTime = "Arrival time is not a valid date."

  const fare = values.fare.trim()
  if (!fare) errors.fare = "Fare is required."
  else if (!Number.isInteger(Number(fare)) || Number(fare) < 0)
    errors.fare = "Fare must be a whole number of BDT, 0 or more."

  const capacity = values.capacity.trim()
  if (!capacity) errors.capacity = "Capacity is required."
  else if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)
    errors.capacity = "Capacity must be a whole number of at least 1."

  return errors
}

/** Add-train form for the `/train-add` page. The server owns status and timestamps. */
export function TrainAddForm() {
  const router = useRouter()
  const [values, setValues] = useState<TrainAddValues>(initialValues)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {}
  )
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const errors = validate(values)
  const hasErrors = Object.keys(errors).length > 0

  function update(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function touch(field: FieldName) {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  /** A field error is only shown once the field is touched or submitted. */
  function fieldError(field: FieldName): string | undefined {
    if (!(touched[field] || submitted)) return undefined
    return errors[field]
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError(null)

    if (hasErrors) return

    setSaving(true)

    try {
      const train = await createTrain({
        number: values.number.trim(),
        name: values.name.trim(),
        operatorName: values.operatorName.trim(),
        origin: values.origin.trim(),
        destination: values.destination.trim(),
        departureTime: new Date(values.departureTime).toISOString(),
        arrivalTime: new Date(values.arrivalTime).toISOString(),
        fare: Number(values.fare),
        capacity: Number(values.capacity),
      })

      toast.success(`Train ${train.number} added.`)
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
              Register a new train in the operator catalogue. It starts as
              Active.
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
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              id="train-number"
              label="Train number"
              error={fieldError("number")}
            >
              <Input
                id="train-number"
                name="number"
                value={values.number}
                onChange={(event) => update("number", event.target.value)}
                onBlur={() => touch("number")}
                placeholder="701"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("number")))}
                required
              />
            </Field>

            <Field
              id="train-name"
              label="Train name"
              error={fieldError("name")}
            >
              <Input
                id="train-name"
                name="name"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                onBlur={() => touch("name")}
                placeholder="Subarna Express"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("name")))}
                required
              />
            </Field>

            <Field
              id="train-operator"
              label="Operator name"
              error={fieldError("operatorName")}
            >
              <Input
                id="train-operator"
                name="operatorName"
                value={values.operatorName}
                onChange={(event) => update("operatorName", event.target.value)}
                onBlur={() => touch("operatorName")}
                placeholder="Bangladesh Railway"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("operatorName")))}
                required
              />
            </Field>

            <Field
              id="train-origin"
              label="Origin"
              error={fieldError("origin")}
            >
              <Input
                id="train-origin"
                name="origin"
                value={values.origin}
                onChange={(event) => update("origin", event.target.value)}
                onBlur={() => touch("origin")}
                placeholder="Dhaka"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("origin")))}
                required
              />
            </Field>

            <Field
              id="train-destination"
              label="Destination"
              error={fieldError("destination")}
            >
              <Input
                id="train-destination"
                name="destination"
                value={values.destination}
                onChange={(event) => update("destination", event.target.value)}
                onBlur={() => touch("destination")}
                placeholder="Khulna"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("destination")))}
                required
              />
            </Field>

            <Field
              id="train-departure-time"
              label="Departure time"
              error={fieldError("departureTime")}
            >
              <Input
                id="train-departure-time"
                name="departureTime"
                type="datetime-local"
                value={values.departureTime}
                onChange={(event) =>
                  update("departureTime", event.target.value)
                }
                onBlur={() => touch("departureTime")}
                className={inputClass(Boolean(fieldError("departureTime")))}
                required
              />
            </Field>

            <Field
              id="train-arrival-time"
              label="Arrival time"
              error={fieldError("arrivalTime")}
            >
              <Input
                id="train-arrival-time"
                name="arrivalTime"
                type="datetime-local"
                value={values.arrivalTime}
                onChange={(event) => update("arrivalTime", event.target.value)}
                onBlur={() => touch("arrivalTime")}
                className={inputClass(Boolean(fieldError("arrivalTime")))}
                required
              />
            </Field>

            <Field
              id="train-fare"
              label="Fare (BDT)"
              error={fieldError("fare")}
            >
              <Input
                id="train-fare"
                name="fare"
                type="number"
                min={0}
                value={values.fare}
                onChange={(event) => update("fare", event.target.value)}
                onBlur={() => touch("fare")}
                placeholder="0"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("fare")))}
                required
              />
            </Field>

            <Field
              id="train-capacity"
              label="Capacity"
              error={fieldError("capacity")}
            >
              <Input
                id="train-capacity"
                name="capacity"
                type="number"
                min={1}
                value={values.capacity}
                onChange={(event) => update("capacity", event.target.value)}
                onBlur={() => touch("capacity")}
                placeholder="0"
                autoComplete="off"
                className={inputClass(Boolean(fieldError("capacity")))}
                required
              />
            </Field>
          </div>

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
