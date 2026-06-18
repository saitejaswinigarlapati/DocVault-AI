import { z } from "zod"

/* -------------------------------------------------------------------------- */
/*  Password requirement checklist (used by the live strength meter)          */
/* -------------------------------------------------------------------------- */

export interface PasswordRule {
  id: string
  label: string
  test: (value: string) => boolean
}

export const passwordRules: PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "uppercase", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "lowercase", label: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /[0-9]/.test(v) },
  { id: "special", label: "One special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
]

/** Returns how many rules a password satisfies (0–5). */
export function getPasswordScore(value: string): number {
  return passwordRules.reduce((score, rule) => (rule.test(value) ? score + 1 : score), 0)
}

export const passwordStrengthLabels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"]

/* -------------------------------------------------------------------------- */
/*  Zod schema                                                                */
/* -------------------------------------------------------------------------- */

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters.")
      .max(20, "Username must be 20 characters or fewer.")
      .regex(/^[A-Za-z0-9_]+$/, "Only letters, numbers, and underscores are allowed."),
    email: z.string().min(1, "Email is required.").email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number.")
      .regex(/[^A-Za-z0-9]/, "Include at least one special character."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
    terms: z.literal(true, {
      errorMap: () => ({ message: "You must agree to the Terms of Service and Privacy Policy." }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
