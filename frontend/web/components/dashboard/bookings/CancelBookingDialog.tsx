"use client"

import {
  Ban,
  CircleCheck,
  Clock3,
  Info,
  Loader2,
  RotateCcw,
  TriangleAlert,
} from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { cancelBooking, fetchCancellationPreview } from "@/lib/bookings/api"
import type {
  CancelBookingOutcome,
  CancelBookingResult,
  CancellationPreview,
  ListedBooking,
  RefundState,
} from "@/lib/bookings/types"
import { formatTravelDate } from "@/lib/dashboard/format"
import { formatMoneyMinor } from "@/lib/seats/format"
import { cn } from "@/lib/utils"

type CancelBookingDialogProps = {
  booking: ListedBooking
  role: "Admin" | "Operator"
  onClose: () => void
  /** Fires once the cancellation succeeded so the list can replace its row. */
  onCancelled: (result: CancelBookingResult) => void
}

const refundTone: Record<RefundState, string> = {
  Completed: "bg-success-surface text-on-success-surface",
  Processing: "bg-warning-surface text-on-warning-surface",
  Failed: "bg-danger-surface text-on-danger-surface",
  Skipped: "bg-surface-subtle text-muted-foreground",
}

function RefundBadge({ state }: { state: RefundState }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-label text-label-sm",
        refundTone[state]
      )}
    >
      {state === "Skipped" ? "No refund due" : state}
    </Badge>
  )
}

const outcomeCopy: Record<
  CancelBookingOutcome,
  { title: string; description: string; tone: string; icon: typeof Ban }
> = {
  cancelled: {
    title: "Booking cancelled and refunded",
    description: "The money went back to the original payment method.",
    tone: "bg-success-surface text-on-success-surface",
    icon: CircleCheck,
  },
  cancelled_refund_processing: {
    title: "Booking cancelled; refund processing",
    description: "SSLCommerz accepted the refund and is still completing it.",
    tone: "bg-warning-surface text-on-warning-surface",
    icon: Clock3,
  },
  cancelled_refund_failed: {
    title: "Booking cancelled; refund failed",
    description: "No money was returned yet.",
    tone: "bg-danger-surface text-on-danger-surface",
    icon: TriangleAlert,
  },
  cancelled_without_refund: {
    title: "Booking cancelled",
    description: "There was no captured payment to return.",
    tone: "bg-surface-subtle text-muted-foreground",
    icon: Info,
  },
}

/**
 * Confirms one staff cancellation (P-25, 09 §11.3).
 *
 * The dialog reads the server preview first, because FR-46/FR-47 require the
 * refund rule and amount to be visible before anyone confirms. Only an Admin
 * ever sees an amount: an Operator response omits `amountMinor` and
 * `totalMinor`, so the copy falls back to the rule and destination instead.
 */
