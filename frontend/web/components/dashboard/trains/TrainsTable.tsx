import { Pencil } from "lucide-react"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { trainStatusBadgeClasses, trainStatusLabels } from "@/config/trains"
import { formatDateTime } from "@/lib/format"
import type { Train } from "@/lib/trains/types"

const headClasses =
  "h-10 font-label text-label-sm font-medium text-muted-foreground"

export function TrainsTable({
  trains,
  onEdit,
}: {
  trains: Train[]
  onEdit: (train: Train) => void
}) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption className="sr-only">
          Railway trains and their status
        </TableCaption>

        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(headClasses, "pl-5")}>Train</TableHead>
            <TableHead className={headClasses}>Operator</TableHead>
            <TableHead className={headClasses}>Status</TableHead>
            <TableHead className={headClasses}>Updated</TableHead>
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
                <Badge
                  variant="outline"
                  className={cn(
                    "border-transparent font-label text-label-sm",
                    trainStatusBadgeClasses[train.status]
                  )}
                >
                  {trainStatusLabels[train.status]}
                </Badge>
              </TableCell>

              <TableCell className="font-label text-label-md text-muted-foreground">
                {formatDateTime(train.updatedAt)}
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
