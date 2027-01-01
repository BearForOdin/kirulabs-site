import React from 'react'
import { PageShell, PageHero, CtaSection } from '@/components/kl/page'
import { CybersecuritySection } from '@/components/cybersecurity-section'

const PILLARS = [
  {
    title: 'Data protection',
    desc: 'End-to-end encryption and strict credential handling across every application and API.',
  },
  {
    title: 'Continuous monitoring',
    desc: 'Ongoing checks and real-time alerts that catch misconfigurations early.',
  },
  {
    title: 'Hardened infrastructure',
    desc: 'Secure defaults for headers, TLS, rate limits, authentication, and cloud access control.',
  },
  {
    title: 'Audits and verification',
    desc: 'Focused penetration testing, threat modeling, and clear remediation checklists.',
  },
]

export default function SecurityPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Security and audits"
        crumbs={[{ label: '03 Security' }]}
        jump={[
          { href: '#check', label: 'Instant domain check' },
          { href: '#pillars', label: 'What a review covers' },
        ]}
        title={<>Find the gaps <span className="kl-glow">before attackers do.</span></>}
        lede="Run an instant vulnerability check on any public domain, or book a full engineering security review."
      />

      <section id="check" className="kl-section kl-section--first">
        <CybersecuritySection />
      </section>

      <section id="pillars" className="kl-section" aria-labelledby="pillars-title">
        <h2 id="pillars-title" className="kl-h2">
          What a review covers
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none m-0 p-0">
          {PILLARS.map((item, i) => (
            <li key={item.title} className="kl-card">
              <div className="kl-card__top">
                <span className="kl-card__num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="kl-card__name kl-card__name--sm">{item.title}</h3>
              <p className="kl-card__body" style={{ marginBottom: 0 }}>
                {item.desc}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <CtaSection
        title="Need a full security audit?"
        text="Tell us what you are running and we will scope the assessment."
        primary={{ href: '/get-started?idea=Cybersecurity%20%26%20Vulnerability%20Audit', label: 'Book an audit' }}
      />
    </PageShell>
  )
}
