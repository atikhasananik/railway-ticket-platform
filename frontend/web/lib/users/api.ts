import { buildUsersQuery } from "./query"
import type { UserFilters, UsersError, UsersPage } from "./types"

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
    const body = (await response.json().catch(() => null)) as ProblemBody | null

    throw new UsersApiError({
      status: response.status,
      title:
        typeof body?.title === "string" ? body.title : "Could not load users",
      detail:
        typeof body?.detail === "string"
          ? body.detail
          : "The user service rejected the request.",
      code: typeof body?.code === "string" ? body.code : undefined,
    })
  }

  return (await response.json()) as UsersPage
}
