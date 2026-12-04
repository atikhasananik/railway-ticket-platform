import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/AuthShell"
import { SignInForm } from "@/components/auth/SignInForm"

export const metadata: Metadata = {
  title: "Sign in — Railway",
  description:
    "Sign in to your Railway account to manage bookings and keep every ticket in one place.",
}

/** P-12 Sign in. */
export default function LoginPage() {
  return (
    <AuthShell>
      <SignInForm />
    </AuthShell>
  )
}
