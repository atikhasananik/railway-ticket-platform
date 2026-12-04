import type { Metadata } from "next"

import { UsersView } from "@/components/dashboard/users/UsersView"
import { parseUserFilters } from "@/lib/users/query"
import { loadUsers } from "@/lib/users/server"

export const metadata: Metadata = {
  title: "Users & roles — Railway",
  description: "Back-office user directory, role, status, and account history.",
}

type UsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * P-39 users and roles. The first page is fetched on the server with the
 * caller's session cookie; the client component owns search, filters, and
 * cursor pagination from there.
 */
export default async function UsersPage({ searchParams }: UsersPageProps) {
  const params = await searchParams
  const filters = parseUserFilters(params)
  const result = await loadUsers(filters)

  return (
    <UsersView
      initialFilters={filters}
      initialPage={result.page}
      initialError={result.error}
    />
  )
}
