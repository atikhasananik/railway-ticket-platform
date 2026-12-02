"use client"

import { ArrowDown, BadgeCheck, Ticket } from "lucide-react"
import {
  motion,
  useInView,
  useReducedMotion,
  type Transition,
} from "motion/react"
import Image from "next/image"
import { Fragment, useRef } from "react"

import { MagneticLink } from "@/components/animations/MagneticLink"
import { RouteLine } from "@/components/animations/RouteLine"
import { heroHighlights } from "@/config/home"
import { duration, easing } from "@/lib/motion/tokens"

const headline = "Your journey across Bangladesh starts here"
const headlineWords = headline.split(" ")

/**
 * Hero entrances run on mount, not on scroll, so the first paint is the
 * sequence. Reduced motion collapses every step to a single short fade.
 */
function useHeroEntrance() {
  const reduce = useReducedMotion()

  function enter(delay: number, seconds = 0.6): Transition {
    return reduce
      ? { duration: 0.15, ease: "easeOut" }
      : { duration: seconds, ease: easing.settle, delay }
  }

  return { reduce, enter }
}

/**
 * Two low-contrast rings in the negative space between the copy and the
 * highlight panel. Decorative only: they sit behind the content, never
 * receive pointer events, and drift slowly.
 */
function HeroAtmosphere() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.2 })
  const reduce = useReducedMotion()
  const drift = inView && !reduce

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden lg:block"
    >
      <motion.span
        className="absolute -top-24 left-[55%] size-80 rounded-full border border-surface/10"
        initial={{ opacity: 0 }}
        animate={drift ? { opacity: 1, y: [0, -8, 0] } : { opacity: 1, y: 0 }}
        transition={
          drift
            ? {
                opacity: { duration: 1.2, delay: 0.9, ease: easing.settle },
                y: {
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.4,
                },
              }
            : { duration: 0.15 }
        }
      />
      <motion.span
        className="absolute bottom-[14%] left-[48%] size-28 rounded-full border border-surface/10"
        initial={{ opacity: 0 }}
        animate={drift ? { opacity: 1, y: [0, 6, 0] } : { opacity: 1, y: 0 }}
        transition={
          drift
            ? {
                opacity: { duration: 1.2, delay: 1.05, ease: easing.settle },
                y: {
                  duration: 21,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.6,
                },
              }
            : { duration: 0.15 }
        }
      />
    </div>
  )
}

export function HeroSection() {
  const { reduce, enter } = useHeroEntrance()

  const imageTransition: Transition = reduce
    ? { duration: 0.15, ease: "easeOut" }
    : { duration: duration.cinematic, ease: easing.cinematic }

  return (
    <section className="relative flex min-h-[560px] items-center overflow-hidden bg-navy lg:min-h-[600px]">
      <motion.div
        data-motion=""
        className="absolute inset-0"
        initial={
          reduce
            ? { opacity: 0 }
            : { scale: 1.06, clipPath: "inset(0 0 100% 0)" }
        }
        animate={
          reduce ? { opacity: 1 } : { scale: 1, clipPath: "inset(0 0 0% 0)" }
        }
        transition={imageTransition}
      >
        <Image
          src="/heroImg.png"
          alt="Bangladesh express passenger train crossing a scenic countryside bridge in morning light"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>

      <motion.div
        data-motion=""
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-scrim via-scrim/75 to-scrim/35 lg:bg-gradient-to-r lg:from-scrim/90 lg:via-scrim/75 lg:to-scrim/40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={enter(0.15, 0.7)}
      />

      <HeroAtmosphere />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-gutter-md pt-section pb-section-lg md:px-gutter-2xl">
        <div className="grid grid-cols-1 items-center gap-gutter-2xl lg:grid-cols-[1.2fr_0.8fr]">
          <div className="flex max-w-2xl flex-col gap-gutter-lg">
            <motion.div
              data-motion=""
              className="inline-flex items-center gap-2 self-start rounded-full border border-surface/25 bg-surface/15 px-3 py-1.5 text-on-scrim"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={enter(0.24, 0.5)}
            >
              <BadgeCheck className="size-4 text-amber" aria-hidden="true" />
              <span className="font-label text-label-sm tracking-wide">
                Bangladesh Railway · Official Intercity Portal
              </span>
            </motion.div>

            <h1 className="font-headline text-display-lg-mobile text-balance text-on-scrim md:text-display-lg">
              {headlineWords.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <motion.span
                    data-motion=""
                    className="inline-block"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    transition={enter(0.32 + index * 0.045, 0.56)}
                  >
                    {word}
                  </motion.span>
                  {index < headlineWords.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h1>

            <motion.p
              data-motion=""
              className="max-w-xl font-body text-body-md text-pretty text-on-scrim/90"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={enter(0.68, 0.6)}
            >
              Search live intercity schedules, compare AC Chair, Snigdha, and
              Shovon fares, pick your exact coach and seat, and receive
              server-verified digital tickets in minutes.
            </motion.p>

            <motion.div
              data-motion=""
              className="flex flex-wrap items-center gap-gutter-md pt-1"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={enter(0.8, 0.5)}
            >
              <MagneticLink
                href="#journey-search"
                strength={4}
                className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-primary px-6 font-label text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Book a ticket
                <ArrowDown
                  className="size-[18px] transition-transform duration-150 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </MagneticLink>
              <MagneticLink
                href="/account/bookings"
                strength={2}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-surface/30 bg-surface/15 px-5 font-label text-label-lg text-on-scrim transition-colors duration-150 hover:bg-surface/25 focus-visible:ring-2 focus-visible:ring-surface focus-visible:outline-none"
              >
                <Ticket className="size-[18px]" aria-hidden="true" />
                Check booking status
              </MagneticLink>
            </motion.div>
          </div>

          <motion.aside
            data-motion=""
            aria-label="Service highlights"
            className="relative hidden flex-col gap-gutter-md rounded-xl border border-surface/20 bg-navy/85 p-gutter-xl text-on-scrim lg:flex"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={enter(0.42, 0.7)}
          >
            <span className="font-label text-label-sm tracking-wider text-on-scrim/75 uppercase">
              Why passengers book online
            </span>

            {heroHighlights.map(({ icon: Icon, title, description }, index) => (
              <motion.div
                key={title}
                data-motion=""
                className={
                  index === 0
                    ? "flex items-start gap-gutter-md pt-1"
                    : "flex items-start gap-gutter-md border-t border-surface/15 pt-gutter-md"
                }
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={enter(0.54 + index * 0.08, 0.5)}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/25 text-on-scrim">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="font-label text-label-lg text-on-scrim tabular-nums">
                    {title}
                  </div>
                  <div className="font-label text-label-sm text-on-scrim/80">
                    {description}
                  </div>
                </div>
              </motion.div>
            ))}

            <RouteLine className="absolute right-gutter-xl bottom-1.5 h-3 w-[200px] text-surface/70" />
          </motion.aside>
        </div>
      </div>
    </section>
  )
}
