import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { Logo } from "@/components/shared/Logo"

/**
 * Shared P-12…P-16 authentication layout: centred 440 px column, brand above,
 * rail-line pattern at 3% opacity, and a Back to home action.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-4 py-16 sm:px-6">
      <RailPattern />

      <Link
        href="/"
        className="absolute top-4 left-4 z-10 inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border bg-surface px-3 font-label text-label-md text-foreground shadow-xs transition-colors duration-150 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:top-6 sm:left-6"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to home
      </Link>

      <div className="relative flex w-full max-w-[440px] flex-col items-center gap-6">
        <Logo />
        {children}
      </div>
    </main>
  )
}

function RailPattern() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-primary opacity-[0.03]"
    >
      <defs>
        <pattern
          id="rail-track"
          width="72"
          height="72"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-12)"
        >
          <path
            d="M0 24h72M0 48h72"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M10 15v42M28 15v42M46 15v42M64 15v42"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#rail-track)" />
    </svg>
  )
}
