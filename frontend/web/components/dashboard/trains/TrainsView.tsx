"use client"

import { Plus, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { TrainEditDialog } from "@/components/dashboard/trains/TrainEditDialog"
import {
  TrainsEmptyState,
  TrainsErrorState,
} from "@/components/dashboard/trains/TrainsStates"
import { TrainsTable } from "@/components/dashboard/trains/TrainsTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { updateTrain } from "@/lib/trains/api"
import type { Train, TrainStatus, TrainsError } from "@/lib/trains/types"

type TrainsViewProps = {
  initialTrains: Train[]
  initialError: TrainsError | null
}

/**
 * P-46 train catalogue. The server component supplies the authorised first
 * load; adding a train navigates to the add-train page and editing a train
 * opens the edit dialog. Both refresh after a change.
 */
export function TrainsView({ initialTrains, initialError }: TrainsViewProps) {
  const router = useRouter()
  const [editingTrain, setEditingTrain] = useState<Train | null>(null)
  const [savingStatusNumber, setSavingStatusNumber] = useState<string | null>(
    null
  )
  const trains = initialTrains
  const error = initialError

  function retry() {
    router.refresh()
  }

  /** Save a status change from the row dropdown, then refresh the list. */
  async function handleStatusChange(number: string, status: TrainStatus) {
    setSavingStatusNumber(number)

    try {
      await updateTrain(number, { status })
      toast.success(`Train ${number} is now ${status}.`)
      router.refresh()
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not update status. Try again."
      toast.error(message)
    } finally {
      setSavingStatusNumber(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
              Trains
            </h1>
            <Badge
              variant="outline"
              className="gap-1 border-primary/20 bg-primary/5 font-label text-label-sm text-primary"
            >
              <ShieldCheck aria-hidden="true" />
              Admin only
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl font-body text-body-md text-muted-foreground">
            Physical train identities and their default coach composition. New
            trains start as Active.
          </p>
        </div>
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-0 py-0">
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p
              aria-live="polite"
              className="font-label text-label-sm text-muted-foreground"
            >
              {error
                ? "Unavailable"
                : trains.length === 0
                  ? "No trains"
                  : `${trains.length} ${trains.length === 1 ? "train" : "trains"}`}
            </p>
            <Button
              onClick={() =>
                router.push("/dashboard/admin/catalogue/train-add")
              }
            >
              <Plus aria-hidden="true" />
              Add train
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {error ? (
            <TrainsErrorState error={error} onRetry={retry} />
          ) : trains.length === 0 ? (
            <TrainsEmptyState filtered={false} />
          ) : (
            <TrainsTable
              trains={trains}
              onEdit={setEditingTrain}
              onStatusChange={handleStatusChange}
              savingStatusNumber={savingStatusNumber}
            />
          )}
        </CardContent>
      </Card>

      {editingTrain ? (
        <TrainEditDialog
          key={editingTrain._id}
          train={editingTrain}
          onClose={() => setEditingTrain(null)}
          onSaved={() => router.refresh()}
        />
      ) : null}
    </div>
  )
}
