import type { Metadata } from "next"

import { HelpCenter } from "@/components/help/HelpCenter"

export const metadata: Metadata = {
  title: "Help and FAQ — Railway",
  description:
    "Answers about booking, payment, tickets, cancellation, refunds, and your Railway account.",
}

/** P-21 Help and FAQ. */
export default function HelpPage() {
  return <HelpCenter />
}
