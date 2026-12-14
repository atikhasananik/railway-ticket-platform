/**
 * The API, reached through this app's same-origin proxy
 * (`app/api/v1/[...path]/route.ts`). The session cookie is first-party, so the
 * browser sends it without any cross-origin configuration.
 */

import { buildUsersQuery } from "./query"
import type {
  AssignableUserStatus,
  UpdatedUser,
  UserFilters,
  UserRole,
  UsersPage,
} from "./types"

/** Reads the error message from an RFC 7807 response. */
async function errorMessage(response: Response, fallback: string) {
  const body = await response.json().catch(() => null)
  return typeof body?.detail === "string" ? body.detail : fallback
}

export async function fetchUsersPage(
  filters: UserFilters,
  cursor?: string
): Promise<UsersPage> {
  const response = await fetch(
    `/api/v1/admin/users?${buildUsersQuery(filters, cursor)}`,
    {
      headers: { accept: "application/json" },
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not load users."))
  }

  return response.json()
}

/** Sends a role or status change to the Express API. */
async function updateUser(
  userId: string,
  field: "role" | "status",
  value: string
): Promise<UpdatedUser> {
  const response = await fetch(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/${field}`,
    {
      method: "PATCH",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ [field]: value }),
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Could not save the change."))
  }

  const data = (await response.json()) as { user: UpdatedUser }
  return data.user
}

export function updateUserRole(userId: string, role: UserRole) {
  return updateUser(userId, "role", role)
}

export function updateUserStatus(userId: string, status: AssignableUserStatus) {
  return updateUser(userId, "status", status)
}
