import Link from "next/link"

import { BrandMark } from "@/components/shared/BrandMark"
import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
}

/**
 * Header brand lockup: mark, wordmark, and the "Bangladesh" eyebrow
 * (desktop only, matching the design reference).
 */
export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Railway booking home"
      className={cn(
        "flex items-center gap-gutter-sm rounded-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
        className
      )}
    >
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="font-headline text-lg font-medium tracking-tight text-navy md:text-xl">
          RAILWAY
        </span>
        <span className="hidden font-label text-[11px] tracking-wider text-muted-foreground uppercase md:block">
          Bangladesh
        </span>
      </span>
    </Link>
  )
}
