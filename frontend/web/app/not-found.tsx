import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Page not found — Railway",
  description:
    "We could not find that page. Search for a train or go back to the home page.",
}

/**
 * Root 404.
 *
 * Next renders this file for every unmatched URL in the whole app, and it ships
 * with every route, so it stays a server component with no client-only imports
 * beyond `next/link`. The layout is `P-23` in `screen-specification.md`: centred,
 * no wider than 560 px, one sentence plus the two documented actions.
 *
 * The buttons are plain anchors with the button styles written out rather than
 * `components/ui/button`, which is a Base UI client component; a 404 has no
 * interactivity to justify the extra bundle.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-[560px] flex-col items-center gap-6 text-center">
        {/* Track motif: two rails and their sleepers, drawn with borders. */}
        <div aria-hidden="true" className="flex flex-col items-center gap-1.5">
          <span className="h-px w-16 bg-border" />
          <span className="h-1 w-1 rounded-full bg-primary/40" />
          <span className="h-px w-10 bg-border" />
        </div>

        <p className="font-label text-label-sm tracking-[0.18em] text-muted-foreground uppercase">
          Error 404
        </p>

        <h1 className="font-headline text-headline-md text-foreground">
          We could not find that page.
        </h1>

        <p className="max-w-[46ch] font-body text-body-md text-muted-foreground">
          The link may be out of date, or the page may have moved. Search for a
          train instead, or head back to the home page.
        </p>

        <div className="mt-2 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none select-none hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50"
            href="/search"
          >
            Search trains
          </Link>
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            href="/"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  )
}
