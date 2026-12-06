import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { trainStatusLabels } from "@/config/trains"
import { cn } from "@/lib/utils"
import type { Train } from "@/lib/trains/types"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

function formatFare(fare: number | undefined): string {
  return fare != null ? `BDT ${fare}` : "—"
}

function formatCapacity(capacity: number | undefined): string {
  return capacity != null ? String(capacity) : "—"
}

/**
 * Reusable, read-only list of all trains for the search page. No filtering
 * yet; filters will be added later.
 */
export function TrainsList({ trains }: { trains: Train[] }) {
  if (trains.length === 0) {
    return (
      <p className="px-6 py-16 text-center font-body text-body-md text-muted-foreground">
        No trains to show.
      </p>
    )
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-card">
      <Table className="w-full min-w-[720px]">
        <TableCaption className="sr-only">
          All trains, route, fare, capacity, and status
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>Train</TableHead>
            <TableHead className={headClasses}>Operator</TableHead>
            <TableHead className={headClasses}>Origin</TableHead>
            <TableHead className={headClasses}>Destination</TableHead>
            <TableHead className={headClasses}>Fare</TableHead>
            <TableHead className={headClasses}>Capacity</TableHead>
            <TableHead className={cn(headClasses, "pr-5")}>Status</TableHead>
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

              <TableCell className="font-label text-label-md text-foreground">
                {train.operatorName}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {train.origin ?? "—"}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {train.destination ?? "—"}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {formatFare(train.fare)}
              </TableCell>

              <TableCell className="font-label text-label-md text-foreground">
                {formatCapacity(train.capacity)}
              </TableCell>

              <TableCell className="pr-5 font-label text-label-md text-muted-foreground">
                {trainStatusLabels[train.status]}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
