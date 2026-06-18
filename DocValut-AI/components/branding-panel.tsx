"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { ShieldCheck, BrainCircuit, FileCheck2 } from "lucide-react"
import { DocVaultLogo } from "@/components/docvault-logo"

const features = [
  {
    icon: ShieldCheck,
    title: "Bank-grade security",
    description: "End-to-end encryption keeps every document locked down and audit-ready.",
  },
  {
    icon: BrainCircuit,
    title: "AI-powered validation",
    description: "Automatically extract, verify, and flag issues across thousands of files.",
  },
  {
    icon: FileCheck2,
    title: "Instant compliance",
    description: "Stay aligned with policy and regulation with smart, real-time checks.",
  },
]

export function BrandingPanel() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-brand-navy p-10 text-primary-foreground lg:p-12">
      {/* Subtle decorative grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div className="relative z-10">
        <DocVaultLogo inverted size={44} />
      </div>

      <div className="relative z-10 my-8 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative w-full max-w-sm"
        >
          <Image
            src="/docvault-illustration.png"
            alt="Illustration of AI-powered secure document management"
            width={520}
            height={520}
            priority
            className="h-auto w-full"
          />
        </motion.div>
      </div>

      <div className="relative z-10 space-y-8">
        <div>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-balance text-2xl font-semibold leading-tight lg:text-3xl"
          >
            Documents you can trust, validated by AI.
          </motion.h2>
          <p className="mt-3 max-w-md text-pretty leading-relaxed text-primary-foreground/70">
            DocVault-AI brings intelligent validation and secure storage together, so your team can move faster with
            total confidence.
          </p>
        </div>

        <ul className="space-y-5">
          {features.map((feature, index) => (
            <motion.li
              key={feature.title}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
              className="flex items-start gap-4"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10 text-brand-cyan ring-1 ring-primary-foreground/10">
                <feature.icon className="size-5" />
              </span>
              <div>
                <p className="font-medium">{feature.title}</p>
                <p className="text-sm leading-relaxed text-primary-foreground/65">{feature.description}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  )
}
