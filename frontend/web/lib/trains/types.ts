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

export type Train = {
  _id: string
  number: string
  name: string
  operatorName: string
  origin?: string
  destination?: string
  departureTime?: string
  arrivalTime?: string
  fare?: number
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

/** RFC 7807 data reduced to what the page renders. */
export type TrainsError = {
  status: number
  title: string
  detail: string
  code?: string
}

/** Partial patch for `PATCH /api/v1/trains/:number`. */
export type TrainUpdate = Partial<TrainInput> & { status?: TrainStatus }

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
