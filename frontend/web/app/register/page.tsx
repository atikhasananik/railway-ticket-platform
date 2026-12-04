import type { Metadata } from "next"

import { RegisterForm } from "@/components/auth/RegisterForm"
import { Logo } from "@/components/shared/Logo"

export const metadata: Metadata = {
  title: "Create account — Railway",
  description:
    "Create a Railway account to book Bangladesh Railway tickets and keep every ticket in one place.",
}

/**
 * P-13 Create account. Centred card, brand above, no header or footer, and the
 * design-system rail pattern at 3% opacity behind the page.
 */
export default function RegisterPage() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
      <RailPattern />

      <div className="relative flex w-full max-w-[440px] flex-col items-center gap-6">
        <Logo />
        <RegisterForm />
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
