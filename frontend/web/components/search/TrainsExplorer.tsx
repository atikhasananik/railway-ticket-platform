"use client"

import { useMemo, useState } from "react"

import { TrainFilters } from "@/components/search/TrainFilters"
import { TrainsList } from "@/components/search/TrainsList"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  applyTrainFilters,
  availableClasses,
  defaultTrainFilters,
  defaultTrainSort,
  isFiltersActive,
  SORT_OPTIONS,
  type TrainFilters as TrainFiltersState,
  type TrainSort,
} from "@/lib/search/filters"
import type { JourneyQuery } from "@/lib/search"
import type { Train } from "@/lib/trains/types"

type TrainsExplorerProps = {
  trains: Train[]
  /** Submitted journey query, used to pre-fill origin/destination. */
  initialQuery?: JourneyQuery | null
}

/**
 * Reusable P-02 search results. Owns filter + sort state, applies pure
 * filtering to the already-loaded trains, renders the filter rail + list.
 */
export function TrainsExplorer({ trains, initialQuery }: TrainsExplorerProps) {
  const [filters, setFilters] = useState<TrainFiltersState>(() => ({
    ...defaultTrainFilters,
    origin: initialQuery?.from ?? "",
    destination: initialQuery?.to ?? "",
  }))
  const [sort, setSort] = useState<TrainSort>(defaultTrainSort)

  const classes = useMemo(() => availableClasses(trains), [trains])
  const visible = useMemo(
    () => applyTrainFilters(trains, filters, sort),
    [trains, filters, sort]
  )

  function clearAll() {
    setFilters({ ...defaultTrainFilters })
  }

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[280px_1fr]">
      <TrainFilters
        filters={filters}
        onChange={setFilters}
        onClear={clearAll}
        availableClasses={classes}
        hasActive={isFiltersActive(filters)}
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-md text-foreground tabular-nums">
              {visible.length} {visible.length === 1 ? "train" : "trains"}
            </span>
            <span className="font-label text-label-sm text-muted-foreground">
              Seats are confirmed when you reserve.
            </span>
          </div>

          <label className="flex items-center gap-2">
            <span className="font-label text-label-md text-muted-foreground">
              Sort by
            </span>
            <Select
              items={SORT_OPTIONS}
              value={sort}
              onValueChange={(value) => {
                if (value) setSort(value as TrainSort)
              }}
            >
              <SelectTrigger aria-label="Sort trains by" className="h-9 w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>

        <TrainsList trains={visible} />
      </div>
    </div>
  )
}
