import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/AuthShell"
import { SignInForm } from "@/components/auth/SignInForm"
import type { SearchParams } from "@/lib/search"

export const metadata: Metadata = {
  title: "Sign in — Railway",
  description:
    "Sign in to your Railway account to manage bookings and keep every ticket in one place.",
}

type LoginPageProps = {
  searchParams: Promise<SearchParams>
}

/** P-12 Sign in. `?next=` returns the visitor to the step that asked for auth. */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams
  const raw = query.next
  const value = Array.isArray(raw) ? raw[0] : raw
  const next =
    value && value.startsWith("/") && !value.startsWith("//")
      ? value
      : undefined

  return (
    <AuthShell>
      <SignInForm next={next} />
    </AuthShell>
  )
}
