import { AlertCircle } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Shared input styling for the authentication forms. */
export function inputClass(hasError: boolean) {
  return cn(
    "h-11 w-full rounded-md border bg-surface px-3 font-body text-body-md text-foreground shadow-xs transition-colors duration-150",
    "placeholder:text-muted-foreground/60 focus:ring-2 focus:outline-none",
    "disabled:cursor-not-allowed disabled:bg-surface-subtle",
    hasError
      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
      : "border-border focus:border-primary focus:ring-primary/20"
  )
}

type FieldProps = {
  id: string
  label: string
  optional?: boolean
  hint?: string
  error?: string
  children: ReactNode
}

/** Label, control, and inline error/hint used by the authentication forms. */
export function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-label text-label-lg text-foreground">
        {label}
        {optional ? (
          <span className="ml-1.5 font-label text-label-sm font-normal text-muted-foreground">
            optional
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-center gap-1.5 font-label text-label-sm text-destructive"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="font-label text-label-sm text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}
