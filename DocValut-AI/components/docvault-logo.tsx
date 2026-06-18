import { FileText, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface DocVaultLogoProps {
  className?: string
  /** Size of the icon mark in pixels. */
  size?: number
  showWordmark?: boolean
  /** Render the wordmark in light colors (for use over the dark branding panel). */
  inverted?: boolean
}

export function DocVaultLogo({ className, size = 40, showWordmark = true, inverted = false }: DocVaultLogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className="relative flex shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <FileText style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={2} />
        <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-brand-cyan text-brand-navy ring-2 ring-card">
          <Sparkles className="size-2.5" strokeWidth={2.5} />
        </span>
      </div>
      {showWordmark && (
        <span
          className={cn(
            "text-lg font-semibold tracking-tight",
            inverted ? "text-primary-foreground" : "text-foreground",
          )}
        >
          DocVault
          <span className="text-brand-cyan">-AI</span>
        </span>
      )}
    </div>
  )
}
