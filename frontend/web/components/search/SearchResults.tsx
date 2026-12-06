import { SearchX } from "lucide-react"

import type { JourneyQuery } from "@/lib/search"

type SearchResultsProps = {
  /** The submitted search, or `null` when nothing has been searched yet. */
  query: JourneyQuery | null
}

/**
 * Results area. Honest empty state for now: no journey-search backend is
 * connected, so no results are invented.
 */
export function SearchResults({ query }: SearchResultsProps) {
  return (
    <section aria-labelledby="search-results-heading" className="w-full">
      <div className="flex flex-col gap-3">
        <h2
          id="search-results-heading"
          className="font-headline text-headline-sm text-foreground"
        >
          {query
            ? `${query.from || "?"} → ${query.to || "?"}`
            : "Search results"}
        </h2>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground">
            <SearchX aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="font-title text-title-md text-foreground">
              {query ? "No trains found" : "Search to see trains"}
            </p>
            <p className="mt-1 max-w-sm font-body text-body-md text-muted-foreground">
              {query
                ? "No services match this journey right now. Try different stations or a different date."
                : "Enter origin, destination, and date above to look for services."}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
