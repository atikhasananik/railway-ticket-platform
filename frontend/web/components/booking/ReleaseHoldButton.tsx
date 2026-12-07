"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"

import { releaseSeatHold } from "@/lib/seats/api"

type ReleaseHoldButtonProps = {
  reference: string
  href: string
  label?: string
}

/**
 * Releases the server-side hold before navigating away. The navigation still
 * happens if the release fails, because the hold expires on its own.
 */
export function ReleaseHoldButton({
  reference,
  href,
  label = "Back to seats",
}: ReleaseHoldButtonProps) {
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)

  async function leave() {
    if (leaving) return
    setLeaving(true)

    try {
      await releaseSeatHold(reference)
    } catch {
      // The hold still expires server-side; never trap the visitor here.
    } finally {
      router.push(href)
    }
  }

  return (
    <button
      type="button"
      onClick={leave}
      disabled={leaving}
      className="inline-flex w-fit items-center gap-2 rounded-md font-label text-label-lg text-primary hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
    >
      {leaving ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <ArrowLeft aria-hidden="true" className="size-4" />
      )}
      {leaving ? "Releasing seats…" : label}
    </button>
  )
}
