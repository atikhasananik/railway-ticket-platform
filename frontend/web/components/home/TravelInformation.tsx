import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { travelInfoCards } from "@/config/home"

export function TravelInformation() {
  return (
    <section
      id="travel-information"
      className="border-y border-border bg-surface py-section"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-gutter-md md:px-gutter-2xl">
        <div className="grid grid-cols-1 items-center gap-gutter-2xl lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm tracking-wider text-primary uppercase">
              Established rail service
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Connecting Bangladesh with calm precision
            </h2>
            <p className="font-body text-body-md text-muted-foreground">
              For over a century, Bangladesh Railway has linked cities, ports,
              and communities. Our modern booking platform brings transparent
              segment fares, server-verified seat holds, and instant digital
              tickets to every traveller.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-border bg-surface px-5 font-label text-label-lg text-on-surface transition-colors duration-150 hover:bg-surface-subtle"
              >
                About Bangladesh Railway
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Stagger
            className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2"
            amount={0.2}
          >
            {travelInfoCards.map(({ title, description }, index) => (
              <StaggerItem
                key={title}
                className={
                  index === travelInfoCards.length - 1 ? "sm:col-span-2" : ""
                }
              >
                <article className="flex flex-col gap-gutter-xs rounded-lg border border-border bg-background p-gutter-xl">
                  <h3 className="font-title text-title-md text-on-surface">
                    {title}
                  </h3>
                  <p className="font-label text-label-md text-muted-foreground">
                    {description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  )
}
