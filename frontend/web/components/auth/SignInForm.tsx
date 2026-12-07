"use client"

import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { Field, inputClass } from "@/components/auth/form-field"
import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type FieldName = "email" | "password"

type FieldErrors = Partial<Record<FieldName, string>>

const fieldNames: FieldName[] = ["email", "password"]

/**
 * P-12 Sign in. Authenticates through Better Auth (`/sign-in/email`, proxied
 * to the Express API) and leaves the session cookie first-party.
 *
 * `next` is an optional same-site path to return to, used when the seat step
 * sends a guest here before holding seats.
 */
export function SignInForm({ next }: { next?: string }) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting">("idle")

  function validate(): FieldErrors {
    const next: FieldErrors = {}

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address."
    }
    if (password.length === 0) {
      next.password = "Enter your password."
    }

    return next
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const nextErrors = validate()
    setErrors(nextErrors)
    const firstError = fieldNames.find((name) => nextErrors[name])
    if (firstError) {
      document.getElementById(firstError)?.focus()
      return
    }

    setStatus("submitting")

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      })

      if (error) {
        setFormError(
          error.status === 429
            ? "Too many sign-in attempts. Wait a minute, then try again."
            : "Email or password is incorrect. Try again."
        )
        setStatus("idle")
        return
      }

      const destination =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/"

      router.push(destination)
      router.refresh()
    } catch {
      setFormError(
        "We could not reach the server. Check your connection and try again."
      )
      setStatus("idle")
    }
  }

  return (
    <section className="w-full rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-sm text-foreground">
          Sign in
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          Welcome back. Sign in to manage your bookings.
        </p>
      </div>

      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={status === "submitting"}
        className="mt-6 flex flex-col gap-4"
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/20 bg-danger-surface px-3 py-2.5 font-label text-label-md text-on-danger-surface"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formError}</span>
          </div>
        ) : null}

        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoFocus
            placeholder="rahim.uddin@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (errors.email) {
                setErrors((current) => ({ ...current, email: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClass(Boolean(errors.email))}
          />
        </Field>

        <Field id="password" label="Password" error={errors.password}>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errors.password) {
                  setErrors((current) => ({ ...current, password: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={cn(inputClass(Boolean(errors.password)), "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 shrink-0 rounded-sm border-border accent-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
            />
            <span className="font-label text-label-sm text-foreground">
              Remember me
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="font-label text-label-md font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={status === "submitting"}
          className="mt-1 h-11 w-full gap-2 text-sm font-semibold text-primary-foreground"
        >
          {status === "submitting" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {status === "submitting" ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4">
        <Link
          href="/register"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 w-full text-sm font-semibold"
          )}
        >
          Create an account
        </Link>
        <p className="text-center font-label text-label-sm text-muted-foreground">
          By continuing, you agree to the{" "}
          <Link
            href="/terms"
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
