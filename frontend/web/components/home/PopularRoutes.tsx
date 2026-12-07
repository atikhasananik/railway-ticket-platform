import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { popularRoutes } from "@/config/home"
import { journeyQueryToSearchParams } from "@/lib/search"

export function PopularRoutes() {
  return (
    <section
      id="popular-routes"
      className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section md:px-gutter-2xl"
    >
      <Reveal className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-on-surface">
            Popular routes
          </h2>
          <p className="font-label text-label-md text-muted-foreground">
            Sample routes shown. Availability is checked when you search.
          </p>
        </div>
      </Reveal>

      <Stagger className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-5">
        {popularRoutes.map(({ from, to, fare }) => (
          <StaggerItem key={`${from}-${to}`} className="h-full">
            <Link
              href={`/search?${journeyQueryToSearchParams({
                from,
                to,
                passengers: "1",
              })}`}
              className="group flex h-full flex-col justify-between gap-gutter-lg rounded-lg border border-border bg-surface p-gutter-xl transition duration-200 hover:-translate-y-1 hover:border-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-on-surface">
                  {from} → {to}
                </span>
                <span className="font-label text-label-md text-muted-foreground tabular-nums">
                  {fare}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-label text-label-lg text-primary">
                Search
                <ArrowRight
                  className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
