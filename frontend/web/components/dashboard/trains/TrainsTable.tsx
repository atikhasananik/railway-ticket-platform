"use client"

import { Pencil, Trash2 } from "lucide-react"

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
import type { Train, TrainStatus } from "@/lib/trains/types"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

function formatFare(fare: number | undefined): string {
  return fare != null ? `BDT ${fare}` : "—"
}

function formatCapacity(capacity: number | undefined): string {
  return capacity != null ? String(capacity) : "—"
}

export function TrainsTable({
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
    <div className="w-full overflow-x-auto">
      <Table className="w-full min-w-[760px]">
        <TableCaption className="sr-only">
          Railway trains, route, fare, capacity, status, and actions
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>Train</TableHead>
            <TableHead className={headClasses}>Operator</TableHead>
            <TableHead className={headClasses}>Origin</TableHead>
            <TableHead className={headClasses}>Destination</TableHead>
            <TableHead className={headClasses}>Fare</TableHead>
            <TableHead className={headClasses}>Capacity</TableHead>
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

              <TableCell className="font-label text-label-md text-foreground">
                {formatFare(train.fare)}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {formatCapacity(train.capacity)}
              </TableCell>

              <TableCell>
                <TrainStatusSelect
                  value={train.status}
                  trainNumber={train.number}
                  disabled={savingStatusId === train._id}
                  onChange={(status) => onStatusChange(train._id, status)}
                />
              </TableCell>

              <TableCell className="pr-5 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => onEdit(train)}
                    aria-label={`Edit train ${train.number} ${train.name}`}
                  >
                    <Pencil aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onDelete(train)}
                    aria-label={`Delete train ${train.number} ${train.name}`}
                  >
                    <Trash2 aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
