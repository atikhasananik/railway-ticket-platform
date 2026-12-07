import { HoverLift } from "@/components/animations/HoverLift"
import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { TrainCard } from "@/components/search/TrainCard"
import type { Train } from "@/lib/trains/types"

/**
 * Reusable list of trains rendered as P-02 service cards. Shows the result
 * count, keeps a consistent 16 px rhythm, and gives empty results a next step.
 */
export function TrainsList({
  trains,
  passengers,
}: {
  trains: Train[]
  passengers?: string
}) {
  if (trains.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-border bg-surface px-6 py-12">
        <h2 className="font-title text-title-md text-foreground">
          No trains match this route
        </h2>
        <p className="max-w-md font-body text-body-md text-muted-foreground">
          Try a different origin or destination, or search for fewer passengers.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Reveal className="flex flex-col gap-0.5" y={12}>
        <h2 className="font-title text-title-md text-foreground tabular-nums">
          {trains.length} {trains.length === 1 ? "train" : "trains"}
        </h2>
        <p className="font-label text-label-sm text-muted-foreground">
          Seats are confirmed when you reserve.
        </p>
      </Reveal>

      <Stagger
        className="flex flex-col gap-4"
        amount={0.05}
        staggerChildren={0.05}
      >
        {trains.map((train) => (
          <StaggerItem key={train._id}>
            <HoverLift>
              <TrainCard train={train} passengers={passengers} />
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
