import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { bookingSteps } from "@/config/home"

export function BookingProcess() {
  return (
    <section
      id="booking-process"
      className="border-y border-border bg-surface py-section"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md md:px-gutter-2xl">
        <Reveal>
          <h2 className="font-headline text-headline-md text-on-surface">
            Simple booking process
          </h2>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-gutter-xl md:grid-cols-4">
          {bookingSteps.map(({ title, description }, index) => (
            <StaggerItem key={title} className="flex items-start gap-gutter-md">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-label text-label-lg text-on-primary tabular-nums">
                {index + 1}
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-on-surface">
                  {title}
                </span>
                <span className="font-label text-label-md text-muted-foreground">
                  {description}
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
