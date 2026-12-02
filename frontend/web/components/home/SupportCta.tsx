import Link from "next/link"

import { Reveal } from "@/components/animations/Reveal"

export function SupportCta() {
  return (
    <section
      id="support"
      className="border-t border-border bg-background py-section"
    >
      <Reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-gutter-xl px-gutter-md sm:flex-row sm:items-center md:px-gutter-2xl">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Need help with a booking or refund?
          </h2>
          <p className="font-body text-body-md text-muted-foreground">
            Reach our support desk at support@railway.gov.bd or browse answers
            in the Help Centre.
          </p>
        </div>
        <Link
          href="/help"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md border border-border bg-surface px-5 font-label text-label-lg text-on-surface transition-colors duration-150 hover:bg-surface-subtle"
        >
          Visit Help Centre
        </Link>
      </Reveal>
    </section>
  )
}
