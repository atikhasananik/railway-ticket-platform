import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { whyBook } from "@/config/home"

export function WhyBookWithUs() {
  return (
    <section
      id="why-book"
      className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md py-section md:px-gutter-2xl"
    >
      <Reveal>
        <h2 className="font-headline text-headline-md text-on-surface">
          Why book with us
        </h2>
      </Reveal>

      <Stagger className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
        {whyBook.map(({ icon: Icon, title, description }) => (
          <StaggerItem key={title} className="h-full">
            <article className="flex h-full flex-col gap-gutter-sm rounded-lg border border-border bg-surface p-gutter-xl transition duration-200 hover:-translate-y-1 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <Icon className="size-6 text-primary" aria-hidden="true" />
              <h3 className="font-label text-label-lg text-on-surface">
                {title}
              </h3>
              <p className="font-label text-label-md text-muted-foreground">
                {description}
              </p>
            </article>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
