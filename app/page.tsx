import React from 'react'
import Link from 'next/link'
import { ArrowRight, Bot, Layers, ShieldCheck, Video } from 'lucide-react'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { HeroFlowWindow } from '@/components/agency/hero-flow-window'
import { SystemsMarquee } from '@/components/agency/systems-marquee'
import { AgentsAtWork } from '@/components/agency/agents-at-work'
import { SystemConsolidation } from '@/components/agency/system-consolidation'
import { FaqAccordion } from '@/components/agency/faq-accordion'

const SERVICES = [
  {
    icon: Bot,
    title: 'Workflow automation & AI agents',
    description:
      'Repetitive customer replies, lead triage, and internal handoffs rebuilt as reliable agents running inside your stack.',
    href: '/ideas/ai-automated-solutions',
  },
  {
    icon: Layers,
    title: 'Web and mobile platforms',
    description:
      'Fast, production-ready websites, marketplaces, and internal apps engineered for real customer traffic and mobile networks.',
    href: '/ideas',
  },
  {
    icon: ShieldCheck,
    title: 'Cybersecurity and audits',
    description:
      'Vulnerability checks, API and cloud hardening, and ongoing monitoring that surface exposure before it becomes a breach.',
    href: '/security',
  },
  {
    icon: Video,
    title: 'Motion graphics and 3D ads',
    description:
      'Product reels, launch films, and interactive 3D menu experiences scripted, animated, and rendered ready to publish.',
    href: '/ideas/menuview-3d',
  },
]

const PROCESS_STEPS = [
  {
    index: '01',
    stage: 'Discovery',
    title: 'Map it before touching it',
    body: 'We sit with the people doing the work and document how inquiries, data, and approvals actually move today.',
  },
  {
    index: '02',
    stage: 'Design',
    title: 'Scope agreed in writing',
    body: 'You get exact deliverables, integrations, timeline, and pricing before any production build starts.',
  },
  {
    index: '03',
    stage: 'Build',
    title: 'Shipped weekly, in your stack',
    body: 'Working software lands directly in your environment each week rather than behind a slide deck or closed demo.',
  },
  {
    index: '04',
    stage: 'Handover',
    title: 'A clean handover',
    body: 'Full code ownership, documentation, a live walkthrough, and optional support only when you need it.',
  },
]

export default function Home() {
  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main
        id="main"
        className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        {/* 1. HERO — Calm centered headline, crisp dual CTAs, framed macOS flow window */}
        <section className="pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-20">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <h1 className="animate-headline-1 text-[clamp(2rem,5.2vw,4.15rem)] font-semibold tracking-[-0.035em] leading-[1.07] text-foreground text-balance">
              Launch Faster, Operate Smarter with AI
            </h1>
            <p className="animate-headline-2 text-[15px] sm:text-lg text-muted-foreground max-w-[44ch] mx-auto leading-relaxed text-balance">
              We scope it, build it, and hand it over. No clutter, no pilots that go nowhere.
            </p>
            <div className="animate-headline-2 pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-sm sm:max-w-none mx-auto">
              <Link
                href="/get-started"
                className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-transform duration-150"
              >
                Schedule a call
              </Link>
              <a
                href="#process"
                className="glass-button inline-flex items-center justify-center min-h-[48px] px-7 text-sm"
              >
                See how we work
              </a>
            </div>
          </div>

          <div className="mt-12 sm:mt-16">
            <HeroFlowWindow />
          </div>
        </section>

        {/* 2. SHIPPED SYSTEMS STRIP */}
        <section aria-label="Shipped systems" className="py-8 sm:py-12">
          <SystemsMarquee />
        </section>

        {/* 3. AGENTS AT WORK — Live macOS agent pipeline window */}
        <section id="agents" className="py-12 sm:py-16 scroll-mt-24">
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-foreground text-balance">
              Agents at work.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[54ch]">
              Clear steps, guardrails, and human sign-off built into every automated pipeline we deliver.
            </p>
          </div>
          <AgentsAtWork />
        </section>

        {/* 4. SERVICES — Clean borderless 2×2 grid echoing aiagency.so */}
        <section id="services" className="py-12 sm:py-16 scroll-mt-24">
          <div className="max-w-2xl mb-10 space-y-2">
            <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-foreground text-balance">
              What we build.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[54ch]">
              Focused engineering across AI automation, software platforms, security, and motion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-10 gap-y-2">
            {SERVICES.map((service) => {
              const Icon = service.icon
              return (
                <Link
                  key={service.title}
                  href={service.href}
                  className="group rounded-2xl p-4 sm:p-6 grid grid-cols-[44px_1fr] sm:grid-cols-[44px_1fr_auto] items-start gap-3.5 sm:gap-4 border border-transparent hover:border-border hover:bg-secondary/50 transition-colors duration-200"
                >
                  <div className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground group-hover:text-foreground group-hover:border-border-strong transition-colors">
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold tracking-[-0.015em] text-foreground">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="hidden sm:block mt-2 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[transform,opacity] duration-200"
                  />
                </Link>
              )
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/ideas"
              className="glass-button inline-flex items-center justify-center min-h-[44px] px-6 text-sm"
            >
              All projects
            </Link>
            <Link
              href="/security"
              className="inline-flex items-center justify-center min-h-[44px] px-4 text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
            >
              Run vulnerability check
            </Link>
          </div>
        </section>

        {/* 5. SYSTEM CONSOLIDATION — Scattered inputs -> One system */}
        <section className="py-12 sm:py-16">
          <div className="max-w-2xl mb-8 space-y-2">
            <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-foreground text-balance">
              Scattered inputs in. One system out.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[54ch]">
              We connect the messaging apps, forms, and spreadsheets you already rely on into one calm, dependable workflow.
            </p>
          </div>
          <SystemConsolidation />
        </section>

        {/* 6. PROCESS — Asymmetric 2-column stepped sequence (real 01–04 sequence!) */}
        <section id="process" className="py-14 sm:py-20 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-10 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-28 space-y-5">
              <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-foreground text-balance">
                How a project actually runs.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Straight milestones from the first mapping call to full ownership.
              </p>
              <div className="pt-1">
                <Link
                  href="/get-started?idea=AI%20Automated%20Solutions%20(Free%20Demo)"
                  className="glass-button inline-flex items-center justify-center min-h-[44px] px-6 text-sm"
                >
                  Book a free demo
                </Link>
              </div>
            </div>

            <ol className="divide-y divide-border border-y border-border">
              {PROCESS_STEPS.map((step) => (
                <li
                  key={step.index}
                  className="py-7 grid grid-cols-1 sm:grid-cols-[136px_1fr] gap-3 sm:gap-8 items-baseline"
                >
                  <div className="font-mono text-xs text-muted-foreground tabular-nums">
                    <span>{step.index}</span>{' '}
                    <span className="ml-2 text-foreground/75">{step.stage}</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-[58ch]">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 7. FAQ — Quiet inset macOS sheet */}
        <section id="faq" className="py-8 sm:py-14 pb-20 sm:pb-24 scroll-mt-24">
          <FaqAccordion />
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
