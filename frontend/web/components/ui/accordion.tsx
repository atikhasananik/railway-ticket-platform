"use client"

import { ChevronDown } from "lucide-react"
import { motion, type Transition } from "motion/react"
import { createContext, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { duration, easing } from "@/lib/motion/tokens"
import { cn } from "cn"

type AccordionRootContextValue = {
  openValues: string[]
  toggle: (itemValue: string) => void
}

const AccordionRootContext = createContext<AccordionRootContextValue | null>(
  null
)

type AccordionItemContextValue = {
  open: boolean
  toggle: () => void
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(
  null
)

function useAccordionRootContext(): AccordionRootContextValue {
  const context = useContext(AccordionRootContext)
  if (context === null) {
    throw new Error("Accordion components must be used within an Accordion.")
  }
  return context
}

function useAccordionItemContext(): AccordionItemContextValue {
  const context = useContext(AccordionItemContext)
  if (context === null) {
    throw new Error(
      "Accordion components must be used within an AccordionItem."
    )
  }
  return context
}

export type AccordionProps = {
  type?: "single" | "multiple"
  defaultValue?: string[]
  value?: string[]
  onValueChange?: (value: string[]) => void
  collapsible?: boolean
  className?: string
  children?: ReactNode
}

export function Accordion({
  type = "single",
  defaultValue,
  value,
  onValueChange,
  collapsible = false,
  className,
  children,
}: AccordionProps) {
  const [internalValue, setInternalValue] = useState<string[]>(
    defaultValue ?? []
  )
  const isControlled = value !== undefined
  const openValues = isControlled ? (value ?? []) : internalValue

  function commit(next: string[]) {
    if (!isControlled) {
      setInternalValue(next)
    }
    onValueChange?.(next)
  }

  function toggle(itemValue: string) {
    if (type === "multiple") {
      commit(
        openValues.includes(itemValue)
          ? openValues.filter((open) => open !== itemValue)
          : [...openValues, itemValue]
      )
      return
    }

    if (openValues.includes(itemValue)) {
      if (collapsible) {
        commit([])
      }
      return
    }

    commit([itemValue])
  }

  const context = { openValues, toggle }

  return (
    <AccordionRootContext.Provider value={context}>
      <div
        className={cn("divide-y divide-border", className)}
        data-slot="accordion"
      >
        {children}
      </div>
    </AccordionRootContext.Provider>
  )
}

type AccordionItemProps = {
  value: string
  className?: string
  children?: ReactNode
}

export function AccordionItem({
  value,
  className,
  children,
}: AccordionItemProps) {
  const { openValues, toggle } = useAccordionRootContext()
  const open = openValues.includes(value)

  const itemContext = useMemo(
    () => ({ open, toggle: () => toggle(value) }),
    [open, toggle, value]
  )

  return (
    <AccordionItemContext.Provider value={itemContext}>
      <div data-slot="accordion-item" className={cn("p-gutter-xl", className)}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  )
}

type AccordionTriggerProps = {
  value: string
  className?: string
  children?: ReactNode
}

export function AccordionTrigger({
  value,
  className,
  children,
}: AccordionTriggerProps) {
  const { open, toggle } = useAccordionItemContext()

  return (
    <button
      type="button"
      id={`faq-trigger-${value}`}
      aria-expanded={open}
      aria-controls={`faq-panel-${value}`}
      onClick={() => toggle()}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-gutter-md rounded-md text-left font-title text-title-md text-on-surface transition-colors duration-200 outline-none hover:bg-transparent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none",
        className
      )}
    >
      <span className="flex-1 text-left">{children}</span>
      <ChevronDown
        className={cn(
          "size-5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
          open && "rotate-180"
        )}
        aria-hidden="true"
      />
    </button>
  )
}

type AccordionContentProps = {
  value: string
  className?: string
  children?: ReactNode
}

export function AccordionContent({
  value,
  className,
  children,
}: AccordionContentProps) {
  const { open } = useAccordionItemContext()
  const reduce = usePrefersReducedMotion()

  const transition: Transition = reduce
    ? { duration: 0 }
    : {
        height: { duration: duration.base, ease: easing.standard },
        opacity: { duration: duration.instant, ease: easing.standard },
      }

  return (
    <motion.div
      id={`faq-panel-${value}`}
      role="region"
      aria-labelledby={`faq-trigger-${value}`}
      data-faq-panel=""
      initial={false}
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={transition}
      className={cn("overflow-hidden", className)}
    >
      <p className="pt-gutter-md font-body text-body-md text-muted-foreground">
        {children}
      </p>
    </motion.div>
  )
}
