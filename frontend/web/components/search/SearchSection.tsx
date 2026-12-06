import { Card, CardContent } from "@/components/ui/card"
import { JourneySearchForm } from "@/components/search/JourneySearchForm"
import type { JourneyQuery } from "@/lib/search"

type SearchSectionProps = {
  /** Pre-fill the form with the current search. */
  defaultValues?: Partial<JourneyQuery>
}

/**
 * Reusable search panel. The page heading carries the title, so the panel
 * stays a quiet surface around the form rather than repeating it.
 */
export function SearchSection({ defaultValues }: SearchSectionProps) {
  return (
    <section aria-label="Train search" className="w-full">
      <Card className="rounded-lg border border-border shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
        <CardContent>
          <JourneySearchForm defaultValues={defaultValues} />
        </CardContent>
      </Card>
    </section>
  )
}
