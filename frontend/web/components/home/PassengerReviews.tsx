import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { reviews, toneClasses } from "@/config/home"

export function PassengerReviews() {
  return (
    <section
      id="reviews"
      className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md py-section md:px-gutter-2xl"
    >
      <Reveal className="flex flex-col gap-1">
        <span className="font-label text-label-sm tracking-wider text-primary uppercase">
          Passenger stories
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Trusted by daily and intercity travellers
        </h2>
      </Reveal>

      <Stagger className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-3">
        {reviews.map(({ quote, initials, name, journey, tone }) => (
          <StaggerItem key={name} className="h-full">
            <blockquote className="flex h-full flex-col justify-between gap-gutter-lg rounded-xl border border-border bg-surface p-gutter-xl transition duration-200 hover:-translate-y-1 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <p className="font-body text-body-md text-on-surface">{quote}</p>
              <footer className="flex items-center gap-gutter-md border-t border-border pt-gutter-md">
                <div
                  className={`flex size-9 items-center justify-center rounded-full font-label text-label-sm ${toneClasses[tone].avatar}`}
                >
                  {initials}
                </div>
                <div>
                  <div className="font-label text-label-lg text-on-surface">
                    {name}
                  </div>
                  <div className="font-label text-label-sm text-muted-foreground">
                    {journey}
                  </div>
                </div>
              </footer>
            </blockquote>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
