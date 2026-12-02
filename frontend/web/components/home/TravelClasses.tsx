import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { toneClasses, travelClasses } from "@/config/home"

export function TravelClasses() {
  return (
    <section
      id="travel-classes"
      className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md py-section md:px-gutter-2xl"
    >
      <Reveal className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm tracking-wider text-primary uppercase">
            Cabins &amp; seating
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            Travel classes tailored to your journey
          </h2>
        </div>
        <Link
          href="#journey-search"
          className="group inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline"
        >
          Compare availability
          <ArrowRight
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Link>
      </Reveal>

      <Stagger className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-3">
        {travelClasses.map(
          ({ badge, tone, fare, title, description, footnote }) => (
            <StaggerItem key={title} className="h-full">
              <article className="flex h-full flex-col justify-between gap-gutter-lg rounded-xl border border-border bg-surface p-gutter-xl transition duration-200 hover:-translate-y-1 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-[24px] items-center rounded-full px-2.5 font-label text-label-sm ${toneClasses[tone].badge}`}
                    >
                      {badge}
                    </span>
                    <span className="font-label text-label-lg text-navy tabular-nums">
                      {fare}
                    </span>
                  </div>
                  <h3 className="pt-1 font-title text-title-md text-on-surface">
                    {title}
                  </h3>
                  <p className="font-body text-body-md text-muted-foreground">
                    {description}
                  </p>
                </div>
                <span className="border-t border-border pt-gutter-md font-label text-label-sm text-muted-foreground">
                  {footnote}
                </span>
              </article>
            </StaggerItem>
          )
        )}
      </Stagger>
    </section>
  )
}
