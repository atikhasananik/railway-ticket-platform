"use client"

import { AlertCircle, Check, ChevronDown, Loader2 } from "lucide-react"
import Link from "next/link"
import { useState, type FormEvent, type ReactNode } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type FieldName =
  "fullName" | "email" | "phone" | "password" | "confirmPassword" | "terms"

type FieldErrors = Partial<Record<FieldName, string>>

type Values = {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  language: "en" | "bn"
  terms: boolean
}

const initialValues: Values = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  language: "en",
  terms: false,
}

const fieldNames: FieldName[] = [
  "fullName",
  "email",
  "phone",
  "password",
  "confirmPassword",
  "terms",
]

function isFieldName(value: string): value is FieldName {
  return fieldNames.includes(value as FieldName)
}

function inputClass(hasError: boolean) {
  return cn(
    "h-11 w-full rounded-md border bg-surface px-3 font-body text-body-md text-foreground shadow-xs transition-colors duration-150",
    "placeholder:text-muted-foreground/60 focus:ring-2 focus:outline-none",
    "disabled:cursor-not-allowed disabled:bg-surface-subtle",
    hasError
      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
      : "border-border focus:border-primary focus:ring-primary/20"
  )
}

type FieldProps = {
  id: string
  label: string
  optional?: boolean
  hint?: string
  error?: string
  children: ReactNode
}

function Field({ id, label, optional, hint, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-label text-label-lg text-foreground">
        {label}
        {optional ? (
          <span className="ml-1.5 font-label text-label-sm font-normal text-muted-foreground">
            optional
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-center gap-1.5 font-label text-label-sm text-destructive"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="font-label text-label-sm text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Create-account form backed by Better Auth (`POST /api/v1/auth/register`,
 * proxied to the Express API). Every new account is created as a Passenger by
 * the server; role assignment is not part of this form.
 */
export function RegisterForm() {
  const [values, setValues] = useState<Values>(initialValues)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle"
  )
  const [createdEmail, setCreatedEmail] = useState("")

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    if (isFieldName(key)) {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {}

    if (values.fullName.trim().length < 2) {
      next.fullName = "Enter your full name."
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter a valid email address."
    }
    if (values.phone.trim() && values.phone.trim().length < 6) {
      next.phone = "Enter a valid phone number or leave it blank."
    }
    if (values.password.length < 8) {
      next.password = "Use at least 8 characters."
    }
    if (values.confirmPassword !== values.password) {
      next.confirmPassword = "Passwords do not match."
    }
    if (!values.terms) {
      next.terms = "Accept the terms to create an account."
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
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
          ...(values.fullName.trim()
            ? { fullName: values.fullName.trim() }
            : {}),
          ...(values.phone.trim() ? { phone: values.phone.trim() } : {}),
          language: values.language,
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        user?: { email?: string }
        detail?: string
        errors?: { field?: string; message?: string }[]
      } | null

      if (!response.ok) {
        const serverErrors: FieldErrors = {}
        for (const issue of payload?.errors ?? []) {
          if (issue.field && issue.message && isFieldName(issue.field)) {
            serverErrors[issue.field] = issue.message
          }
        }
        setErrors(serverErrors)
        setFormError(
          payload?.detail ?? "We could not create your account. Try again."
        )
        setStatus("idle")
        return
      }

      setCreatedEmail(payload?.user?.email ?? values.email.trim())
      setStatus("success")
    } catch {
      setFormError(
        "We could not reach the server. Check your connection and try again."
      )
      setStatus("idle")
    }
  }

  if (status === "success") {
    const firstName = values.fullName.trim().split(/\s+/)[0]

    return (
      <section
        aria-live="polite"
        className="w-full rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-headline text-headline-sm text-foreground">
            Welcome aboard{firstName ? `, ${firstName}` : ""}.
          </h1>
          <p className="mt-2 font-body text-body-md text-muted-foreground">
            Your account is ready and you are signed in as{" "}
            <span className="font-label font-semibold text-foreground">
              {createdEmail}
            </span>
            . New accounts start as Passenger; an Admin can grant Operator or
            Admin access later.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg" }), "h-11 w-full")}
          >
            Go to home
          </Link>
          <p className="text-center font-label text-label-sm text-muted-foreground">
            You can book tickets right away.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="w-full rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-sm text-foreground">
          Create your account
        </h1>
        <p className="font-body text-body-md text-muted-foreground">
          Book faster and keep all your tickets in one place.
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

        <Field id="fullName" label="Full name" error={errors.fullName}>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Rahim Uddin"
            value={values.fullName}
            onChange={(event) => update("fullName", event.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className={inputClass(Boolean(errors.fullName))}
          />
        </Field>

        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="rahim.uddin@example.com"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClass(Boolean(errors.email))}
          />
        </Field>

        <Field
          id="phone"
          label="Phone"
          optional
          hint="Used for booking updates, if you add one."
          error={errors.phone}
        >
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+880 1712 345678"
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
            className={cn(
              inputClass(Boolean(errors.phone)),
              "font-mono tabular-nums"
            )}
          />
        </Field>

        <Field
          id="password"
          label="Password"
          hint="Use at least 8 characters. A longer passphrase is stronger."
          error={errors.password}
        >
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={values.password}
            onChange={(event) => update("password", event.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "password-error" : "password-hint"
            }
            className={inputClass(Boolean(errors.password))}
          />
        </Field>

        <Field
          id="confirmPassword"
          label="Confirm password"
          error={errors.confirmPassword}
        >
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={values.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword ? "confirmPassword-error" : undefined
            }
            className={inputClass(Boolean(errors.confirmPassword))}
          />
        </Field>

        <Field id="language" label="Preferred language">
          <div className="relative">
            <select
              id="language"
              name="language"
              value={values.language}
              onChange={(event) =>
                update("language", event.target.value as Values["language"])
              }
              className={cn(inputClass(false), "appearance-none pr-9")}
            >
              <option value="en">English</option>
              <option value="bn">বাংলা</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </Field>

        <div className="flex flex-col gap-2">
          <div className="flex min-h-11 items-center gap-2.5">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              checked={values.terms}
              onChange={(event) => update("terms", event.target.checked)}
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={errors.terms ? "terms-error" : undefined}
              className="size-4 shrink-0 rounded-sm border-border accent-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
            />
            <label
              htmlFor="terms"
              className="font-label text-label-sm text-foreground"
            >
              I agree to the{" "}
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
            </label>
          </div>
          {errors.terms ? (
            <p
              id="terms-error"
              className="flex items-center gap-1.5 font-label text-label-sm text-destructive"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {errors.terms}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          disabled={status === "submitting"}
          className="mt-1 h-11 w-full gap-2 text-sm font-semibold text-primary-foreground"
        >
          {status === "submitting" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Create account
        </Button>

        <p className="text-center font-label text-label-sm text-muted-foreground">
          New accounts start as Passenger. An Admin can change your role later.
        </p>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-center">
        <span className="font-label text-label-md text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
          >
            Sign in
          </Link>
        </span>
      </div>
    </section>
  )
}
