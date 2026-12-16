import { RotateCcw, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { USER_ROLE_OPTIONS, USER_STATUS_OPTIONS } from "@/config/users"
import type { UserFilters, UserRole, UserStatus } from "@/lib/users/types"

const roleItems: { value: UserRole | "all"; label: string }[] = [
  { value: "all", label: "All roles" },
  ...USER_ROLE_OPTIONS.map(({ value, label }) => ({ value, label })),
]

const statusItems: { value: UserStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...USER_STATUS_OPTIONS.map(({ value, label }) => ({ value, label })),
]

type UsersToolbarProps = {
  search: string
  filters: UserFilters
  loading: boolean
  hasFilters: boolean
  summary: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  onClearSearch: () => void
  onClearFilters: () => void
  onRoleChange: (role: UserRole | "all") => void
  onStatusChange: (status: UserStatus | "all") => void
}

export function UsersToolbar({
  search,
  filters,
  loading,
  hasFilters,
  summary,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onClearFilters,
  onRoleChange,
  onStatusChange,
}: UsersToolbarProps) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          onSearchSubmit()
        }}
        className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <div className="relative w-full sm:w-72">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="user-search"
            name="q"
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search email or name…"
            aria-label="Search users by email or name"
            className="h-9 pr-8 pl-8"
          />
          {search ? (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none">
            <span className="shrink-0 font-label text-label-sm text-muted-foreground">
              Role
            </span>
            <Select
              items={roleItems}
              value={filters.role}
              onValueChange={(value) => {
                if (value) onRoleChange(value)
              }}
            >
              <SelectTrigger
                aria-label="Filter by role"
                className="h-9 w-full min-w-0 flex-1 bg-surface sm:w-36 sm:flex-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roleItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none">
            <span className="shrink-0 font-label text-label-sm text-muted-foreground">
              Status
            </span>
            <Select
              items={statusItems}
              value={filters.status}
              onValueChange={(value) => {
                if (value) onStatusChange(value)
              }}
            >
              <SelectTrigger
                aria-label="Filter by status"
                className="h-9 w-full min-w-0 flex-1 bg-surface sm:w-44 sm:flex-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" size="lg" disabled={loading}>
            <Search aria-hidden="true" />
            Search
          </Button>

          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={onClearFilters}
              disabled={loading}
            >
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </form>

      <p
        aria-live="polite"
        className="font-label text-label-sm text-muted-foreground"
      >
        {loading ? "Loading users…" : summary}
      </p>
    </div>
  )
}
