"use client"

import { ChevronDown, Loader2, ShieldCheck } from "lucide-react"
import { useRef, useState } from "react"

import {
  UsersEmptyState,
  UsersErrorState,
  UsersTableSkeleton,
} from "@/components/dashboard/users/UsersStates"
import { UsersMobileList } from "@/components/dashboard/users/UsersMobileList"
import { UsersTable } from "@/components/dashboard/users/UsersTable"
import { UsersToolbar } from "@/components/dashboard/users/UsersToolbar"
import {
  UserChangeDialog,
  type UserChange,
} from "@/components/dashboard/users/UserChangeDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { fetchUsersPage, UsersApiError } from "@/lib/users/api"
import {
  emptyUserFilters,
  type AssignableUserStatus,
  type ListedUser,
  type UpdatedUser,
  type UserFilters,
  type UserRole,
  type UsersError,
  type UsersPage,
} from "@/lib/users/types"

type UsersViewProps = {
  initialFilters: UserFilters
  initialPage: UsersPage | null
  initialError: UsersError | null
}

function appendUnique(
  current: ListedUser[],
  incoming: ListedUser[]
): ListedUser[] {
  const seen = new Set(current.map((user) => user.id))
  return [...current, ...incoming.filter((user) => !seen.has(user.id))]
}

function toPageError(error: unknown): UsersError {
  if (error instanceof UsersApiError) {
    return {
      status: error.status,
      title: error.title,
      detail: error.detail,
      code: error.code,
    }
  }

  return {
    status: 0,
    title: "Could not load users",
    detail: "Check your connection and try again.",
  }
}

/**
 * P-39 user directory. The server component supplies the first authorised
 * page; later search, filter, and "load more" requests go through the
 * first-party proxy and are checked again by the backend.
 */
export function UsersView({
  initialFilters,
  initialPage,
  initialError,
}: UsersViewProps) {
  const [filters, setFilters] = useState<UserFilters>(initialFilters)
  const [search, setSearch] = useState(initialFilters.q)
  const [users, setUsers] = useState<ListedUser[]>(initialPage?.users ?? [])
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialPage?.nextCursor ?? null
  )
  const [error, setError] = useState<UsersError | null>(initialError)
  const [loading, setLoading] = useState(false)
  const [change, setChange] = useState<UserChange | null>(null)
  const requestId = useRef(0)

  const hasFilters =
    filters.q !== "" || filters.role !== "all" || filters.status !== "all"
  const summary =
    users.length === 0
      ? "No users to show"
      : `${users.length} ${users.length === 1 ? "user" : "users"} · newest first`

  async function load(
    nextFilters: UserFilters,
    cursor?: string,
    append = false
  ) {
    const id = ++requestId.current
    setLoading(true)
    setError(null)

    try {
      const page = await fetchUsersPage(nextFilters, cursor)
      if (id !== requestId.current) return

      setUsers((current) =>
        append ? appendUnique(current, page.users) : page.users
      )
      setNextCursor(page.nextCursor)
    } catch (caught) {
      if (id !== requestId.current) return

      setError(toPageError(caught))
      if (!append) {
        setUsers([])
        setNextCursor(null)
      }
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }

  function applyFilters(next: UserFilters) {
    setFilters(next)
    setSearch(next.q)
    void load(next)
  }

  function submitSearch() {
    applyFilters({ ...filters, q: search.trim() })
  }

  function clearSearch() {
    setSearch("")
    applyFilters({ ...filters, q: "" })
  }

  function clearAll() {
    applyFilters(emptyUserFilters)
  }

  function loadMore() {
    if (!nextCursor || loading) return
    void load(filters, nextCursor, true)
  }

  function selectRole(user: ListedUser, role: UserRole) {
    if (role === user.role) return
    setChange({ field: "role", user, next: role })
  }

  function selectStatus(user: ListedUser, status: AssignableUserStatus) {
    if (status === user.status) return
    setChange({ field: "status", user, next: status })
  }

  function applyUpdate(updated: UpdatedUser) {
    setUsers((current) =>
      current.map((user) =>
        user.id === updated.id
          ? { ...user, role: updated.role, status: updated.status }
          : user
      )
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
              Users &amp; roles
            </h1>
            <Badge
              variant="outline"
              className="gap-1 border-primary/20 bg-primary/5 font-label text-label-sm text-primary"
            >
              <ShieldCheck aria-hidden="true" />
              Admin only
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl font-body text-body-md text-muted-foreground">
            Every account and the role it holds. New registrations are always
            Passengers; only an Admin can grant Operator or Admin access.
          </p>
        </div>
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-0 py-0">
          <UsersToolbar
            search={search}
            filters={filters}
            loading={loading}
            hasFilters={hasFilters}
            summary={summary}
            onSearchChange={setSearch}
            onSearchSubmit={submitSearch}
            onClearSearch={clearSearch}
            onClearFilters={clearAll}
            onRoleChange={(role) => applyFilters({ ...filters, role })}
            onStatusChange={(status) => applyFilters({ ...filters, status })}
          />
        </CardHeader>

        <CardContent className="p-0">
          {error ? (
            <UsersErrorState error={error} onRetry={() => void load(filters)} />
          ) : loading && users.length === 0 ? (
            <UsersTableSkeleton />
          ) : users.length === 0 ? (
            <UsersEmptyState filtered={hasFilters} onClear={clearAll} />
          ) : (
            <>
              <div className="hidden md:block">
                <UsersTable
                  users={users}
                  loading={loading}
                  onRoleSelect={selectRole}
                  onStatusSelect={selectStatus}
                />
              </div>
              <div className="md:hidden">
                <UsersMobileList
                  users={users}
                  loading={loading}
                  onRoleSelect={selectRole}
                  onStatusSelect={selectStatus}
                />
              </div>
            </>
          )}
        </CardContent>

        {!error && users.length > 0 ? (
          <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
            {nextCursor ? (
              <Button
                variant="outline"
                size="lg"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <ChevronDown aria-hidden="true" />
                )}
                Load more
              </Button>
            ) : (
              <span className="font-label text-label-sm text-muted-foreground">
                End of list
              </span>
            )}
          </div>
        ) : null}
      </Card>

      {change ? (
        <UserChangeDialog
          key={`${change.user.id}:${change.field}:${change.next}`}
          change={change}
          onClose={() => setChange(null)}
          onConfirmed={applyUpdate}
        />
      ) : null}
    </div>
  )
}
