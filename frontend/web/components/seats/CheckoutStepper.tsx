import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const steps = ["Journey", "Seats", "Passengers", "Review"] as const

/**
 * Four-step checkout progress for P-04. The seat page is step 2; the first
 * step is shown as complete because the visitor arrived from a journey search.
 */
export function CheckoutStepper() {
  return (
    <nav
      aria-label="Booking progress"
      className="flex items-center border-y border-border py-3"
    >
      <span className="font-label text-label-lg text-foreground md:hidden">
        Step 2 of 4 · Seats
      </span>

      <ol className="hidden items-center gap-2 md:flex">
        {steps.map((step, index) => {
          const number = index + 1
          const done = number < 2
          const current = number === 2

          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="mr-1 h-px w-6 bg-border" />
              ) : null}
              <span
                aria-current={current ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 font-label text-label-md",
                  current
                    ? "font-semibold text-primary"
                    : done
                      ? "text-on-success-surface"
                      : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full font-label text-label-sm tabular-nums",
                    current
                      ? "bg-primary text-on-primary"
                      : done
                        ? "bg-success-surface text-on-success-surface"
                        : "bg-surface-subtle text-foreground"
                  )}
                >
                  {done ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    number
                  )}
                </span>
                {step}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
