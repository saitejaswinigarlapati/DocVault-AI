import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"
import { LoginForm } from "@/components/login-form"

export const metadata: Metadata = {
  title: "Sign in · DocVault-AI",
  description: "Securely access your documents and AI-powered validation tools.",
}

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  )
}
