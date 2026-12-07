"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import type { BookingDraft } from "@/lib/booking/draft"

type BookingDraftContextValue = {
  draft: BookingDraft | null
  saveDraft: (draft: BookingDraft) => void
  clearDraft: () => void
}

const BookingDraftContext = createContext<BookingDraftContextValue | null>(null)

/**
 * Keeps the checkout draft in the layout so passenger and review steps share
 * it across client navigation. Deliberately in-memory: a reload starts over,
 * and nothing is written to storage or the server.
 */
export function BookingDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft | null>(null)

  const saveDraft = useCallback((next: BookingDraft) => {
    setDraft(next)
  }, [])

  const clearDraft = useCallback(() => {
    setDraft(null)
  }, [])

  const value = useMemo(
    () => ({ draft, saveDraft, clearDraft }),
    [draft, saveDraft, clearDraft]
  )

  return (
    <BookingDraftContext.Provider value={value}>
      {children}
    </BookingDraftContext.Provider>
  )
}

export function useBookingDraft(): BookingDraftContextValue {
  const context = useContext(BookingDraftContext)

  if (!context) {
    throw new Error("useBookingDraft must be used within BookingDraftProvider")
  }

  return context
}
