import React from 'react'
import Link from 'next/link'
import { Shield, Lock, Eye, CheckCircle } from 'lucide-react'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { CybersecuritySection } from '@/components/cybersecurity-section'

const PILLARS = [
  {
    icon: Lock,
    title: 'Data protection',
    desc: 'End-to-end encryption and strict credential handling across every application and API.',
  },
  {
    icon: Eye,
    title: 'Continuous monitoring',
    desc: 'Ongoing checks and real-time anomaly alerts to catch misconfigurations early.',
  },
  {
    icon: Shield,
    title: 'Hardened infrastructure',
    desc: 'Secure defaults for headers, TLS, rate limits, authentication, and cloud access control.',
  },
  {
    icon: CheckCircle,
    title: 'Audits and verification',
    desc: 'Focused penetration testing, threat modeling, and clear remediation checklists.',
  },
]

export default function SecurityPage() {
  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main
        id="main"
        className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <section className="pt-28 sm:pt-36 pb-10">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-[clamp(2.25rem,4.6vw,3.5rem)] font-semibold tracking-[-0.035em] leading-[1.08] text-foreground">
              Security and audits
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Run an instant vulnerability check on any public domain or book a full engineering security review.
            </p>
          </div>
        </section>

        {/* Live Intelligent Vulnerability Check */}
        <section className="pb-12">
          <CybersecuritySection />
        </section>

        {/* Core Security Capabilities */}
        <section className="py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="macos-card p-6 sm:p-7 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center text-foreground">
                    <Icon size={18} />
                  </div>
                  <h2 className="font-semibold text-foreground text-lg tracking-[-0.015em]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="py-10 pb-20 sm:pb-24">
          <div className="macos-card p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
                Need a full security audit?
              </h2>
              <p className="text-sm text-muted-foreground">
                Tell us what you are running and we will scope the assessment.
              </p>
            </div>
            <Link
              href="/get-started?idea=Cybersecurity%20%26%20Vulnerability%20Audit"
              className="inline-flex items-center justify-center w-full sm:w-auto min-h-[44px] px-7 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 shrink-0"
            >
              Schedule audit
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
