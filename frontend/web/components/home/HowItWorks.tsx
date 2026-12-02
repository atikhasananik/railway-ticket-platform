import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { howItWorks } from "@/config/home"

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-y border-border bg-surface py-section"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md md:px-gutter-2xl">
        <Reveal>
          <h2 className="font-headline text-headline-md text-on-surface">
            How it works
          </h2>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-gutter-2xl md:grid-cols-3">
          {howItWorks.map(({ icon: Icon, title, description }) => (
            <StaggerItem key={title} className="flex flex-col gap-gutter-md">
              <div className="flex size-11 items-center justify-center rounded-md bg-success-surface text-on-success-surface">
                <Icon className="size-6" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                {title}
              </h3>
              <p className="font-body text-body-md text-muted-foreground">
                {description}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
