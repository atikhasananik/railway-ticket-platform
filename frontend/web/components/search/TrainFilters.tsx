"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  PRICE_RANGES,
  TIME_BUCKETS,
  toggleValue,
  type TrainFilters,
  type TrainPriceRange,
  type TrainTimeBucket,
} from "@/lib/search/filters"

type TrainFiltersProps = {
  filters: TrainFilters
  onChange: (filters: TrainFilters) => void
  onClear: () => void
  /** Travel classes present in the loaded trains. */
  availableClasses: string[]
  hasActive: boolean
}

function CheckRow({
  id,
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  id: string
  label: string
  hint?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-2"
    >
      <span className="flex items-center gap-2">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => onCheckedChange(Boolean(value))}
        />
        <span className="font-label text-label-md text-foreground">
          {label}
        </span>
      </span>
      {hint ? (
        <span className="font-label text-label-sm text-muted-foreground tabular-nums">
          {hint}
        </span>
      ) : null}
    </label>
  )
}

function FilterGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <fieldset className="flex flex-col gap-3 py-5 first:pt-5">
      <legend className="mb-1 font-label text-label-lg text-foreground">
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

/** Reusable P-02 filter rail (shadcn). No backend calls; parent applies it. */
export function TrainFilters({
  filters,
  onChange,
  onClear,
  availableClasses,
  hasActive,
}: TrainFiltersProps) {
  function update(patch: Partial<TrainFilters>) {
    onChange({ ...filters, ...patch })
  }

  return (
    <Card className="gap-0 shadow-none lg:sticky lg:top-24">
      <CardHeader className="border-b py-4">
        <CardTitle className="font-title text-title-md text-foreground">
          Filters
        </CardTitle>
        <CardAction>
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={onClear}
            disabled={!hasActive}
            className="h-auto px-0 font-label text-label-lg text-primary"
          >
            Clear all
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col px-5 pb-5">
        <FilterGroup title="Route">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-origin"
              className="font-label text-label-md text-muted-foreground"
            >
              Origin
            </label>
            <Input
              id="filter-origin"
              value={filters.origin}
              onChange={(event) => update({ origin: event.target.value })}
              placeholder="Any origin"
              className="h-9"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-destination"
              className="font-label text-label-md text-muted-foreground"
            >
              Destination
            </label>
            <Input
              id="filter-destination"
              value={filters.destination}
              onChange={(event) => update({ destination: event.target.value })}
              placeholder="Any destination"
              className="h-9"
            />
          </div>
        </FilterGroup>

        <Separator />

        <FilterGroup title="Departure time">
          {TIME_BUCKETS.map((bucket) => (
            <CheckRow
              key={bucket.value}
              id={`departure-${bucket.value}`}
              label={bucket.label}
              hint={bucket.range}
              checked={filters.departureBuckets.includes(bucket.value)}
              onCheckedChange={() =>
                update({
                  departureBuckets: toggleValue(
                    filters.departureBuckets,
                    bucket.value as TrainTimeBucket
                  ),
                })
              }
            />
          ))}
        </FilterGroup>

        <Separator />

        <FilterGroup title="Arrival time">
          {TIME_BUCKETS.map((bucket) => (
            <CheckRow
              key={bucket.value}
              id={`arrival-${bucket.value}`}
              label={bucket.label}
              hint={bucket.range}
              checked={filters.arrivalBuckets.includes(bucket.value)}
              onCheckedChange={() =>
                update({
                  arrivalBuckets: toggleValue(
                    filters.arrivalBuckets,
                    bucket.value as TrainTimeBucket
                  ),
                })
              }
            />
          ))}
        </FilterGroup>

        <Separator />

        <FilterGroup title="Travel class">
          {availableClasses.length === 0 ? (
            <span className="font-label text-label-sm text-muted-foreground">
              No class data
            </span>
          ) : (
            availableClasses.map((code) => (
              <CheckRow
                key={code}
                id={`class-${code}`}
                label={code}
                checked={filters.classes.includes(code)}
                onCheckedChange={() =>
                  update({ classes: toggleValue(filters.classes, code) })
                }
              />
            ))
          )}
        </FilterGroup>

        <Separator />

        <FilterGroup title="Price range">
          {PRICE_RANGES.map((range) => (
            <CheckRow
              key={range.value}
              id={`price-${range.value}`}
              label={range.label}
              checked={filters.priceRanges.includes(range.value)}
              onCheckedChange={() =>
                update({
                  priceRanges: toggleValue(
                    filters.priceRanges,
                    range.value as TrainPriceRange
                  ),
                })
              }
            />
          ))}
        </FilterGroup>
      </CardContent>
    </Card>
  )
}
