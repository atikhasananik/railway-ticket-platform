/** A train as returned by the Express API (09 §5). */
export type TrainStatus = "active" | "retired"

export type CoachOrientation = "forward" | "backward"

export type ICoachLayout = {
  rows: number
  columns: number
  aisleAfter: number
  orientation: CoachOrientation
}

export type IDefaultComposition = {
  coachCode: string
  classCode: string
  seatCount: number
  layout: ICoachLayout
}

/** One travel class and its whole-BDT fare, shared by every coach of the class. */
export type ClassFare = {
  classCode: CoachClassCode
  fare: number
}

export type Train = {
  _id: string
  number: string
  name: string
  operatorName: string
  origin?: string
  destination?: string
  departureTime?: string
  arrivalTime?: string
  /** Lowest advertised fare; derived from `classFares` when present. */
  fare?: number
  classFares?: ClassFare[]
  capacity?: number
  defaultComposition?: IDefaultComposition[]
  status: TrainStatus
  createdAt: string | null
  updatedAt: string | null
  schemaVersion: number
}

/** Fields an Admin insert sends; the server owns status and timestamps. */
export type TrainInput = {
  number: string
  name: string
  operatorName: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: number
  capacity: number
}

/** Coach classes supported by the catalogue and the coach endpoints. */
export const coachClassCodes = [
  "AC_BERTH",
  "AC_SEAT",
  "SNIGDHA",
  "SHOVON_CHAIR",
] as const

export type CoachClassCode = (typeof coachClassCodes)[number]

/** One coach in the Add Train composition. */
export type CoachConfigInput = {
  code: string
  classCode: CoachClassCode
  seatCount: number
  /** Omit to let the server generate 1..seatCount. */
  seatNumbers?: string[]
}

/** Body accepted by `POST /api/v1/trains` for the Add Train form. */
export type TrainCreateInput = Omit<TrainInput, "fare"> & {
  /** Optional legacy fare; new trains price every class instead. */
  fare?: number
  classFares: ClassFare[]
  coaches: CoachConfigInput[]
}

/** Result metadata returned by `POST /api/v1/trains`. */
export type TrainCreateMeta = {
  coachCount: number
  seatCount: number
}

/** RFC 7807 data reduced to what the page renders. */
export type TrainsError = {
  status: number
  title: string
  detail: string
  code?: string
}

/** Partial patch for `PATCH /api/v1/trains/:id`. */
export type TrainUpdate = Partial<TrainInput> & {
  status?: TrainStatus
  classFares?: ClassFare[]
}

/** Query for the public search (`GET /api/v1/trains/search`). */
export type TrainSearchQuery = {
  from?: string
  to?: string
  passengers?: string
}

export type TrainsLoadResult =
  { trains: Train[]; error: null } | { trains: null; error: TrainsError }

export type TrainLoadResult =
  { train: Train; error: null } | { train: null; error: TrainsError }
