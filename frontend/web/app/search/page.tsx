import type { Metadata } from "next"

import { SearchSection } from "@/components/search/SearchSection"
import { TrainsList } from "@/components/search/TrainsList"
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
 * P-02 search page. Contains a reusable shadcn search section and lists all
 * trains. Journey filtering is not wired yet; the query is read and kept.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = parseJourneyQuery(params)

  // No filtering applied yet — show every train.
  const trains = await loadTrainsForSearch()

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Search trains
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Find services between two stations on a date. All trains are listed;
          filtering comes next.
        </p>
      </div>

      <SearchSection defaultValues={query ?? undefined} />

      <section aria-labelledby="trains-list-heading" className="w-full">
        <h2
          id="trains-list-heading"
          className="mb-4 font-headline text-headline-sm text-foreground"
        >
          {query?.from && query?.to
            ? `Trains from ${query.from} to ${query.to}`
            : "All trains"}
          {trains.length > 0 ? ` (${trains.length})` : ""}
        </h2>
        <TrainsList trains={trains} />
      </section>
    </div>
  )
}
