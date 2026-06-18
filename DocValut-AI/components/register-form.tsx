"use client"

import { useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { AlertCircle, AtSign, Check, Eye, EyeOff, Loader2, Lock, Mail, User, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { register as registerAccount, getOAuthUrl, resendVerificationEmail, type OAuthProvider } from "@/lib/auth"
import {
  registerSchema,
  passwordRules,
  getPasswordScore,
  passwordStrengthLabels,
  type RegisterFormValues,
} from "@/lib/register-schema"
import { DocVaultLogo } from "@/components/docvault-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { GoogleIcon, MicrosoftIcon } from "@/components/oauth-icons"

const strengthBarColors = [
  "bg-destructive",
  "bg-destructive",
  "bg-amber-500",
  "bg-amber-400",
  "bg-emerald-500",
  "bg-emerald-500",
]

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)
  const [isResending, setIsResending] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { username: "", email: "", password: "", confirmPassword: "", terms: false as unknown as true },
  })

  const passwordValue = watch("password") ?? ""
  const score = getPasswordScore(passwordValue)

  async function onSubmit(values: RegisterFormValues) {
    try {
      const { email } = await registerAccount({
        username: values.username,
        email: values.email,
        password: values.password,
      })
      setRegisteredEmail(email)
      toast.success("Account created!", { description: "Check your inbox to verify your email." })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong."
      toast.error("Registration failed", { description: message })
    }
  }

  function handleOAuth(provider: OAuthProvider) {
    toast.info(`Continuing with ${provider === "google" ? "Google" : "Microsoft"}…`)
    void getOAuthUrl(provider)
  }

  async function handleResend() {
    if (!registeredEmail) return
    setIsResending(true)
    try {
      await resendVerificationEmail(registeredEmail)
      toast.success("Verification email sent", { description: `We re-sent the link to ${registeredEmail}.` })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong."
      toast.error("Couldn't resend email", { description: message })
    } finally {
      setIsResending(false)
    }
  }

  function handleChangeEmail() {
    setRegisteredEmail(null)
    reset()
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col px-5 py-8 sm:px-8 lg:px-12">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="lg:hidden">
          <DocVaultLogo size={36} />
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          {registeredEmail ? (
            <VerificationSent
              key="verification"
              email={registeredEmail}
              isResending={isResending}
              onResend={handleResend}
              onChangeEmail={handleChangeEmail}
            />
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full max-w-md py-8"
            >
              <header className="mb-8">
                <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Create your DocVault-AI account
                </h1>
                <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
                  Start securing, managing, and validating documents with AI.
                </p>
              </header>

              {/* OAuth */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <GoogleIcon className="size-5" />
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth("microsoft")}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <MicrosoftIcon className="size-5" />
                  Microsoft
                </button>
              </div>

              {/* Divider */}
              <div className="my-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  or continue with
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                {/* Username */}
                <Field
                  id="username"
                  label="Username"
                  icon={<User className="size-4" aria-hidden="true" />}
                  error={errors.username?.message}
                >
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    placeholder="jane_doe"
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={errors.username ? "username-error" : undefined}
                    className={inputClass(Boolean(errors.username))}
                    {...register("username")}
                  />
                </Field>

                {/* Email */}
                <Field
                  id="email"
                  label="Email address"
                  icon={<Mail className="size-4" aria-hidden="true" />}
                  error={errors.email?.message}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@company.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={inputClass(Boolean(errors.email))}
                    {...register("email")}
                  />
                </Field>

                {/* Password */}
                <Field
                  id="password"
                  label="Password"
                  icon={<Lock className="size-4" aria-hidden="true" />}
                  error={errors.password?.message}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  }
                >
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby="password-checklist"
                    className={cn(inputClass(Boolean(errors.password)), "pr-11")}
                    {...register("password")}
                  />
                </Field>

                {/* Strength meter + checklist */}
                {passwordValue.length > 0 && (
                  <div id="password-checklist" className="space-y-3 rounded-lg border border-border bg-muted/40 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-1.5 flex-1 gap-1" aria-hidden="true">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={cn(
                              "h-full flex-1 rounded-full transition-colors",
                              i < score ? strengthBarColors[score] : "bg-border",
                            )}
                          />
                        ))}
                      </div>
                      <span className="w-20 text-right text-xs font-medium text-muted-foreground">
                        {passwordStrengthLabels[score]}
                      </span>
                    </div>
                    <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {passwordRules.map((rule) => {
                        const passed = rule.test(passwordValue)
                        return (
                          <li
                            key={rule.id}
                            className={cn(
                              "flex items-center gap-1.5 text-xs",
                              passed ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                            )}
                          >
                            {passed ? (
                              <Check className="size-3.5 shrink-0" />
                            ) : (
                              <X className="size-3.5 shrink-0 opacity-60" />
                            )}
                            {rule.label}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}

                {/* Confirm password */}
                <Field
                  id="confirmPassword"
                  label="Confirm password"
                  icon={<Lock className="size-4" aria-hidden="true" />}
                  error={errors.confirmPassword?.message}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                      aria-pressed={showConfirm}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  }
                >
                  <input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                    className={cn(inputClass(Boolean(errors.confirmPassword)), "pr-11")}
                    {...register("confirmPassword")}
                  />
                </Field>

                {/* Terms */}
                <div className="space-y-1.5">
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-foreground">
                    <input
                      type="checkbox"
                      aria-invalid={Boolean(errors.terms)}
                      aria-describedby={errors.terms ? "terms-error" : undefined}
                      className="mt-0.5 size-4 rounded border-input text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      {...register("terms")}
                    />
                    <span className="leading-relaxed">
                      I agree to the{" "}
                      <Link href="#" className="font-medium text-primary underline-offset-2 hover:underline">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link href="#" className="font-medium text-primary underline-offset-2 hover:underline">
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                  {errors.terms && (
                    <p id="terms-error" className="flex items-center gap-1.5 text-sm text-destructive">
                      <AlertCircle className="size-3.5 shrink-0" />
                      {errors.terms.message}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileTap={{ scale: 0.99 }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating account…
                    </>
                  ) : (
                    "Create account"
                  )}
                </motion.button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:underline"
                >
                  Sign in
                </Link>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Reusable field wrapper                                                    */
/* -------------------------------------------------------------------------- */

function inputClass(hasError: boolean) {
  return cn(
    "w-full rounded-lg border bg-background py-2.5 pl-10 pr-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring",
    hasError ? "border-destructive focus:ring-destructive/40" : "border-input",
  )
}

function Field({
  id,
  label,
  icon,
  error,
  trailing,
  children,
}: {
  id: string
  label: string
  icon: React.ReactNode
  error?: string
  trailing?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
        {children}
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
          <AlertCircle className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Verification sent screen                                                  */
/* -------------------------------------------------------------------------- */

function VerificationSent({
  email,
  isResending,
  onResend,
  onChangeEmail,
}: {
  email: string
  isResending: boolean
  onResend: () => void
  onChangeEmail: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-md py-8 text-center"
    >
      <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
        <Mail className="size-8" aria-hidden="true" />
      </div>
      <h1 className="mt-6 text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Check your inbox
      </h1>
      <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
        We&apos;ve sent a verification link to{" "}
        <span className="font-medium text-foreground">{email}</span>. Please verify your account before signing in.
      </p>

      <div className="mt-8 space-y-3">
        <button
          type="button"
          onClick={onResend}
          disabled={isResending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isResending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending…
            </>
          ) : (
            "Resend verification email"
          )}
        </button>
        <button
          type="button"
          onClick={onChangeEmail}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <AtSign className="size-4" />
          Change email
        </button>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already verified?{" "}
        <Link
          href="/login"
          className="font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:underline"
        >
          Sign in
        </Link>
      </p>
    </motion.div>
  )
}
