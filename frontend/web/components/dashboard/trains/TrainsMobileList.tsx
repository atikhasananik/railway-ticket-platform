import { Pencil, Trash2 } from "lucide-react"

import { TrainStatusSelect } from "@/components/dashboard/trains/TrainStatusSelect"
import { Button } from "@/components/ui/button"
import type { Train, TrainStatus } from "@/lib/trains/types"

function formatFare(fare: number | undefined): string {
  return fare != null ? `BDT ${fare}` : "—"
}

function formatCapacity(capacity: number | undefined): string {
  return capacity != null ? String(capacity) : "—"
}

/** Card rows for narrow screens; the table returns at `xl`. */
export function TrainsMobileList({
  trains,
  onEdit,
  onDelete,
  onStatusChange,
  savingStatusId,
}: {
  trains: Train[]
  onEdit: (train: Train) => void
  onDelete: (train: Train) => void
  onStatusChange: (id: string, status: TrainStatus) => void
  /** `_id` of the train whose status is currently being saved. */
  savingStatusId: string | null
}) {
  return (
    <ul className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-2 sm:p-4 xl:hidden">
      {trains.map((train) => (
        <li
          key={train._id}
          className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-label text-label-md font-semibold text-primary">
              {train.number}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-md font-semibold break-words text-foreground">
                {train.name}
              </p>
              <p className="font-label text-label-sm break-words text-muted-foreground">
                {train.operatorName}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 font-label text-label-sm">
            <div className="col-span-2 flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Route</dt>
              <dd className="text-foreground">
                {train.origin ?? "—"}{" "}
                <span aria-hidden="true" className="text-muted-foreground">
                  →
                </span>{" "}
                {train.destination ?? "—"}
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Fare</dt>
              <dd className="text-foreground tabular-nums">
                {formatFare(train.fare)}
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Capacity</dt>
              <dd className="text-foreground tabular-nums">
                {formatCapacity(train.capacity)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-muted-foreground">
              Status
            </span>
            <TrainStatusSelect
              value={train.status}
              trainNumber={train.number}
              disabled={savingStatusId === train._id}
              onChange={(status) => onStatusChange(train._id, status)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => onEdit(train)}
              aria-label={`Edit train ${train.number} ${train.name}`}
              className="flex-1"
            >
              <Pencil aria-hidden="true" />
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => onDelete(train)}
              aria-label={`Delete train ${train.number} ${train.name}`}
              className="flex-1"
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
