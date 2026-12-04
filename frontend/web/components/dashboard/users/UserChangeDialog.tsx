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
import { roleLabels, statusLabels } from "@/config/users"
import { updateUserRole, updateUserStatus } from "@/lib/users/api"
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

/** Simple confirmation before a role or status change is saved. */
export function UserChangeDialog({
  change,
  onClose,
  onConfirmed,
}: UserChangeDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isRole = change.field === "role"
  const currentLabel = isRole
    ? roleLabels[change.user.role]
    : statusLabels[change.user.status]
  const nextLabel = isRole ? roleLabels[change.next] : statusLabels[change.next]
  const destructive = change.field === "status" && change.next !== "active"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const user = isRole
        ? await updateUserRole(change.user.id, change.next)
        : await updateUserStatus(change.user.id, change.next)

      onConfirmed(user)
      onClose()
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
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
            {isRole ? "Change role?" : "Change status?"}
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to change{" "}
            <span className="font-semibold text-foreground">
              {change.user.name || change.user.email}
            </span>
            &apos;s {isRole ? "role" : "status"} from{" "}
            <span className="font-semibold text-foreground">
              {currentLabel}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-foreground">{nextLabel}</span>?
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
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
              Yes, change {isRole ? "role" : "status"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
