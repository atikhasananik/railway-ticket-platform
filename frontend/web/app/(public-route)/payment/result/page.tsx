import type { ComponentType } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Check, Circle, Clock, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  normalizeReference,
  outcomeFor,
  resultHref,
  type PaymentOutcome,
} from "@/lib/payments/result"
import {
  loadPaymentStatus,
  type PaymentStatusResult,
} from "@/lib/payments/server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment result — Railway",
  description:
    "What happened with your railway ticket payment, and what to do next.",
}

/**
 * Every result must be settled per request: the answer depends on the caller's
 * session, and a cached payment page would show one passenger another's state.
 */
export const dynamic = "force-dynamic"

type PaymentCopy = {
  title: string
  body: string
  tone: "success" | "danger" | "warning" | "info"
  action: { href: string; label: string }
}

const TICKETS_HREF = "/dashboard/passenger/tickets"
const BOOKINGS_HREF = "/dashboard/passenger/bookings"

/**
 * Copy is written from what the server said, never from the query string.
 *
 * `late_capture` deliberately states only the facts: money was captured and the
 * booking is not confirmed. The disposition (honour, refund, re-accommodate) is
 * open as DQ-15, so the page must not promise a refund or a seat.
 */
const COPY: Record<PaymentOutcome, PaymentCopy> = {
  confirmed: {
    title: "Payment confirmed",
    body: "Your payment was verified and this booking is confirmed. Your ticket is in your account.",
    tone: "success",
    action: { href: TICKETS_HREF, label: "View your ticket" },
  },
  cancelled: {
    title: "This booking was cancelled",
    body: "The booking is no longer active. Cancellation and refund details are shown with the booking in your account.",
    tone: "warning",
    action: { href: BOOKINGS_HREF, label: "View your bookings" },
  },
  late_capture: {
    title: "Payment received — booking not confirmed",
    body: "We received your payment, but this booking could not be confirmed because its seats were no longer held. Please do not pay again. Our team reviews these payments and will contact you, so keep your booking reference.",
    tone: "warning",
    action: { href: "/help", label: "Get help" },
  },
  declined: {
    title: "Payment not completed",
    body: "The payment failed or was cancelled. No ticket was issued, and the held seats were released.",
    tone: "danger",
    action: { href: "/search", label: "Try again" },
  },
  pending: {
    title: "Payment pending",
    body: "The gateway has not confirmed this payment yet. Nothing is ticketed until it does, so check again in a moment.",
    tone: "info",
    action: { href: "/search", label: "Check again" },
  },
  no_payment: {
    title: "No payment recorded",
    body: "We have no payment for this booking, so there is nothing to confirm.",
    tone: "info",
    action: { href: "/search", label: "Start a new booking" },
  },
  missing: {
    title: "Payment not found",
    body: "We could not match this result to a payment on your account. Nothing is confirmed here.",
    tone: "info",
    action: { href: BOOKINGS_HREF, label: "View your bookings" },
  },
  signed_out: {
    title: "Sign in to see this payment",
    body: "Payment results are shown only to the account that made the booking. Sign in again to see this one.",
    tone: "info",
    action: { href: "/login", label: "Sign in" },
  },
  unavailable: {
    title: "Payment result unavailable",
    body: "We could not load the payment result right now. This page neither confirms nor cancels anything, so check your bookings before paying again.",
    tone: "warning",
    action: { href: BOOKINGS_HREF, label: "View your bookings" },
  },
}

function toneClasses(tone: PaymentCopy["tone"]): string {
  switch (tone) {
    case "success":
      return "bg-success-surface text-on-success-surface"
    case "danger":
      return "bg-danger-surface text-on-danger-surface"
    case "warning":
      return "bg-warning-surface text-on-warning-surface"
    case "info":
      return "bg-info-surface text-on-info-surface"
  }
}

/** Icons are declared once, never inside the render body. */
const OUTCOME_ICONS: Record<
  PaymentOutcome,
  ComponentType<{ className?: string }>
> = {
  confirmed: Check,
  cancelled: TriangleAlert,
  late_capture: TriangleAlert,
  declined: TriangleAlert,
  pending: Clock,
  no_payment: Circle,
  missing: Circle,
  signed_out: Circle,
  unavailable: TriangleAlert,
}

type PaymentResultView = {
  outcome: PaymentOutcome
  action: PaymentCopy["action"]
  /** Rendered only when the API confirmed the reference belongs to this account. */
  bookingReference: string | null
}

function describe(
  result: PaymentStatusResult,
  reference: string | null
): PaymentResultView {
  if (result.kind === "signed_out") {
    const next = encodeURIComponent(resultHref(reference))
    return {
      outcome: "signed_out",
      action: { href: `/login?next=${next}`, label: "Sign in" },
      bookingReference: null,
    }
  }

  if (result.kind === "not_found") {
    return {
      outcome: "missing",
      action: COPY.missing.action,
      bookingReference: null,
    }
  }

  if (result.kind === "unavailable") {
    return {
      outcome: "unavailable",
      action: { href: resultHref(reference), label: "Try again" },
      bookingReference: null,
    }
  }

  const outcome = outcomeFor(result.status)

  return {
    outcome,
    action:
      outcome === "pending"
        ? {
            href: resultHref(result.status.bookingReference),
            label: "Check again",
          }
        : COPY[outcome].action,
    bookingReference: result.status.bookingReference,
  }
}

/**
 * Payment result page.
 *
 * `proxy.ts` does not guard this route: a passenger can arrive here with an
 * expired session, and the page still has to say something true. The
 * `payment` query value the gateway redirect adds is ignored on purpose; the
 * state comes from `GET /api/v1/payments/status/:reference`, which answers only
 * for the signed-in owner.
 */
export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{
    payment?: string | string[]
    booking?: string | string[]
  }>
}) {
  const params = await searchParams
  const reference = normalizeReference(params.booking)
  const result = reference
    ? await loadPaymentStatus(reference)
    : ({ kind: "not_found" } as const)

  const { outcome, action, bookingReference } = describe(result, reference)
  const copy = COPY[outcome]
  const Icon = OUTCOME_ICONS[outcome]

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6">
      <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            toneClasses(copy.tone)
          )}
        >
          <Icon aria-hidden="true" className="size-7" />
        </span>

        <h1 className="font-headline text-headline-sm text-foreground">
          {copy.title}
        </h1>

        <p className="max-w-md font-body text-body-md text-muted-foreground">
          {copy.body}
        </p>

        {bookingReference ? (
          <p className="font-label text-label-md text-muted-foreground">
            Booking {bookingReference}
          </p>
        ) : null}

        <Button
          className="h-11 rounded-md px-5"
          render={<Link href={action.href} />}
        >
          {action.label}
        </Button>
      </section>
    </main>
  )
}
