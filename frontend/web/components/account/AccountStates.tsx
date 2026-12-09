import { ReceiptText, SearchX, TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import type { AccountError } from "@/lib/account/types"

/** Empty list state with the next useful action. */
export function AccountEmpty({
  title,
  body,
  actionHref = "/search",
  actionLabel = "Find a train",
}: {
  title: string
  body: string
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-surface-subtle/40 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-background text-muted-foreground ring-1 ring-border">
        <SearchX aria-hidden="true" className="size-5" />
      </span>
      <h2 className="font-title text-title-md text-foreground">{title}</h2>
      <p className="max-w-sm font-body text-body-md text-muted-foreground">
        {body}
      </p>
      <Button
        className="mt-1 h-10 rounded-md px-4"
        render={<Link href={actionHref} />}
      >
        {actionLabel}
      </Button>
    </div>
  )
}

/** Failure state when the booking service cannot be read. */
export function AccountErrorState({ error }: { error: AccountError }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-danger-surface bg-danger-surface/40 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-background text-on-danger-surface ring-1 ring-danger-surface">
        <TriangleAlert aria-hidden="true" className="size-5" />
      </span>
      <h2 className="font-title text-title-md text-foreground">
        {error.title}
      </h2>
      <p className="max-w-md font-body text-body-md text-muted-foreground">
        {error.detail}
      </p>
    </div>
  )
}

/** Compact empty row used inside a payment or booking table. */
export function AccountEmptyRow({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 px-5 py-10 font-body text-body-md text-muted-foreground">
      <ReceiptText aria-hidden="true" className="size-4" />
      {message}
    </div>
  )
}
