"use client"

import { Field, inputClass } from "@/components/auth/form-field"
import { Input } from "@/components/ui/input"
import type {
  TrainFormErrors,
  TrainFormField,
  TrainFormValues,
} from "@/lib/trains/form"

type TrainFormFieldsProps = {
  values: TrainFormValues
  /** Only already-visible errors; callers gate by touched/submitted. */
  errors: TrainFormErrors
  onUpdate: (field: TrainFormField, value: string) => void
  onTouch: (field: TrainFormField) => void
  /** The Add Train page derives capacity from the coach configuration. */
  showCapacity?: boolean
  /** Class-priced trains hide the single train-level fare. */
  showFare?: boolean
}

/** Shared train field grid used by the add-train page and the edit dialog. */
export function TrainFormFields({
  values,
  errors,
  onUpdate,
  onTouch,
  showCapacity = true,
  showFare = true,
}: TrainFormFieldsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field id="train-number" label="Train number" error={errors.number}>
        <Input
          id="train-number"
          name="number"
          value={values.number}
          onChange={(event) => onUpdate("number", event.target.value)}
          onBlur={() => onTouch("number")}
          placeholder="701"
          autoComplete="off"
          className={inputClass(Boolean(errors.number))}
          required
        />
      </Field>

      <Field id="train-name" label="Train name" error={errors.name}>
        <Input
          id="train-name"
          name="name"
          value={values.name}
          onChange={(event) => onUpdate("name", event.target.value)}
          onBlur={() => onTouch("name")}
          placeholder="Subarna Express"
          autoComplete="off"
          className={inputClass(Boolean(errors.name))}
          required
        />
      </Field>

      <Field
        id="train-operator"
        label="Operator name"
        error={errors.operatorName}
      >
        <Input
          id="train-operator"
          name="operatorName"
          value={values.operatorName}
          onChange={(event) => onUpdate("operatorName", event.target.value)}
          onBlur={() => onTouch("operatorName")}
          placeholder="Bangladesh Railway"
          autoComplete="off"
          className={inputClass(Boolean(errors.operatorName))}
          required
        />
      </Field>

      <Field id="train-origin" label="Origin" error={errors.origin}>
        <Input
          id="train-origin"
          name="origin"
          value={values.origin}
          onChange={(event) => onUpdate("origin", event.target.value)}
          onBlur={() => onTouch("origin")}
          placeholder="Dhaka"
          autoComplete="off"
          className={inputClass(Boolean(errors.origin))}
          required
        />
      </Field>

      <Field
        id="train-destination"
        label="Destination"
        error={errors.destination}
      >
        <Input
          id="train-destination"
          name="destination"
          value={values.destination}
          onChange={(event) => onUpdate("destination", event.target.value)}
          onBlur={() => onTouch("destination")}
          placeholder="Khulna"
          autoComplete="off"
          className={inputClass(Boolean(errors.destination))}
          required
        />
      </Field>

      <Field
        id="train-departure-time"
        label="Departure time"
        error={errors.departureTime}
      >
        <Input
          id="train-departure-time"
          name="departureTime"
          type="datetime-local"
          value={values.departureTime}
          onChange={(event) => onUpdate("departureTime", event.target.value)}
          onBlur={() => onTouch("departureTime")}
          className={inputClass(Boolean(errors.departureTime))}
          required
        />
      </Field>

      <Field
        id="train-arrival-time"
        label="Arrival time"
        error={errors.arrivalTime}
      >
        <Input
          id="train-arrival-time"
          name="arrivalTime"
          type="datetime-local"
          value={values.arrivalTime}
          onChange={(event) => onUpdate("arrivalTime", event.target.value)}
          onBlur={() => onTouch("arrivalTime")}
          className={inputClass(Boolean(errors.arrivalTime))}
          required
        />
      </Field>

      {showFare ? (
        <Field id="train-fare" label="Fare (BDT)" error={errors.fare}>
          <Input
            id="train-fare"
            name="fare"
            type="number"
            min={0}
            value={values.fare}
            onChange={(event) => onUpdate("fare", event.target.value)}
            onBlur={() => onTouch("fare")}
            placeholder="0"
            autoComplete="off"
            className={inputClass(Boolean(errors.fare))}
            required
          />
        </Field>
      ) : null}

      {showCapacity ? (
        <Field id="train-capacity" label="Capacity" error={errors.capacity}>
          <Input
            id="train-capacity"
            name="capacity"
            type="number"
            min={1}
            value={values.capacity}
            onChange={(event) => onUpdate("capacity", event.target.value)}
            onBlur={() => onTouch("capacity")}
            placeholder="0"
            autoComplete="off"
            className={inputClass(Boolean(errors.capacity))}
            required
          />
        </Field>
      ) : null}
    </div>
  )
}
