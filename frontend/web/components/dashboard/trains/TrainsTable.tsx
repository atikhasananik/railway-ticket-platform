"use client"

import { Pencil } from "lucide-react"

import { TrainStatusSelect } from "@/components/dashboard/trains/TrainStatusSelect"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatDateTime } from "@/lib/format"
import type {
  IDefaultComposition,
  Train,
  TrainStatus,
} from "@/lib/trains/types"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

function formatFare(fare: number | undefined): string {
  return fare != null ? `BDT ${fare}` : "—"
}

function formatCapacity(capacity: number | undefined): string {
  return capacity != null ? String(capacity) : "—"
}

/** Compact, honest view of the (possibly empty) default coach composition. */
function formatComposition(
  composition: IDefaultComposition[] | undefined
): string {
  if (!composition || composition.length === 0) return "[]"
  return `${composition.length} ${composition.length === 1 ? "coach" : "coaches"}`
}

export function TrainsTable({
  trains,
  onEdit,
  onStatusChange,
  savingStatusNumber,
}: {
  trains: Train[]
  onEdit: (train: Train) => void
  onStatusChange: (number: string, status: TrainStatus) => void
  /** Number of the train whose status is currently being saved. */
  savingStatusNumber: string | null
}) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption className="sr-only">
          Railway trains, route details, fare, capacity, and status
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>Train</TableHead>
            <TableHead className={headClasses}>Operator</TableHead>
            <TableHead className={headClasses}>Origin</TableHead>
            <TableHead className={headClasses}>Destination</TableHead>
            <TableHead className={headClasses}>Departure</TableHead>
            <TableHead className={headClasses}>Arrival</TableHead>
            <TableHead className={headClasses}>Fare</TableHead>
            <TableHead className={headClasses}>Capacity</TableHead>
            <TableHead className={headClasses}>Composition</TableHead>
            <TableHead className={headClasses}>Status</TableHead>
            <TableHead className={cn(headClasses, "pr-5 text-right")}>
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {trains.map((train) => (
            <TableRow key={train._id} className="h-16">
              <TableCell className="pl-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 font-label text-label-md font-semibold text-primary">
                    {train.number}
                  </span>
                  <span className="font-label text-label-md font-semibold text-foreground">
                    {train.name}
                  </span>
                </div>
              </TableCell>

              <TableCell>
                <span className="font-label text-label-md text-foreground">
                  {train.operatorName}
                </span>
              </TableCell>

              <TableCell>
                <span className="font-label text-label-md text-foreground">
                  {train.origin ?? "—"}
                </span>
              </TableCell>

              <TableCell>
                <span className="font-label text-label-md text-foreground">
                  {train.destination ?? "—"}
                </span>
              </TableCell>

              <TableCell className="font-label text-label-md text-muted-foreground">
                {train.departureTime
                  ? formatDateTime(train.departureTime)
                  : "—"}
              </TableCell>

              <TableCell className="font-label text-label-md text-muted-foreground">
                {train.arrivalTime ? formatDateTime(train.arrivalTime) : "—"}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {formatFare(train.fare)}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {formatCapacity(train.capacity)}
              </TableCell>

              <TableCell className="font-label text-label-md text-muted-foreground">
                {formatComposition(train.defaultComposition)}
              </TableCell>

              <TableCell>
                <TrainStatusSelect
                  value={train.status}
                  trainNumber={train.number}
                  disabled={savingStatusNumber === train.number}
                  onChange={(status) => onStatusChange(train.number, status)}
                />
              </TableCell>

              <TableCell className="pr-5 text-right">
                <Button
                  variant="outline"
                  onClick={() => onEdit(train)}
                  aria-label={`Edit train ${train.number} ${train.name}`}
                >
                  <Pencil aria-hidden="true" />
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
