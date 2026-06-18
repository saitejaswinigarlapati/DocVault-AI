"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Eye, EyeOff, Loader2, Lock, Mail, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  login,
  getOAuthUrl,
  validateEmail,
  validatePassword,
  validateLogin,
  type FieldErrors,
  type OAuthProvider,
} from "@/lib/auth"
import { DocVaultLogo } from "@/components/docvault-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { GoogleIcon, MicrosoftIcon } from "@/components/oauth-icons"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleEmailBlur() {
    setErrors((prev) => ({ ...prev, email: validateEmail(email) }))
  }

  function handlePasswordBlur() {
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateLogin({ email, password, rememberMe })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the errors before continuing.")
      return
    }

    setIsSubmitting(true)
    try {
      const { user } = await login({ email, password, rememberMe })
      toast.success(`Welcome back${user?.name ? `, ${user.name}` : ""}!`, {
        description: "Redirecting you to your dashboard…",
      })
      router.push("/dashboard")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong."
      toast.error("Sign in failed", { description: message })
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleOAuth(provider: OAuthProvider) {
    toast.info(`Continuing with ${provider === "google" ? "Google" : "Microsoft"}…`)
    // In a real app this would redirect to the provider's consent screen.
    // window.location.href = getOAuthUrl(provider)
    void getOAuthUrl(provider)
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

      {/* Centered form */}
      <div className="flex flex-1 items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md py-8"
        >
          <header className="mb-8">
            <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Welcome back to DocVault-AI
            </h1>
            <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
              Securely access your documents and AI-powered validation tools.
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
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={handleEmailBlur}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={cn(
                    "w-full rounded-lg border bg-background py-2.5 pl-10 pr-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring",
                    errors.email ? "border-destructive focus:ring-destructive/40" : "border-input",
                  )}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="flex items-center gap-1.5 text-sm text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={handlePasswordBlur}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={cn(
                    "w-full rounded-lg border bg-background py-2.5 pl-10 pr-11 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring",
                    errors.password ? "border-destructive focus:ring-destructive/40" : "border-input",
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="flex items-center gap-1.5 text-sm text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember me */}
            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                name="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 rounded border-input text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              Remember me for 30 days
            </label>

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
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:underline"
            >
              Create account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            By signing in, you agree to our{" "}
            <a href="#" className="underline underline-offset-2 transition-colors hover:text-foreground">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="underline underline-offset-2 transition-colors hover:text-foreground">
              Privacy Policy
            </a>
            .
          </p>
        </motion.div>
      </div>
    </div>
  )
}
