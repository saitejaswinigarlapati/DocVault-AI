import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"
import { RegisterForm } from "@/components/register-form"

export const metadata: Metadata = {
  title: "Create account · DocVault-AI",
  description: "Start securing, managing, and validating documents with AI.",
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  )
}
