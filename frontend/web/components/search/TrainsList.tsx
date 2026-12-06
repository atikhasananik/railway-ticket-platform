import { TrainCard } from "@/components/search/TrainCard"
import type { Train } from "@/lib/trains/types"

/**
 * Reusable list of trains rendered as shadcn service cards (P-02 style), not
 * a table. No filtering yet; filters will be added later.
 */
export function TrainsList({ trains }: { trains: Train[] }) {
  if (trains.length === 0) {
    return (
      <p className="px-6 py-16 text-center font-body text-body-md text-muted-foreground">
        No trains to show.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="font-title text-title-md text-foreground tabular-nums">
        {trains.length} {trains.length === 1 ? "train" : "trains"}
      </p>
      {trains.map((train) => (
        <TrainCard key={train._id} train={train} />
      ))}
    </div>
  )
}
