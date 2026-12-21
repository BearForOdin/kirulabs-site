import React from 'react'
import Link from 'next/link'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'

const PRINCIPLES = [
  {
    title: 'Execution over slides',
    description:
      'Every engagement is anchored to shipped systems inside your real environment, never exploratory slide decks.',
  },
  {
    title: 'Full ownership',
    description:
      'Code, workflows, and credentials live in your own accounts from the first commit through handover.',
  },
  {
    title: 'Speed with precision',
    description:
      'We ship weekly working builds and verify security, edge cases, and mobile performance before launch.',
  },
  {
    title: 'Plain communication',
    description:
      'Clear scopes, written deliverables, and direct answers without buzzwords or unnecessary complexity.',
  },
]

const CAPABILITIES = [
  { label: 'AI systems', value: 'Custom agents, RAG assistants, and automated operations' },
  { label: 'Platforms', value: 'Next.js web apps, marketplaces, POS, and mobile tools' },
  { label: 'Security', value: 'Vulnerability checks, API hardening, and cloud audits' },
  { label: 'Studio', value: 'Product motion graphics, 3D reels, and launch videos' },
]

export default function AboutPage() {
  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main
        id="main"
        className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        {/* Intro */}
        <section className="pt-28 sm:pt-36 pb-12 sm:pb-16">
          <div className="max-w-3xl space-y-5">
            <h1 className="text-[clamp(2.25rem,4.8vw,3.75rem)] font-semibold tracking-[-0.035em] leading-[1.08] text-foreground text-balance">
              An AI systems agency built to ship, not just advise.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-[58ch]">
              Founded in Accra, Ghana in 2024 as Dekiru Company Limited, KiruLabs helps businesses replace fragmented manual work with dependable AI agents, software platforms, security audits, and motion design under one roof.
            </p>
          </div>
        </section>

        {/* Quiet macOS Summary Window */}
        <section className="py-6 sm:py-10">
          <div className="macos-card overflow-hidden">
            <div className="macos-titlebar">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                </div>
                <span className="truncate font-mono text-[11px] text-muted-foreground">
                  kirulabs — studio-profile
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                est. 2024
              </span>
            </div>

            <div className="p-5 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              <div className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  Why we started
                </h2>
                <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
                  Growing teams lose months coordinating disconnected freelancers for AI, web apps, security, and video. KiruLabs brings those disciplines together with one clear scope, one delivery cadence, and clean ownership when the build goes live.
                </p>
              </div>

              <dl className="divide-y divide-border border-y border-border">
                {CAPABILITIES.map((item) => (
                  <div
                    key={item.label}
                    className="py-3.5 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-1 sm:gap-4 text-sm"
                  >
                    <dt className="font-medium text-foreground">{item.label}</dt>
                    <dd className="text-muted-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Operating Principles */}
        <section className="py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground mb-8">
            Operating principles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PRINCIPLES.map((item) => (
              <div key={item.title} className="macos-card p-6 sm:p-7 space-y-2">
                <h3 className="text-lg font-semibold tracking-[-0.015em] text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Clean CTA */}
        <section className="py-8 pb-20 sm:pb-24">
          <div className="macos-card p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
                Ready to scope a system?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Tell us what is slowing your business down and we will reply with a clear plan.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
              <Link
                href="/get-started"
                className="inline-flex items-center justify-center min-h-[44px] px-7 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-transform duration-150"
              >
                Schedule a call
              </Link>
              <Link
                href="/ideas"
                className="glass-button inline-flex items-center justify-center min-h-[44px] px-6 text-sm"
              >
                View projects
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
