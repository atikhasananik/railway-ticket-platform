import type { ReactNode } from "react"

import { BookingDraftProvider } from "@/components/booking/BookingDraftProvider"

/**
 * Shared checkout shell for the passenger and review steps. The provider keeps
 * the in-memory draft alive across client navigation between those routes.
 */
export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return <BookingDraftProvider>{children}</BookingDraftProvider>
}
