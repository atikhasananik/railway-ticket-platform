"use client"

import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"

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
import { roleLabels, statusLabels } from "@/config/users"
import {
  updateUserRole,
  updateUserStatus,
  UsersApiError,
} from "@/lib/users/api"
import type {
  AssignableUserStatus,
  ListedUser,
  UpdatedUser,
  UserRole,
} from "@/lib/users/types"

export type UserChange =
  | { field: "role"; user: ListedUser; next: UserRole }
  | { field: "status"; user: ListedUser; next: AssignableUserStatus }

type UserChangeDialogProps = {
  change: UserChange
  onClose: () => void
  onConfirmed: (user: UpdatedUser) => void
}

/**
 * Confirmation step for a role or status change. The reason is mandatory
 * because every change is written to the append-only audit trail.
 */
export function UserChangeDialog({
  change,
  onClose,
  onConfirmed,
}: UserChangeDialogProps) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isRole = change.field === "role"
  const currentLabel = isRole
    ? roleLabels[change.user.role]
    : statusLabels[change.user.status]
  const nextLabel = isRole ? roleLabels[change.next] : statusLabels[change.next]
  const destructive =
    change.field === "status" &&
    (change.next === "locked" || change.next === "disabled")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = reason.trim()
    if (trimmed.length < 3) {
      setError("Add a short reason (at least 3 characters).")
      return
    }

    setSaving(true)
    setError(null)

    try {
      const response =
        change.field === "role"
          ? await updateUserRole(change.user.id, change.next, trimmed)
          : await updateUserStatus(change.user.id, change.next, trimmed)

      onConfirmed(response.user)
      onClose()
    } catch (caught) {
      setError(
        caught instanceof UsersApiError
          ? caught.detail
          : "Could not save the change. Try again."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isRole ? "Change role" : "Change account status"}
          </DialogTitle>
          <DialogDescription>
            Change{" "}
            <span className="font-semibold text-foreground">
              {change.user.name || change.user.email}
            </span>
            &apos;s {isRole ? "role" : "status"} from{" "}
            <span className="font-semibold text-foreground">
              {currentLabel}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-foreground">{nextLabel}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {change.field === "role" && change.next === "Admin" ? (
            <p className="text-body-sm rounded-lg bg-warning-surface px-3 py-2 font-body text-on-warning-surface">
              Admin access is powerful. This change is recorded in the audit
              trail.
            </p>
          ) : null}

          {change.field === "role" ? (
            <p className="text-body-sm rounded-lg bg-info-surface px-3 py-2 font-body text-on-info-surface">
              Their sessions are revoked, so the new role applies the next time
              they sign in.
            </p>
          ) : null}

          {change.field === "status" && change.next !== "active" ? (
            <p className="text-body-sm rounded-lg bg-danger-surface px-3 py-2 font-body text-on-danger-surface">
              The user is signed out immediately and cannot sign in until their
              status is active again.
            </p>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="user-change-reason"
              className="font-label text-label-sm font-medium text-foreground"
            >
              Reason
            </label>
            <Textarea
              id="user-change-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why is this change being made?"
              maxLength={500}
              rows={3}
              disabled={saving}
              aria-invalid={error ? true : undefined}
            />
            <p className="text-body-sm font-body text-muted-foreground">
              Required and stored in the audit trail.
            </p>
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
              Cancel
            </Button>
            <Button
              type="submit"
              variant={destructive ? "destructive" : "default"}
              disabled={saving}
            >
              {saving ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : null}
              Confirm change
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
