import type { TrainStatus } from "@/lib/trains/types"

export const TRAIN_STATUS_OPTIONS: { value: TrainStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "retired", label: "Retired" },
]

export const trainStatusLabels: Record<TrainStatus, string> = {
  active: "Active",
  retired: "Retired",
}

export const trainStatusBadgeClasses: Record<TrainStatus, string> = {
  active: "bg-success-surface text-on-success-surface",
  retired: "bg-surface-subtle text-muted-foreground",
}
