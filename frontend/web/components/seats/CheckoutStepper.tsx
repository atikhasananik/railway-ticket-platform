import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const steps = ["Journey", "Seats", "Passengers", "Review"] as const

type CheckoutStepperProps = {
  /** Current step, 1-based. Defaults to the seat step. */
  current?: number
}

/** Four-step checkout progress for the P-04…P-06 screens. */
export function CheckoutStepper({ current = 2 }: CheckoutStepperProps) {
  const step = Math.min(Math.max(current, 1), steps.length)
  const label = steps[step - 1]

  return (
    <nav
      aria-label="Booking progress"
      className="flex items-center border-y border-border py-3"
    >
      <span className="font-label text-label-lg text-foreground md:hidden">
        Step {step} of {steps.length} · {label}
      </span>

      <ol className="hidden items-center gap-2 md:flex">
        {steps.map((name, index) => {
          const number = index + 1
          const done = number < step
          const active = number === step

          return (
            <li key={name} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="mr-1 h-px w-6 bg-border" />
              ) : null}
              <span
                aria-current={active ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 font-label text-label-md",
                  active
                    ? "font-semibold text-primary"
                    : done
                      ? "text-on-success-surface"
                      : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full font-label text-label-sm tabular-nums",
                    active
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
                {name}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
