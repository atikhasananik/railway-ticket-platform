import { cookies } from "next/headers"

import { buildUsersQuery } from "./query"
import type { UserFilters, UsersError, UsersPage } from "./types"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

type BackendFailure = {
  status?: unknown
  title?: unknown
  detail?: unknown
  code?: unknown
}

export type UsersLoadResult =
  { page: UsersPage; error: null } | { page: null; error: UsersError }

/**
 * Server-side first page load. Forwards the first-party session cookie to the
 * Express API so the response is authorised as the signed-in Admin.
 */
export async function loadUsers(
  filters: UserFilters
): Promise<UsersLoadResult> {
  const cookieStore = await cookies()
  const cookie = cookieStore.toString()

  try {
    const response = await fetch(
      `${backendOrigin}/api/v1/admin/users?${buildUsersQuery(filters)}`,
      {
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
        },
        cache: "no-store",
      }
    )

    const body = (await response.json().catch(() => null)) as
      (BackendFailure & Partial<UsersPage>) | null

    if (!response.ok) {
      return {
        page: null,
        error: {
          status: response.status,
          title:
            typeof body?.title === "string"
              ? body.title
              : "Could not load users",
          detail:
            typeof body?.detail === "string"
              ? body.detail
              : "The user service rejected the request.",
          code: typeof body?.code === "string" ? body.code : undefined,
        },
      }
    }

    if (!body || !Array.isArray(body.users)) {
      return {
        page: null,
        error: {
          status: 502,
          title: "Unexpected response",
          detail: "The user service returned data this page cannot read.",
        },
      }
    }

    return {
      page: {
        users: body.users,
        nextCursor:
          typeof body.nextCursor === "string" ? body.nextCursor : null,
      },
      error: null,
    }
  } catch {
    return {
      page: null,
      error: {
        status: 503,
        title: "User service unavailable",
        detail: "The user service did not respond. Try again in a moment.",
      },
    }
  }
}
