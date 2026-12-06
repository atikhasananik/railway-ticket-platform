import type { Metadata } from "next"

import { SearchSection } from "@/components/search/SearchSection"
import { TrainsExplorer } from "@/components/search/TrainsExplorer"
import { parseJourneyQuery, type SearchParams } from "@/lib/search"
import { loadTrainsForSearch } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Search trains — Railway",
  description:
    "Find train services between two stations on a date with a clear journey search.",
}

type SearchPageProps = {
  searchParams: Promise<SearchParams>
}

/**
 * P-02 search page. Reusable shadcn search section + P-02 filter rail; all
 * trains are loaded once, filtering/sorting is applied client-side.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = parseJourneyQuery(params)

  // All trains loaded; filtering happens in `TrainsExplorer`.
  const trains = await loadTrainsForSearch()

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Search trains
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Find services between two stations on a date. Filter and sort the
          loaded trains on the left.
        </p>
      </div>

      <SearchSection defaultValues={query ?? undefined} />

      <section aria-label="Search results" className="w-full">
        <TrainsExplorer
          key={`${query?.from ?? ""}|${query?.to ?? ""}`}
          trains={trains}
          initialQuery={query}
        />
      </section>
    </div>
  )
}
