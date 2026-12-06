import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { JourneySearchForm } from "@/components/search/JourneySearchForm"
import type { JourneyQuery } from "@/lib/search"

type SearchSectionProps = {
  /** Pre-fill the form with the current search. */
  defaultValues?: Partial<JourneyQuery>
}

/** Reusable "search section": heading + the journey search form. */
export function SearchSection({ defaultValues }: SearchSectionProps) {
  return (
    <section aria-labelledby="search-section-heading" className="w-full">
      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-0 py-0">
          <div className="px-5 py-4">
            <CardTitle
              id="search-section-heading"
              className="font-headline text-headline-sm text-foreground"
            >
              Search trains
            </CardTitle>
            <CardDescription className="font-body text-body-md text-muted-foreground">
              Find services between two stations on a date.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <JourneySearchForm defaultValues={defaultValues} />
        </CardContent>
      </Card>
    </section>
  )
}
