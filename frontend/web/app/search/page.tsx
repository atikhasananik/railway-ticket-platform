import type { Metadata } from "next"

import { SearchSection } from "@/components/search/SearchSection"
import { TrainsList } from "@/components/search/TrainsList"
import {
  filterTrains,
  parseJourneyQuery,
  type SearchParams,
} from "@/lib/search"
import { loadTrainsForSearch } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Search trains — Railway",
  description: "Find train services between two stations for your party size.",
}

type SearchPageProps = {
  searchParams: Promise<SearchParams>
}

/**
 * P-02 search page. One shadcn search section; results are filtered only by
 * `from`, `to`, and `passengers`. No side filter rail.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = parseJourneyQuery(params)

  // All trains loaded once, then filtered by the journey-search fields.
  const trains = await loadTrainsForSearch()
  const visibleTrains = filterTrains(trains, query)

  const from = query?.from.trim()
  const to = query?.to.trim()
  const heading =
    from && to
      ? `Trains from ${from} to ${to}`
      : from
        ? `Trains from ${from}`
        : to
          ? `Trains to ${to}`
          : "Search trains"

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          {heading}
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Find services between two stations for your party size.
        </p>
      </header>

      <SearchSection defaultValues={query ?? undefined} />

      <section aria-label="Search results" className="w-full">
        <TrainsList trains={visibleTrains} />
      </section>
    </div>
  )
}
