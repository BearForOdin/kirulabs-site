import React from 'react'
import Link from 'next/link'
import { Mail, Linkedin, Github } from 'lucide-react'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'

type Social = { kind: 'linkedin' | 'github' | 'mail'; link: string }

const TEAM: { name: string; title: string; bio: string; image: string; socials: Social[] }[] = [
  {
    name: 'Selasi Dzeamesi',
    title: 'Founder & CEO',
    bio: "Leads KiruLabs' vision, business strategy, partnerships, and growth. Has a background in frontend and backend software development, digital product development, and entrepreneurship.",
    image: '/team/selasi.jpg',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/selasi-dzeamesi-818206251/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'David Sacketey Mends',
    title: 'Co-founder & CTO',
    bio: 'Leads technical work, software development, and engineering operations. His experience includes databases, inventory systems, logistics platforms, and digital products.',
    image: '/team/david.jpg',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/dsmends0/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'Jerry Etornam Kudaya',
    title: 'Co-founder & Lead Developer',
    bio: "Drives software architecture, full-stack engineering, and technical delivery across KiruLabs' platforms, turning product requirements into reliable applications.",
    image: '/team/jerry.jpg',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/jerry-kudaya-062730280/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'Paa Joe Quansah',
    title: 'AI Engineer',
    bio: 'Designs and deploys assistants and automation workflows at KiruLabs, building practical products that help businesses serve customers faster.',
    image: '/team/paa-joe.jpg',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/paa-joe-quansah-509819316' },
      { kind: 'github', link: 'https://github.com/Marrtian1' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'Isabel Anane',
    title: 'Social Media Manager',
    bio: "Runs KiruLabs' social media, from content planning and campaigns to community engagement.",
    image: '/team/isabel.jpg',
    socials: [{ kind: 'mail', link: 'mailto:team@kirulabs.com' }],
  },
  {
    name: 'Regina Kumah',
    title: 'Project Manager',
    bio: 'Coordinates projects from kickoff to delivery, keeping clients, timelines, and the engineering team in step so work ships on schedule.',
    image: '/team/regina.jpg',
    socials: [{ kind: 'mail', link: 'mailto:team@kirulabs.com' }],
  },
]

const ICONS = { linkedin: Linkedin, github: Github, mail: Mail }
const LABELS = { linkedin: 'LinkedIn', github: 'GitHub', mail: 'Email' }

const CAPABILITIES = [
  { label: 'Assistants', value: 'Voice and chat assistants that answer customers' },
  { label: 'Platforms', value: 'Web apps, marketplaces, POS, and mobile tools' },
  { label: 'Security', value: 'Vulnerability checks, API hardening, and cloud audits' },
  { label: 'Studio', value: 'Product motion graphics, 3D reels, and launch videos' },
]

export default function AboutPage() {
  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main id="main" className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro */}
        <section className="pt-28 sm:pt-36 pb-10 sm:pb-14">
          <div className="max-w-3xl space-y-5">
            <h1 className="text-[clamp(2.25rem,4.8vw,3.75rem)] font-semibold tracking-[-0.035em] leading-[1.08] text-foreground text-balance">
              A small team in Accra that builds and ships software.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-[58ch]">
              KiruLabs (Dekiru Company Limited) was founded in Ghana in 2024. We build assistants, web platforms, security checks, and motion design for businesses, and hand over everything we build.
            </p>
          </div>
        </section>

        {/* Team */}
        <section id="team" className="py-6 sm:py-10" aria-labelledby="team-title">
          <h2 id="team-title" className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground mb-8">
            Meet the team
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {TEAM.map((p) => (
              <article key={p.name} className="glass-card group flex flex-col h-full p-5 sm:p-6">
                <div className="relative mb-5 overflow-hidden rounded-xl border border-border aspect-[4/5] bg-black">
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-foreground">{p.name}</h3>
                <p className="text-xs font-mono text-muted-foreground mt-1 mb-3">{p.title}</p>
                <p className="text-sm text-muted-foreground flex-grow mb-5 leading-relaxed">{p.bio}</p>
                <div className="flex gap-2 pt-3 border-t border-border">
                  {p.socials.map((s) => {
                    const Icon = ICONS[s.kind]
                    const external = s.link.startsWith('http')
                    return (
                      <a
                        key={s.kind}
                        href={s.link}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        className="glass-button-icon"
                        aria-label={`${p.name} on ${LABELS[s.kind]}`}
                      >
                        <Icon size={14} />
                      </a>
                    )
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* What we do */}
        <section className="py-12 sm:py-16">
          <div className="glass-card p-5 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">Why we started</h2>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
                Growing teams lose months coordinating separate freelancers for apps, security, and video. We bring that work under one scope, one weekly delivery rhythm, and clean ownership when the build goes live.
              </p>
            </div>
            <dl className="divide-y divide-border border-y border-border">
              {CAPABILITIES.map((item) => (
                <div key={item.label} className="py-3.5 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-1 sm:gap-4 text-sm">
                  <dt className="font-medium text-foreground">{item.label}</dt>
                  <dd className="text-muted-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="py-8 pb-20 sm:pb-24">
          <div className="glass-card p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">Have a project in mind?</h2>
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
              <Link href="/ideas" className="glass-button inline-flex items-center justify-center min-h-[44px] px-6 text-sm">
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
