import Link from "next/link"
import { ArrowRight, Clock } from "lucide-react"

import { Reveal } from "@/components/animations/Reveal"

export function ResumeBanner() {
  return (
    <section className="mx-auto mt-gutter-xl max-w-7xl px-gutter-md md:px-gutter-2xl">
      <Reveal className="flex flex-wrap items-center justify-between gap-gutter-lg rounded-lg border border-amber bg-warning-surface px-gutter-xl py-gutter-md">
        <div className="flex items-start gap-gutter-md sm:items-center">
          <Clock
            className="mt-0.5 size-5 shrink-0 text-on-warning-surface sm:mt-0"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-lg text-on-warning-surface tabular-nums">
              You have a reservation held until 14:32
            </span>
            <span className="font-label text-label-md text-on-surface tabular-nums">
              <span className="hidden sm:inline">· </span>
              Dhaka → Chattogram · 2 passengers
            </span>
          </div>
        </div>
        <Link
          href="/dashboard/passenger/bookings"
          className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-primary-dark"
        >
          Continue
          <ArrowRight className="size-[18px]" aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  )
}