export function CancelBookingDialog({
  booking,
  role,
  onClose,
  onCancelled,
}: CancelBookingDialogProps) {
  // The preview is re-read when staff retry after a network error.
  const [attempt, setAttempt] = useState(0)
  const [preview, setPreview] = useState<CancellationPreview | null>(null)
  const [loadingPreview, setLoadingPreview] = useState(true)
  const [previewError, setPreviewError] = useState<string | null>(null)

  const [reason, setReason] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<CancelBookingResult | null>(null)

  useEffect(() => {
    let active = true

    fetchCancellationPreview(booking.reference)
      .then((loaded) => {
        if (active) setPreview(loaded.cancellation)
      })
      .catch((caught: unknown) => {
        if (!active) return
        setPreviewError(
          caught instanceof Error
            ? caught.message
            : "Could not check this cancellation. Try again."
        )
      })
      .finally(() => {
        if (active) setLoadingPreview(false)
      })

    return () => {
      active = false
    }
  }, [booking.reference, attempt])

  /** The retry button owns the reset; the effect only starts the request. */
  function retryPreview() {
    setLoadingPreview(true)
    setPreview(null)
    setPreviewError(null)
    setAttempt((current) => current + 1)
  }

  const eligible = preview?.eligible === true
  const trimmedReason = reason.trim()
  const reasonError =
    submitted && trimmedReason.length < 5
      ? "Give a reason of at least 5 characters."
      : null

  // The server strips the amount key for an Operator; guard on the role too so
  // a response shape change can never leak a number into this view.
  const refundAmount =
    role === "Admin" ? formatMoneyMinor(preview?.refund.amountMinor) : null
  const cancelledAmount =
    role === "Admin" ? formatMoneyMinor(result?.refund.amountMinor) : null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError(null)

    if (trimmedReason.length < 5) return

    setSaving(true)

    try {
      const cancelled = await cancelBooking(booking.reference, trimmedReason)
      setResult(cancelled)
      onCancelled(cancelled)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not cancel the booking. Try again."
      )
    } finally {
      setSaving(false)
    }
  }

  // The dialog stays open after success so the refund outcome is readable
  // instead of disappearing with the closing row.
  if (result) {
    const outcome = outcomeCopy[result.outcome]
    const OutcomeIcon = outcome.icon

    return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{outcome.title}</DialogTitle>
            <DialogDescription>
              {booking.reference} · {booking.train.name} ·{" "}
              {formatTravelDate(booking.travelDate)}
            </DialogDescription>
          </DialogHeader>

          <div
            className={cn(
              "flex items-start gap-2 rounded-lg px-3 py-3",
              outcome.tone
            )}
          >
            <OutcomeIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <div className="flex flex-col gap-1">
              <p className="font-label text-label-md font-semibold">
                {outcome.description}
              </p>
              <p className="text-body-sm font-body">{result.refund.detail}</p>
            </div>
          </div>

          <dl className="flex flex-col gap-2 rounded-lg border border-border px-3 py-3 font-label text-label-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Booking state</dt>
              <dd className="font-semibold text-foreground">
                {result.booking.state}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Refund</dt>
              <dd>
                <RefundBadge state={result.refund.state} />
              </dd>
            </div>
            {cancelledAmount ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {cancelledAmount}
                </dd>
              </div>
            ) : null}
          </dl>

          <p className="text-body-sm font-body text-muted-foreground">
            {result.refund.destination}
            {result.refund.state === "Failed"
              ? " The refund record is kept as Failed so staff can retry it manually."
              : null}
          </p>

          <DialogFooter>
            <Button type="button" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cancel booking {booking.reference}</DialogTitle>
          <DialogDescription>
            {booking.train.name} · {formatTravelDate(booking.travelDate)} ·{" "}
            {booking.purchaser.name ?? booking.purchaser.email}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          {loadingPreview ? (
            <div className="flex items-center gap-2 rounded-lg bg-surface-subtle px-3 py-6 font-label text-label-sm text-muted-foreground">
              <Loader2 aria-hidden="true" className="animate-spin" />
              Checking what cancelling will do…
            </div>
          ) : previewError ? (
            <div className="flex flex-col gap-3 rounded-lg bg-danger-surface px-3 py-3">
              <p
                role="alert"
                className="text-body-sm font-body text-on-danger-surface"
              >
                {previewError}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retryPreview}
              >
                <RotateCcw aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : preview ? (
            <div className="flex flex-col gap-3">
              <div
                className={cn(
                  "flex items-start gap-2 rounded-lg px-3 py-2.5",
                  preview.eligible
                    ? "bg-success-surface text-on-success-surface"
                    : "bg-warning-surface text-on-warning-surface"
                )}
              >
                {preview.eligible ? (
                  <CircleCheck
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                ) : (
                  <TriangleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                )}
                <p className="text-body-sm font-body">{preview.detail}</p>
              </div>

              {preview.eligible ? (
                <div className="flex flex-col gap-2 rounded-lg border border-border px-3 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-label text-label-sm font-semibold text-foreground">
                      Automatic refund
                    </span>
                    <Badge
                      variant="outline"
                      className="font-label text-label-sm"
                    >
                      {preview.refund.policyVersion}
                    </Badge>
                  </div>

                  {preview.refund.applicable ? (
                    <>
                      <p className="font-label text-label-md font-semibold text-foreground">
                        {refundAmount
                          ? `${refundAmount} will be returned`
                          : "The captured amount will be returned"}
                      </p>
                      <p className="text-body-sm font-body text-muted-foreground">
                        {preview.refund.policy}
                      </p>
                    </>
                  ) : (
                    <p className="text-body-sm font-body text-muted-foreground">
                      {preview.refund.detail}
                    </p>
                  )}

                  <p className="text-body-sm font-body text-muted-foreground">
                    {preview.refund.destination}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cancel-reason"
              className="font-label text-label-sm font-semibold text-foreground"
            >
              Reason for cancellation
            </label>
            <Textarea
              id="cancel-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Explain why this booking is being cancelled."
              aria-invalid={reasonError ? true : undefined}
              aria-describedby="cancel-reason-help"
              disabled={saving || !eligible}
            />
            <div className="flex items-start justify-between gap-3 font-label text-label-sm text-muted-foreground">
              <span id="cancel-reason-help">
                At least 5 characters. The reason is kept in the audit log.
              </span>
              <span className="shrink-0 tabular-nums">{reason.length}/500</span>
            </div>
            {reasonError ? (
              <p
                role="alert"
                className="font-label text-label-sm text-destructive"
              >
                {reasonError}
              </p>
            ) : null}
          </div>

          {error ? (
            <p
              role="alert"
              className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface"
            >
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Keep booking
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={saving || loadingPreview || !eligible}
            >
              {saving ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <Ban aria-hidden="true" />
              )}
              {saving ? "Cancelling…" : "Cancel booking"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
