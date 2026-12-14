import { TrainFront } from "lucide-react"

/**
 * Route loading state.
 *
 * Next shows this inside the current layout while a route segment is prepared,
 * so it must stay light and layout-agnostic: no header, no data, no client
 * JavaScript. The animation is a single train crossing a track, driven by CSS
 * (`--animate-depart` in `globals.css`) and disabled under
 * `prefers-reduced-motion`, where the train simply rests at the centre.
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60svh] flex-col items-center justify-center gap-8 px-4 py-16"
    >
      <div aria-hidden="true" className="relative h-16 w-56">
        {/* Sleepers first, the rail over them: a track seen from the side. */}
        <div className="absolute inset-x-0 bottom-0 flex h-2 items-end justify-between">
          {Array.from({ length: 10 }, (_, index) => (
            <span key={index} className="h-2 w-px bg-border" />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-border" />

        <div className="absolute bottom-2 left-0 text-primary motion-safe:animate-depart motion-reduce:left-1/2 motion-reduce:-translate-x-1/2">
          <TrainFront
            aria-hidden="true"
            className="size-7"
            strokeWidth={1.75}
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="font-headline text-title-md text-foreground">
          Departing soon
        </p>
        <p className="font-body text-label-md text-muted-foreground">
          Getting your page ready…
        </p>
      </div>
    </div>
  )
}
