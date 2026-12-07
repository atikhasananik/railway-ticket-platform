import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Check, TrainFront } from "lucide-react"

import { HoverLift } from "@/components/animations/HoverLift"
import { Reveal } from "@/components/animations/Reveal"
import { RouteLine } from "@/components/animations/RouteLine"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { howItWorks, popularRoutes, whyBook } from "@/config/home"

export const metadata: Metadata = {
  title: "About — Railway",
  description:
    "How Railway books Bangladesh Railway intercity seats: live schedules, assigned seats, and server-verified fares.",
}

const trustPoints = whyBook.slice(0, 3)

/** P-45 About. Route and class examples are labelled illustrative on purpose. */
export default function AboutPage() {
  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-gutter-2xl px-gutter-md py-section-lg md:px-gutter-2xl lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <Reveal className="flex flex-col gap-gutter-lg">
            <h1 className="max-w-xl font-headline text-display-lg-mobile text-foreground md:text-display-lg">
              About this service
            </h1>
            <p className="max-w-xl font-body text-body-md text-muted-foreground">
              Railway is the booking surface for Bangladesh Railway intercity
              travel. Search a route, pick a specific coach and seat, and pay a
              fare the server calculates — not one supplied by the browser.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-1">
              <Button
                render={<Link href="/search" />}
                nativeButton={false}
                className="h-11 gap-2 rounded-md px-5 font-label text-label-lg text-white!"
              >
                Search trains
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                render={<Link href="/help" />}
                nativeButton={false}
                variant="outline"
                className="h-11 gap-2 rounded-md px-5 font-label text-label-lg"
              >
                Visit help centre
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-card p-0 ring-1 ring-foreground/10">
              <div className="flex items-center justify-between gap-gutter-md border-b border-dashed border-border px-gutter-xl py-gutter-lg">
                <span className="font-label text-label-sm text-muted-foreground">
                  Sample booking
                </span>
                <Badge variant="outline">Illustrative</Badge>
              </div>

              <div className="flex flex-col gap-gutter-lg px-gutter-xl py-gutter-xl">
                <RouteLine className="h-3 w-full text-primary" />

                <div className="flex items-end justify-between gap-gutter-lg">
                  <div className="flex flex-col">
                    <span className="font-headline text-headline-sm text-foreground">
                      Dhaka
                    </span>
                    <span className="font-label text-label-sm text-muted-foreground">
                      Origin
                    </span>
                  </div>
                  <ArrowRight
                    className="mb-5 size-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col text-right">
                    <span className="font-headline text-headline-sm text-foreground">
                      Chittagong
                    </span>
                    <span className="font-label text-label-sm text-muted-foreground">
                      Destination
                    </span>
                  </div>
                </div>

                <Separator />

                <dl className="grid grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-sm text-muted-foreground">
                      Class
                    </dt>
                    <dd className="font-label text-label-lg text-foreground">
                      Snigdha
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-sm text-muted-foreground">
                      Seat
                    </dt>
                    <dd className="font-mono text-mono-md text-foreground">
                      C1-01
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-sm text-muted-foreground">
                      Ticket
                    </dt>
                    <dd className="font-label text-label-lg text-foreground">
                      After payment
                    </dd>
                  </div>
                </dl>
              </div>

              <p className="border-t border-dashed border-border bg-surface-subtle px-gutter-xl py-gutter-lg font-label text-label-sm text-muted-foreground">
                Every fare and total is computed and confirmed by the server.
              </p>
            </Card>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-gutter-2xl px-gutter-md py-section md:px-gutter-2xl">
        <Reveal className="flex max-w-2xl flex-col gap-1" y={16}>
          <h2 className="font-headline text-headline-md text-foreground">
            How booking works
          </h2>
          <p className="font-body text-body-md text-muted-foreground">
            Four steps from a route search to a seat you can board with.
          </p>
        </Reveal>

        <Stagger
          as="ol"
          className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4"
        >
          {howItWorks.map(({ icon: Icon, title, description }, index) => (
            <StaggerItem as="li" key={title} className="h-full">
              <HoverLift className="h-full">
                <Card className="flex h-full flex-col gap-gutter-md rounded-xl p-gutter-xl">
                  <div className="flex items-center justify-between gap-gutter-md">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-success-surface text-on-success-surface">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-label-sm text-muted-foreground tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-foreground">
                    {title}
                  </h3>
                  <p className="font-label text-label-md text-muted-foreground">
                    {description}
                  </p>
                </Card>
              </HoverLift>
            </StaggerItem>
          ))}
          <StaggerItem as="li" className="h-full">
            <HoverLift className="h-full">
              <Card className="flex h-full flex-col gap-gutter-md rounded-xl p-gutter-xl">
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-info-surface text-on-info-surface">
                    <TrainFront className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-label-sm text-muted-foreground tabular-nums">
                    04
                  </span>
                </div>
                <h3 className="font-title text-title-md text-foreground">
                  Board with your ticket
                </h3>
                <p className="font-label text-label-md text-muted-foreground">
                  Your digital ticket arrives after verified payment and stays
                  in My bookings. Carry the photo ID named on it.
                </p>
              </Card>
            </HoverLift>
          </StaggerItem>
        </Stagger>
      </section>

      <section className="border-y border-border bg-surface py-section">
        <div className="mx-auto grid w-full max-w-7xl gap-gutter-2xl px-gutter-md md:px-gutter-2xl lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <Reveal className="flex max-w-xl flex-col gap-gutter-md" y={16}>
            <h2 className="font-headline text-headline-md text-foreground">
              Security and payment
            </h2>
            <p className="font-body text-body-md text-muted-foreground">
              Payment happens on the SSLCommerz gateway. When you return, the
              result is checked on our server before any seat becomes a
              confirmed booking. A browser redirect alone never issues a ticket.
            </p>
            <p className="font-body text-body-md text-muted-foreground">
              Card details are entered on the gateway and are never stored in
              this application.
            </p>
          </Reveal>

          <Stagger as="ul" className="grid grid-cols-1 gap-gutter-lg">
            {trustPoints.map(({ title, description }) => (
              <StaggerItem as="li" key={title}>
                <Card className="flex flex-row items-start gap-gutter-md rounded-xl p-gutter-lg">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-success-surface text-on-success-surface">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-lg text-foreground">
                      {title}
                    </span>
                    <span className="font-label text-label-md text-muted-foreground">
                      {description}
                    </span>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section md:px-gutter-2xl">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <Reveal className="flex max-w-xl flex-col gap-1" y={16}>
            <h2 className="font-headline text-headline-md text-foreground">
              Coverage
            </h2>
            <p className="font-body text-body-md text-muted-foreground">
              The service is built around intercity corridors. Start with one of
              these sample routes.
            </p>
          </Reveal>
          <Badge variant="outline">Illustrative</Badge>
        </div>

        <Stagger
          as="ul"
          className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-5"
        >
          {popularRoutes.map(({ from, to, fare }) => (
            <StaggerItem as="li" key={`${from}-${to}`}>
              <HoverLift className="h-full">
                <Card className="flex h-full flex-col gap-1 rounded-xl p-gutter-lg">
                  <span className="font-label text-label-lg text-foreground">
                    {from} → {to}
                  </span>
                  <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                    {fare}
                  </span>
                </Card>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>

        <p className="font-label text-label-sm text-muted-foreground">
          Route and schedule examples are illustrative. Live availability and
          fares are confirmed when you search.
        </p>
      </section>

      <section className="bg-navy">
        <Reveal className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-gutter-xl px-gutter-md py-section-lg text-on-navy sm:flex-row sm:items-center md:px-gutter-2xl">
          <div className="flex max-w-xl flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-navy">
              Start with a journey
            </h2>
            <p className="font-body text-body-md text-on-navy/80">
              Pick your route and passengers, then choose an exact seat from the
              live coach layout.
            </p>
          </div>
          <Button
            render={<Link href="/#journey-search" />}
            nativeButton={false}
            className="h-11 shrink-0 gap-2 rounded-md bg-surface px-5 font-label text-label-lg text-navy hover:bg-surface/90"
          >
            Search trains
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </Reveal>
      </section>
    </>
  )
}
