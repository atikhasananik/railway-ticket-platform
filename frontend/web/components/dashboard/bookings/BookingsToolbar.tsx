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
import { BOOKING_STATE_OPTIONS } from "@/config/bookings"
import {
  isBookingState,
  type BookingFilters,
  type BookingState,
} from "@/lib/bookings/types"

const stateItems: { value: BookingState | "all"; label: string }[] = [
  { value: "all", label: "All states" },
  ...BOOKING_STATE_OPTIONS,
]

type BookingsToolbarProps = {
  search: string
  filters: BookingFilters
  loading: boolean
  hasFilters: boolean
  summary: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  onClearSearch: () => void
  onClearFilters: () => void
  onStateChange: (state: BookingState | "all") => void
  onFromChange: (from: string) => void
  onToChange: (to: string) => void
}

export function BookingsToolbar({
  search,
  filters,
  loading,
  hasFilters,
  summary,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onClearFilters,
  onStateChange,
  onFromChange,
  onToChange,
}: BookingsToolbarProps) {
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
        <div className="relative w-full sm:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="booking-search"
            name="q"
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search reference or email…"
            aria-label="Search bookings by reference or purchaser email"
            autoComplete="off"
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

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
            <span className="shrink-0 font-label text-label-sm text-muted-foreground">
              State
            </span>
            <Select
              items={stateItems}
              value={filters.state}
              onValueChange={(value) => {
                if (value === "all" || isBookingState(value)) {
                  onStateChange(value)
                }
              }}
            >
              <SelectTrigger
                aria-label="Filter by booking state"
                className="h-9 w-full min-w-0 flex-1 bg-surface sm:w-44 sm:flex-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stateItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
            <span className="shrink-0 font-label text-label-sm text-muted-foreground">
              Travel date
            </span>
            <div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
              <Input
                id="booking-travel-from"
                type="date"
                value={filters.from}
                max={filters.to || undefined}
                onChange={(event) => onFromChange(event.target.value)}
                aria-label="Travel date from"
                className="h-9 min-w-0 flex-1 bg-surface sm:w-[9.75rem] sm:flex-none"
              />
              <span aria-hidden="true" className="text-muted-foreground">
                –
              </span>
              <Input
                id="booking-travel-to"
                type="date"
                value={filters.to}
                min={filters.from || undefined}
                onChange={(event) => onToChange(event.target.value)}
                aria-label="Travel date to"
                className="h-9 min-w-0 flex-1 bg-surface sm:w-[9.75rem] sm:flex-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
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
        </div>
      </form>

      <p
        aria-live="polite"
        className="font-label text-label-sm text-muted-foreground"
      >
        {loading ? "Loading bookings…" : summary}
      </p>
    </div>
  )
}
