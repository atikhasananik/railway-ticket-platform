import type { Train, TrainInput, TrainUpdate } from "./types"

/** Shared shape used by both the add-train page and the edit-train dialog. */
export type TrainFormValues = {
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

export type TrainFormField = keyof TrainFormValues
export type TrainFormErrors = Partial<Record<TrainFormField, string>>

export const emptyTrainFormValues: TrainFormValues = {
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

function isValidDate(value: string): boolean {
  return value !== "" && !Number.isNaN(new Date(value).getTime())
}

/**
 * Client-side validation shared by add and edit. Errors show only after a
 * field is touched or a submit is attempted; the server validates again
 * authoritatively.
 */
export function validateTrainForm(
  values: TrainFormValues,
  options: { requireCapacity?: boolean; requireFare?: boolean } = {}
): TrainFormErrors {
  const errors: TrainFormErrors = {}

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

  // On the Add Train page the fare comes from the class fares in the coach
  // configuration, so the single train-level fare field is not part of it.
  if (options.requireFare !== false) {
    const fare = values.fare.trim()
    if (!fare) errors.fare = "Fare is required."
    else if (!Number.isInteger(Number(fare)) || Number(fare) < 0)
      errors.fare = "Fare must be a whole number of BDT, 0 or more."
  }

  // On the Add Train page capacity comes from the coach configuration, so the
  // capacity field is not part of the form.
  if (options.requireCapacity !== false) {
    const capacity = values.capacity.trim()
    if (!capacity) errors.capacity = "Capacity is required."
    else if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)
      errors.capacity = "Capacity must be a whole number of at least 1."
  }

  return errors
}

/** Converts a stored ISO timestamp to `datetime-local` input format. */
function toDatetimeLocal(iso: string | undefined): string {
  if (!iso) return ""

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""

  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Prefills form values from an existing train. */
export function trainToFormValues(train: Train): TrainFormValues {
  return {
    number: train.number ?? "",
    name: train.name ?? "",
    operatorName: train.operatorName ?? "",
    origin: train.origin ?? "",
    destination: train.destination ?? "",
    departureTime: toDatetimeLocal(train.departureTime),
    arrivalTime: toDatetimeLocal(train.arrivalTime),
    fare: train.fare != null ? String(train.fare) : "",
    capacity: train.capacity != null ? String(train.capacity) : "",
  }
}

/**
 * Converts validated form values into the API input. The advertised fare is
 * derived by the server from the class fares, so it is not sent here.
 */
export function formValuesToInput(
  values: TrainFormValues,
  capacity = Number(values.capacity)
): Omit<TrainInput, "fare"> {
  return {
    number: values.number.trim(),
    name: values.name.trim(),
    operatorName: values.operatorName.trim(),
    origin: values.origin.trim(),
    destination: values.destination.trim(),
    departureTime: new Date(values.departureTime).toISOString(),
    arrivalTime: new Date(values.arrivalTime).toISOString(),
    capacity,
  }
}

/** Returns only fields whose values changed relative to `initial`. */
export function diffFormValues(
  initial: TrainFormValues,
  current: TrainFormValues
): Partial<TrainFormValues> {
  const patch: Partial<TrainFormValues> = {}

  for (const field of Object.keys(current) as TrainFormField[]) {
    if (current[field] !== initial[field]) patch[field] = current[field]
  }

  return patch
}

/** Converts only the changed form fields into a partial API patch. */
export function formValuesToPatch(
  values: Partial<TrainFormValues>
): TrainUpdate {
  const patch: TrainUpdate = {}

  if (values.number !== undefined) patch.number = values.number.trim()
  if (values.name !== undefined) patch.name = values.name.trim()
  if (values.operatorName !== undefined)
    patch.operatorName = values.operatorName.trim()
  if (values.origin !== undefined) patch.origin = values.origin.trim()
  if (values.destination !== undefined)
    patch.destination = values.destination.trim()
  if (values.departureTime !== undefined)
    patch.departureTime = new Date(values.departureTime).toISOString()
  if (values.arrivalTime !== undefined)
    patch.arrivalTime = new Date(values.arrivalTime).toISOString()
  if (values.fare !== undefined) patch.fare = Number(values.fare)
  if (values.capacity !== undefined) patch.capacity = Number(values.capacity)

  return patch
}
