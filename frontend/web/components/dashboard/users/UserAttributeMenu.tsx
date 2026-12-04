"use client"

import { ChevronDown } from "lucide-react"
import { useState, type ReactNode } from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type AttributeOption<T extends string> = {
  value: T
  label: string
}

type UserAttributeMenuProps<T extends string> = {
  label: string
  subject: string
  /** Current value; it may be a system state that is not in `options`. */
  value: string
  options: readonly AttributeOption<T>[]
  onSelect: (value: T) => void
  children: ReactNode
  disabled?: boolean
}

/**
 * A badge-shaped dropdown used in the users table. Choosing a different value
 * only raises the change; the parent opens a confirmation dialog and performs
 * the mutation after the Admin confirms.
 */
export function UserAttributeMenu<T extends string>({
  label,
  subject,
  value,
  options,
  onSelect,
  children,
  disabled = false,
}: UserAttributeMenuProps<T>) {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={`Change ${label} for ${subject}`}
        disabled={disabled}
        className="group inline-flex items-center gap-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
      >
        {children}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 text-muted-foreground transition-transform duration-150 group-data-[popup-open]:rotate-180"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuLabel>Change {label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            setOpen(false)
            if (typeof next === "string" && next !== value) {
              onSelect(next as T)
            }
          }}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
