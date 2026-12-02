import { TrainFront } from "lucide-react"

import { cn } from "@/lib/utils"

type BrandMarkProps = {
  size?: "sm" | "md"
  className?: string
}

export function BrandMark({ size = "md", className }: BrandMarkProps) {
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-md bg-primary text-on-primary",
        size === "sm" ? "size-8" : "size-8 md:size-9",
        className
      )}
    >
      <TrainFront
        className={size === "sm" ? "size-[18px]" : "size-[18px] md:size-5"}
        aria-hidden="true"
      />
    </span>
  )
}
