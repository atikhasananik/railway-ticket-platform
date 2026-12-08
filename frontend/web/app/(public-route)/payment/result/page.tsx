import type { ComponentType } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Check, Circle, Clock, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment result — Railway",
  description:
    "What happened with your railway ticket payment, and what to do next.",
}

type PaymentOutcome =
  | "success"
  | "already_confirmed"
  | "declined"
  | "pending"
  | "late_success"
  | "mismatch"
  | "ignored"
  | "unknown"

type PaymentCopy = {
  title: string
  body: string
  tone: "success" | "danger" | "warning" | "info"
  action: { href: string; label: string }
}

const COPY: Record<PaymentOutcome, PaymentCopy> = {
  success: {
    title: "Payment confirmed",
    body: "Your payment was verified. Your booking is now confirmed.",
    tone: "success",
    action: { href: "/search", label: "Book another ticket" },
  },
  already_confirmed: {
    title: "Payment confirmed",
    body: "This payment was already confirmed, so your booking is still confirmed.",
    tone: "success",
    action: { href: "/search", label: "Book another ticket" },
  },
  declined: {
    title: "Payment not completed",
    body: "The payment was cancelled or failed. No ticket was issued and the held seats were released.",
    tone: "danger",
    action: { href: "/search", label: "Try again" },
  },
  pending: {
    title: "Payment pending",
    body: "The payment is still waiting for gateway confirmation. We will show the final result here.",
    tone: "info",
    action: { href: "/search", label: "Back to booking" },
  },
  late_success: {
    title: "Hold no longer active",
    body: "The payment was valid, but the seat hold expired before we could confirm the booking.",
    tone: "warning",
    action: { href: "/search", label: "Choose seats again" },
  },
  mismatch: {
    title: "Payment not confirmed",
    body: "The amount sent to the payment gateway did not match your booking, so nothing was charged or confirmed.",
    tone: "warning",
    action: { href: "/search", label: "Back to booking" },
  },
  ignored: {
    title: "Payment not found",
    body: "We could not find this payment, so nothing was confirmed.",
    tone: "danger",
    action: { href: "/search", label: "Start a new payment" },
  },
  unknown: {
    title: "Payment result unknown",
    body: "We could not read this payment result.",
    tone: "info",
    action: { href: "/search", label: "Back to booking" },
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
  success: Check,
  already_confirmed: Check,
  declined: TriangleAlert,
  ignored: TriangleAlert,
  pending: Clock,
  late_success: TriangleAlert,
  mismatch: TriangleAlert,
  unknown: Circle,
}

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string; booking?: string }>
}) {
  const params = await searchParams
  const outcome = (params.payment ?? "unknown") as PaymentOutcome
  const copy = COPY[outcome] ?? COPY.unknown
  const Icon = OUTCOME_ICONS[outcome] ?? OUTCOME_ICONS.unknown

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

        {params.booking ? (
          <p className="font-label text-label-md text-muted-foreground">
            Booking {params.booking}
          </p>
        ) : null}

        <Button
          className="h-11 rounded-md px-5"
          render={<Link href={copy.action.href} />}
        >
          {copy.action.label}
        </Button>
      </section>
    </main>
  )
}
