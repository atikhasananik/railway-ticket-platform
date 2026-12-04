import { buildUsersQuery } from "./query"
import type {
  AssignableUserStatus,
  UserFilters,
  UserMutationResponse,
  UserRole,
  UsersError,
  UsersPage,
} from "./types"

type ProblemBody = {
  title?: unknown
  detail?: unknown
  code?: unknown
}

/**
 * Browser-side error carrying the RFC 7807 fields the page shows. Throwing a
 * typed error keeps the fetch edge (this file) separate from presentation.
 */
export class UsersApiError extends Error {
  status: number
  title: string
  detail: string
  code?: string

  constructor(error: UsersError) {
    super(error.detail)
    this.name = "UsersApiError"
    this.status = error.status
    this.title = error.title
    this.detail = error.detail
    this.code = error.code
  }
}

async function parseProblem(
  response: Response,
  fallback: { title: string; detail: string }
): Promise<UsersApiError> {
  const body = (await response.json().catch(() => null)) as ProblemBody | null

  return new UsersApiError({
    status: response.status,
    title: typeof body?.title === "string" ? body.title : fallback.title,
    detail: typeof body?.detail === "string" ? body.detail : fallback.detail,
    code: typeof body?.code === "string" ? body.code : undefined,
  })
}

async function requestJson<T>(
  input: string,
  init: RequestInit,
  fallback: { title: string; detail: string }
): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    throw await parseProblem(response, fallback)
  }

  return (await response.json()) as T
}

export function fetchUsersPage(
  filters: UserFilters,
  cursor?: string
): Promise<UsersPage> {
  return requestJson<UsersPage>(
    `/api/v1/admin/users?${buildUsersQuery(filters, cursor)}`,
    {
      headers: { accept: "application/json" },
      cache: "no-store",
    },
    {
      title: "Could not load users",
      detail: "The user service rejected the request.",
    }
  )
}

export function updateUserRole(
  userId: string,
  role: UserRole,
  reason: string
): Promise<UserMutationResponse> {
  return requestJson<UserMutationResponse>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ role, reason }),
      cache: "no-store",
    },
    {
      title: "Could not change role",
      detail: "The role change was rejected.",
    }
  )
}

export function updateUserStatus(
  userId: string,
  status: AssignableUserStatus,
  reason: string
): Promise<UserMutationResponse> {
  return requestJson<UserMutationResponse>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: "PATCH",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ status, reason }),
      cache: "no-store",
    },
    {
      title: "Could not change status",
      detail: "The status change was rejected.",
    }
  )
}
