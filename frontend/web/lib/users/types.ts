/** Mirrors the server's public user projection (09 §14.6). */
export const userRoles = ["Passenger", "Operator", "Admin"] as const

export type UserRole = (typeof userRoles)[number]

export const userStatuses = [
  "pendingVerification",
  "active",
  "locked",
  "disabled",
] as const

export type UserStatus = (typeof userStatuses)[number]

/** Statuses an Admin may set; `pendingVerification` is system-owned. */
export const assignableUserStatuses = ["active", "locked", "disabled"] as const

export type AssignableUserStatus = (typeof assignableUserStatuses)[number]

export type ListedUser = {
  id: string
  name: string
  email: string
  phone: string | null
  role: UserRole
  status: UserStatus
  emailVerified: boolean
  createdAt: string | null
  lastLoginAt: string | null
}

export type UsersPage = {
  users: ListedUser[]
  nextCursor: string | null
}

/** Fields returned after a role or status change. */
export type UpdatedUser = {
  id: string
  role: UserRole
  status: UserStatus
}

/** RFC 7807 data reduced to what the page renders. */
export type UsersError = {
  status: number
  title: string
  detail: string
  code?: string
}

/** UI filters. `"all"` is a client-only sentinel and never sent upstream. */
export type UserFilters = {
  q: string
  role: UserRole | "all"
  status: UserStatus | "all"
}

export const emptyUserFilters: UserFilters = {
  q: "",
  role: "all",
  status: "all",
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && userRoles.includes(value as UserRole)
}

export function isUserStatus(value: unknown): value is UserStatus {
  return typeof value === "string" && userStatuses.includes(value as UserStatus)
}

export function isAssignableUserStatus(
  value: unknown
): value is AssignableUserStatus {
  return (
    typeof value === "string" &&
    assignableUserStatuses.includes(value as AssignableUserStatus)
  )
}
