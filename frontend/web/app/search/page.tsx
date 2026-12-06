import type { Metadata } from "next"

import { SearchSection } from "@/components/search/SearchSection"
import { SearchResults } from "@/components/search/SearchResults"
import { parseJourneyQuery, type SearchParams } from "@/lib/search"

export const metadata: Metadata = {
  title: "Search trains — Railway",
  description:
    "Find train services between two stations on a date with a clear journey search.",
}

type SearchPageProps = {
  searchParams: Promise<SearchParams>
}

/**
 * P-02 search results page. Contains a reusable shadcn search section; reads
 * the submitted query. No journey-search backend is wired (see docs).
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = parseJourneyQuery(params)

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
          Search trains
        </h1>
        <p className="max-w-2xl font-body text-body-md text-muted-foreground">
          Find services between two stations on a date.
        </p>
      </div>

      <SearchSection defaultValues={query ?? undefined} />
      <SearchResults query={query} />
    </div>
  )
}
