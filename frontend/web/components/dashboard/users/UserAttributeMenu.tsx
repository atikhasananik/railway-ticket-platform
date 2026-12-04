"use client"

import { ChevronDown } from "lucide-react"
import { useState, type ReactNode } from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type AttributeOption = {
  value: string
  label: string
}

type UserAttributeMenuProps = {
  label: string
  subject: string
  value: string
  options: readonly AttributeOption[]
  onSelect: (value: string) => void
  children: ReactNode
}

/**
 * Badge with a dropdown. Picking a value only calls `onSelect`; the parent
 * opens the confirmation dialog and saves the change.
 */
export function UserAttributeMenu({
  label,
  subject,
  value,
  options,
  onSelect,
  children,
}: UserAttributeMenuProps) {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={`Change ${label} for ${subject}`}
        className="group inline-flex items-center gap-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        {children}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 text-muted-foreground"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            setOpen(false)
            if (typeof next === "string" && next !== value) {
              onSelect(next)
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
