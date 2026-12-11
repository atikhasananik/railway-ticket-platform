"use client"

import { ChevronDown, Loader2, ShieldCheck, Ticket } from "lucide-react"
import { useRef, useState } from "react"

import {
  BookingsEmptyState,
  BookingsErrorState,
  BookingsTableSkeleton,
} from "@/components/dashboard/bookings/BookingsStates"
import { BookingsMobileList } from "@/components/dashboard/bookings/BookingsMobileList"
import { BookingsTable } from "@/components/dashboard/bookings/BookingsTable"
import { BookingsToolbar } from "@/components/dashboard/bookings/BookingsToolbar"
import { CancelBookingDialog } from "@/components/dashboard/bookings/CancelBookingDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { fetchBookingsPage } from "@/lib/bookings/api"
import {
  emptyBookingFilters,
  type BookingFilters,
  type BookingsError,
  type BookingsPage,
  type CancelBookingResult,
  type ListedBooking,
} from "@/lib/bookings/types"

type BookingsViewProps = {
  role: "Admin" | "Operator"
  initialFilters: BookingFilters
  initialPage: BookingsPage | null
  initialError: BookingsError | null
}

function appendUnique(
  current: ListedBooking[],
  incoming: ListedBooking[]
): ListedBooking[] {
  const seen = new Set(current.map((booking) => booking.reference))
  return [
    ...current,
    ...incoming.filter((booking) => !seen.has(booking.reference)),
  ]
}

function toPageError(error: unknown): BookingsError {
  return {
    status: 0,
    title: "Could not load bookings",
    detail:
      error instanceof Error
        ? error.message
        : "Check your connection and try again.",
  }
}

/**
 * P-25 booking search. The server component supplies the first authorised
 * page; later search, filter, and "load more" requests go through the
 * first-party session cookie and are checked again by the backend.
 *
 * `showTotal` follows the role: the API omits `totalMinor` for an Operator, so
 * the column is absent rather than empty. Every row still gets a cancel action;
 * the dialog re-reads the server preview before it enables the confirm button.
 */
export function BookingsView({
  role,
  initialFilters,
  initialPage,
  initialError,
}: BookingsViewProps) {
  const [filters, setFilters] = useState<BookingFilters>(initialFilters)
  const [search, setSearch] = useState(initialFilters.q)
  const [bookings, setBookings] = useState<ListedBooking[]>(
    initialPage?.bookings ?? []
  )
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialPage?.nextCursor ?? null
  )
  const [error, setError] = useState<BookingsError | null>(initialError)
  const [loading, setLoading] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<ListedBooking | null>(null)
  const requestId = useRef(0)

  const showTotal = role === "Admin"
  const homeHref = `/dashboard/${role === "Admin" ? "admin" : "operator"}`
  const hasFilters =
    filters.q !== "" ||
    filters.state !== "all" ||
    filters.from !== "" ||
    filters.to !== ""

  const summary =
    bookings.length === 0
      ? "No bookings to show"
      : `${bookings.length} ${
          bookings.length === 1 ? "booking" : "bookings"
        } · newest first`

  async function load(
    nextFilters: BookingFilters,
    cursor?: string,
    append = false
  ) {
    const id = ++requestId.current
    setLoading(true)
    setError(null)

    try {
      const page = await fetchBookingsPage(nextFilters, cursor)
      if (id !== requestId.current) return

      setBookings((current) =>
        append ? appendUnique(current, page.bookings) : page.bookings
      )
      setNextCursor(page.nextCursor)
    } catch (caught) {
      if (id !== requestId.current) return

      setError(toPageError(caught))
      if (!append) {
        setBookings([])
        setNextCursor(null)
      }
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }

  function applyFilters(next: BookingFilters) {
    setFilters(next)
    setSearch(next.q)
    void load(next)
  }

  function submitSearch() {
    applyFilters({ ...filters, q: search.trim() })
  }

  function clearSearch() {
    setSearch("")
    applyFilters({ ...filters, q: "" })
  }

  function clearAll() {
    applyFilters(emptyBookingFilters)
  }

  function loadMore() {
    if (!nextCursor || loading) return
    void load(filters, nextCursor, true)
  }

  /** Replace the cancelled row in place, so its new state is visible at once. */
  function applyCancellation(result: CancelBookingResult) {
    setBookings((current) =>
      current.map((booking) =>
        booking.reference === result.booking.reference
          ? result.booking
          : booking
      )
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile text-foreground sm:text-headline-lg">
              Bookings
            </h1>
            <Badge
              variant="outline"
              className="gap-1 border-primary/20 bg-primary/5 font-label text-label-sm text-primary"
            >
              {role === "Admin" ? (
                <ShieldCheck aria-hidden="true" />
              ) : (
                <Ticket aria-hidden="true" />
              )}
              {role === "Admin" ? "Admin view" : "Operator view"}
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl font-body text-body-md text-muted-foreground">
            Every booking, newest first, with its purchaser, train, travel date,
            and state. Staff can cancel a live booking; any captured amount is
            refunded automatically.
            {role === "Admin"
              ? " The booking total is shown in takas."
              : " Amounts are withheld from the Operator view."}
          </p>
        </div>
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-0 py-0">
          <BookingsToolbar
            search={search}
            filters={filters}
            loading={loading}
            hasFilters={hasFilters}
            summary={summary}
            onSearchChange={setSearch}
            onSearchSubmit={submitSearch}
            onClearSearch={clearSearch}
            onClearFilters={clearAll}
            onStateChange={(state) => applyFilters({ ...filters, state })}
            onFromChange={(from) => applyFilters({ ...filters, from })}
            onToChange={(to) => applyFilters({ ...filters, to })}
          />
        </CardHeader>

        <CardContent className="p-0">
          {error ? (
            <BookingsErrorState
              error={error}
              signInHref={`${homeHref}/bookings`}
              homeHref={homeHref}
              onRetry={() => void load(filters)}
            />
          ) : loading && bookings.length === 0 ? (
            <BookingsTableSkeleton />
          ) : bookings.length === 0 ? (
            <BookingsEmptyState filtered={hasFilters} onClear={clearAll} />
          ) : (
            <>
              <div className="hidden xl:block">
                <BookingsTable
                  bookings={bookings}
                  loading={loading}
                  showTotal={showTotal}
                  onCancel={setCancelTarget}
                />
              </div>
              <div className="xl:hidden">
                <BookingsMobileList
                  bookings={bookings}
                  loading={loading}
                  showTotal={showTotal}
                  onCancel={setCancelTarget}
                />
              </div>
            </>
          )}
        </CardContent>

        {!error && bookings.length > 0 ? (
          <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
            {nextCursor ? (
              <Button
                variant="outline"
                size="lg"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <ChevronDown aria-hidden="true" />
                )}
                Load more
              </Button>
            ) : (
              <span className="font-label text-label-sm text-muted-foreground">
                End of list
              </span>
            )}
          </div>
        ) : null}
      </Card>

      {cancelTarget ? (
        <CancelBookingDialog
          key={cancelTarget.reference}
          booking={cancelTarget}
          role={role}
          onClose={() => setCancelTarget(null)}
          onCancelled={applyCancellation}
        />
      ) : null}
    </div>
  )
}
