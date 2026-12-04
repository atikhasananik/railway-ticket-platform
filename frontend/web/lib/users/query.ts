import {
  emptyUserFilters,
  isUserRole,
  isUserStatus,
  type UserFilters,
} from "./types"

export const USERS_PAGE_SIZE = 20

type SearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/** Coerces URL search params into the three supported UI filters. */
export function parseUserFilters(params: SearchParams): UserFilters {
  const role = firstValue(params.role)
  const status = firstValue(params.status)

  return {
    q: (firstValue(params.q) ?? "").trim().slice(0, 254),
    role: isUserRole(role) ? role : emptyUserFilters.role,
    status: isUserStatus(status) ? status : emptyUserFilters.status,
  }
}

/**
 * Builds the backend query string shared by the server page and the client
 * proxy. Empty filters are omitted so the API keeps its documented defaults.
 */
export function buildUsersQuery(
  filters: UserFilters,
  cursor?: string,
  limit = USERS_PAGE_SIZE
): string {
  const params = new URLSearchParams()

  if (filters.q) params.set("q", filters.q)
  if (filters.role !== "all") params.set("role", filters.role)
  if (filters.status !== "all") params.set("status", filters.status)
  params.set("limit", String(limit))
  if (cursor) params.set("cursor", cursor)

  return params.toString()
}
