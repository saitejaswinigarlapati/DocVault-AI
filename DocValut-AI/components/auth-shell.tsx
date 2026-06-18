import type { ReactNode } from "react"
import { BrandingPanel } from "@/components/branding-panel"

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen w-full bg-gradient-to-br from-background via-background to-accent/40">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Branding — desktop only */}
        <section className="hidden lg:block">
          <BrandingPanel />
        </section>

        {/* Form content */}
        <section className="flex min-h-screen items-stretch">{children}</section>
      </div>
    </main>
  )
}
