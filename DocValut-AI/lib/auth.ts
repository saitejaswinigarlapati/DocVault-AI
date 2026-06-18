import axios, { type AxiosInstance, AxiosError } from "axios"

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface LoginCredentials {
  email: string
  password: string
  rememberMe: boolean
}

export interface AuthUser {
  id: string
  email: string
  name: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export interface FieldErrors {
  email?: string
  password?: string
}

export type OAuthProvider = "google" | "microsoft"

export interface RegisterPayload {
  username: string
  email: string
  password: string
}

export interface RegisterResponse {
  message: string
  email: string
}

/* -------------------------------------------------------------------------- */
/*  Validation                                                                */
/* -------------------------------------------------------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Email is required."
  if (!EMAIL_REGEX.test(email.trim())) return "Enter a valid email address."
  return undefined
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required."
  if (password.length < 8) return "Password must be at least 8 characters."
  return undefined
}

export function validateLogin(credentials: LoginCredentials): FieldErrors {
  const errors: FieldErrors = {}
  const emailError = validateEmail(credentials.email)
  const passwordError = validatePassword(credentials.password)
  if (emailError) errors.email = emailError
  if (passwordError) errors.password = passwordError
  return errors
}

/* -------------------------------------------------------------------------- */
/*  Axios client (prepared for JWT auth)                                      */
/* -------------------------------------------------------------------------- */

export const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
})

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("docvault_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

/* -------------------------------------------------------------------------- */
/*  API calls                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Authenticate a user against the backend.
 *
 * Example integration:
 *   POST /api/auth/login
 *   body: { email, password, rememberMe }
 *   returns: { token, user }
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  try {
    const { data } = await api.post<LoginResponse>("/api/auth/login", credentials)

    // Persist the JWT for subsequent authenticated requests.
    if (typeof window !== "undefined" && data?.token) {
      const storage = credentials.rememberMe ? window.localStorage : window.sessionStorage
      storage.setItem("docvault_token", data.token)
    }

    return data
  } catch (error) {
    throw normalizeError(error)
  }
}

/**
 * Register a new account.
 *
 *   POST /api/auth/register
 *   body: { username, email, password }
 *   returns: { message, email }
 *
 * On success the backend sends a verification email (see sendVerificationEmail).
 */
export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  try {
    const { data } = await api.post<RegisterResponse>("/api/auth/register", payload)
    // The backend typically triggers this automatically; called here for clarity.
    // await sendVerificationEmail(payload.email)
    return data ?? { message: "Account created.", email: payload.email }
  } catch (error) {
    throw normalizeError(error)
  }
}

/** POST /api/auth/send-verification-email */
export async function sendVerificationEmail(email: string): Promise<void> {
  try {
    await api.post("/api/auth/send-verification-email", { email })
  } catch (error) {
    throw normalizeError(error)
  }
}

/** POST /api/auth/resend-verification-email */
export async function resendVerificationEmail(email: string): Promise<void> {
  try {
    await api.post("/api/auth/resend-verification-email", { email })
  } catch (error) {
    throw normalizeError(error)
  }
}

/** POST /api/auth/verify-email — called from the link in the verification email. */
export async function verifyEmail(token: string): Promise<void> {
  try {
    await api.post("/api/auth/verify-email", { token })
  } catch (error) {
    throw normalizeError(error)
  }
}

export function getOAuthUrl(provider: OAuthProvider): string {
  const base = process.env.NEXT_PUBLIC_API_URL ?? ""
  return `${base}/api/auth/${provider}`
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function normalizeError(error: unknown): Error {
  if (error instanceof AxiosError) {
    const message =
      (error.response?.data as { message?: string } | undefined)?.message ??
      (error.code === "ECONNABORTED" ? "Request timed out. Please try again." : undefined) ??
      "Something went wrong. Please try again."
    return new Error(message)
  }
  return new Error("An unexpected error occurred. Please try again.")
}
