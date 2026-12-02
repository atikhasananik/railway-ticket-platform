"use client"

import { ChevronDown } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"

import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { faqs } from "@/config/home"
import { duration, easing } from "@/lib/motion/tokens"
import { cn } from "@/lib/utils"

/**
 * FAQ list with height/opacity panels. Multiple items may stay open,
 * matching the native `<details>` behaviour this replaces. Panels stay in
 * the DOM so the no-JS stylesheet can reveal every answer.
 */
export function FaqAccordion() {
  const [open, setOpen] = useState<number[]>([])
  const reduce = useReducedMotion()

  function toggle(index: number) {
    setOpen((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index]
    )
  }

  return (
    <Stagger className="divide-y divide-border rounded-lg border border-border bg-surface">
      {faqs.map(({ question, answer }, index) => {
        const isOpen = open.includes(index)
        const buttonId = `faq-button-${index}`
        const panelId = `faq-panel-${index}`

        return (
          <StaggerItem key={question} className="p-gutter-xl">
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex w-full cursor-pointer items-center justify-between gap-gutter-md text-left font-title text-title-md text-on-surface focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <span>{question}</span>
                <ChevronDown
                  className={cn(
                    "size-5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                    isOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <motion.div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              data-faq-panel=""
              initial={false}
              animate={{
                height: isOpen ? "auto" : 0,
                opacity: isOpen ? 1 : 0,
              }}
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      height: {
                        duration: duration.base,
                        ease: easing.standard,
                      },
                      opacity: {
                        duration: duration.instant,
                        ease: easing.standard,
                      },
                    }
              }
              className="overflow-hidden"
            >
              <p className="pt-gutter-md font-body text-body-md text-muted-foreground">
                {answer}
              </p>
            </motion.div>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
