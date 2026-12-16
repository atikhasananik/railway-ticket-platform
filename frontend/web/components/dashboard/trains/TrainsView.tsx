"use client"

import { Plus, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/trains/ConfirmDialog"
import { TrainEditDialog } from "@/components/dashboard/trains/TrainEditDialog"
import {
  TrainsEmptyState,
  TrainsErrorState,
} from "@/components/dashboard/trains/TrainsStates"
import { TrainsMobileList } from "@/components/dashboard/trains/TrainsMobileList"
import { TrainsTable } from "@/components/dashboard/trains/TrainsTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { deleteTrain, updateTrain } from "@/lib/trains/api"
import { trainStatusLabels } from "@/config/trains"
import type { Train, TrainStatus, TrainsError } from "@/lib/trains/types"

type TrainsViewProps = {
  initialTrains: Train[]
  initialError: TrainsError | null
}

/** A status change waiting for confirmation in the dialog. */
type PendingStatusChange = {
  id: string
  number: string
  name: string
  from: TrainStatus
  to: TrainStatus
}

/**
 * P-46 train catalogue. The server component supplies the authorised first
 * load; adding a train navigates to the add-train page, editing opens the
 * edit dialog, changing status or deleting asks for confirmation first.
 */
export function TrainsView({ initialTrains, initialError }: TrainsViewProps) {
  const router = useRouter()

  const [editingTrain, setEditingTrain] = useState<Train | null>(null)
  const [pendingStatusChange, setPendingStatusChange] =
    useState<PendingStatusChange | null>(null)
  const [deletingTrain, setDeletingTrain] = useState<Train | null>(null)
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const trains = initialTrains
  const error = initialError

  function retry() {
    router.refresh()
  }

  /** Picking a status in the dropdown only asks for confirmation first. */
  function handleStatusChange(id: string, status: TrainStatus) {
    const train = trains.find((item) => item._id === id)
    if (!train || train.status === status) return

    setPendingStatusChange({
      id,
      number: train.number,
      name: train.name,
      from: train.status,
      to: status,
    })
  }

  /** Save the confirmed status change, then refresh the list. */
  async function confirmStatusChange() {
    if (!pendingStatusChange) return

    setSavingStatusId(pendingStatusChange.id)

    try {
      await updateTrain(pendingStatusChange.id, {
        status: pendingStatusChange.to,
      })
      toast.success(
        `Train ${pendingStatusChange.number} is now ${pendingStatusChange.to}.`
      )
      router.refresh()
      setPendingStatusChange(null)
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not update status. Try again."
      toast.error(message)
    } finally {
      setSavingStatusId(null)
    }
  }

  /** Delete the confirmed train, then refresh the list. */
  async function confirmDelete() {
    if (!deletingTrain) return

    setDeleting(true)

    try {
      await deleteTrain(deletingTrain._id)
      toast.success(`Train ${deletingTrain.number} deleted.`)
      router.refresh()
      setDeletingTrain(null)
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not delete the train. Try again."
      toast.error(message)
    } finally {
      setDeleting(false)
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
            <>
              <div className="hidden xl:block">
                <TrainsTable
                  trains={trains}
                  onEdit={setEditingTrain}
                  onDelete={setDeletingTrain}
                  onStatusChange={handleStatusChange}
                  savingStatusId={savingStatusId}
                />
              </div>
              <div className="xl:hidden">
                <TrainsMobileList
                  trains={trains}
                  onEdit={setEditingTrain}
                  onDelete={setDeletingTrain}
                  onStatusChange={handleStatusChange}
                  savingStatusId={savingStatusId}
                />
              </div>
            </>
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

      <ConfirmDialog
        open={pendingStatusChange !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStatusChange(null)
        }}
        title="Change status?"
        description={
          pendingStatusChange ? (
            <>
              Are you sure you want to change{" "}
              <span className="font-semibold text-foreground">
                {pendingStatusChange.name}
              </span>
              &apos;s status from{" "}
              <span className="font-semibold text-foreground">
                {trainStatusLabels[pendingStatusChange.from]}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-foreground">
                {trainStatusLabels[pendingStatusChange.to]}
              </span>
              ?
            </>
          ) : null
        }
        confirmLabel="Yes, change status"
        saving={savingStatusId !== null}
        onConfirm={confirmStatusChange}
      />

      <ConfirmDialog
        open={deletingTrain !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingTrain(null)
        }}
        title="Delete train?"
        description={
          deletingTrain ? (
            <>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deletingTrain.name}
              </span>{" "}
              (
              <span className="font-semibold text-foreground">
                {deletingTrain.number}
              </span>
              )? This cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete"
        destructive
        saving={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
