import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/AuthShell"
import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata: Metadata = {
  title: "Create account — Railway",
  description:
    "Create a Railway account to book Bangladesh Railway tickets and keep every ticket in one place.",
}

/** P-13 Create account. */
export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  )
}
