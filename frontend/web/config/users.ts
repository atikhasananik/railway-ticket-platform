import type {
  AssignableUserStatus,
  UserRole,
  UserStatus,
} from "@/lib/users/types"

/** Most privileged last so the list reads as an escalation ladder. */
export const USER_ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "Passenger", label: "Passenger" },
  { value: "Operator", label: "Operator" },
  { value: "Admin", label: "Admin" },
]

export const USER_STATUS_OPTIONS: {
  value: UserStatus
  label: string
}[] = [
  { value: "pendingVerification", label: "Pending verification" },
  { value: "active", label: "Active" },
  { value: "locked", label: "Locked" },
  { value: "disabled", label: "Disabled" },
]

/**
 * Statuses an Admin may set directly. `pendingVerification` is a system state
 * assigned at registration, so it is filterable but not an account action
 * (screen P-39: activate, deactivate, or suspend).
 */
export const USER_STATUS_ACTION_OPTIONS: {
  value: AssignableUserStatus
  label: string
}[] = [
  { value: "active", label: "Active" },
  { value: "locked", label: "Locked" },
  { value: "disabled", label: "Disabled" },
]

export const roleLabels: Record<UserRole, string> = {
  Passenger: "Passenger",
  Operator: "Operator",
  Admin: "Admin",
}

export const statusLabels: Record<UserStatus, string> = {
  pendingVerification: "Pending verification",
  active: "Active",
  locked: "Locked",
  disabled: "Disabled",
}

export const roleBadgeClasses: Record<UserRole, string> = {
  Passenger: "bg-surface-subtle text-foreground",
  Operator: "bg-info-surface text-on-info-surface",
  Admin: "bg-primary/10 text-primary",
}

export const statusBadgeClasses: Record<UserStatus, string> = {
  pendingVerification: "bg-warning-surface text-on-warning-surface",
  active: "bg-success-surface text-on-success-surface",
  locked: "bg-danger-surface text-on-danger-surface",
  disabled: "bg-surface-subtle text-muted-foreground",
}
