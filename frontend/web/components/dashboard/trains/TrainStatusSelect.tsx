"use client"

import { TRAIN_STATUS_OPTIONS } from "@/config/trains"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { TrainStatus } from "@/lib/trains/types"

type TrainStatusSelectProps = {
  /** Current train status. */
  value: TrainStatus
  /** Called with the newly picked status. */
  onChange: (status: TrainStatus) => void
  /** Train number, used for an accessible label. */
  trainNumber: string
  /** Disables the dropdown while a change is being saved. */
  disabled?: boolean
}

/**
 * Per-row status dropdown. Changing it only calls `onChange`; the parent saves
 * the change and refreshes. Simplest reusable wrapper over the shadcn Select.
 */
export function TrainStatusSelect({
  value,
  onChange,
  trainNumber,
  disabled,
}: TrainStatusSelectProps) {
  return (
    <Select
      items={TRAIN_STATUS_OPTIONS}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (next) onChange(next as TrainStatus)
      }}
    >
      <SelectTrigger
        aria-label={`Change status for train ${trainNumber}`}
        className="h-8 w-32"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {TRAIN_STATUS_OPTIONS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
