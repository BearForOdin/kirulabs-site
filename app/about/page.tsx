import React from 'react'
import { Mail, Linkedin, Github } from 'lucide-react'
import { PageShell, PageHero, CtaSection } from '@/components/kl/page'

type Social = { kind: 'linkedin' | 'github' | 'mail'; link: string }

const TEAM: { name: string; title: string; bio: string; image: string; socials: Social[] }[] = [
  {
    name: 'Selasi Dzeamesi',
    title: 'Founder & CEO',
    bio: "Leads KiruLabs' vision, business strategy, partnerships, and growth. Has a background in frontend and backend software development, digital product development, and entrepreneurship.",
    image: '/team/selasi.webp',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/selasi-dzeamesi-818206251/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'David Sacketey Mends',
    title: 'Co-founder & CTO',
    bio: 'Leads technical work, software development, and engineering operations. His experience includes databases, inventory systems, logistics platforms, and digital products.',
    image: '/team/david.webp',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/dsmends0/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'Jerry Etornam Kudaya',
    title: 'Co-founder & Lead Developer',
    bio: "Drives software architecture, full-stack engineering, and technical delivery across KiruLabs' platforms, turning product requirements into reliable applications.",
    image: '/team/jerry.webp',
    socials: [
      { kind: 'linkedin', link: 'https://www.linkedin.com/in/jerry-kudaya-062730280/' },
      { kind: 'mail', link: 'mailto:team@kirulabs.com' },
    ],
  },
  {
    name: 'Paa Joe Quansah',
    title: 'AI Engineer',
    bio: 'Designs and deploys assistants and automation workflows at KiruLabs, building practical products that help businesses serve customers faster.',
    image: '/team/paa-joe.webp',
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
    image: '/team/isabel.webp',
    socials: [{ kind: 'mail', link: 'mailto:team@kirulabs.com' }],
  },
  {
    name: 'Regina Kumah',
    title: 'Project Manager',
    bio: 'Coordinates projects from kickoff to delivery, keeping clients, timelines, and the engineering team in step so work ships on schedule.',
    image: '/team/regina.webp',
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
    <PageShell>
      <PageHero
        kicker="About KiruLabs"
        crumbs={[{ label: '02 About' }]}
        jump={[
          { href: '#team', label: 'Meet the team' },
          { href: '#story', label: 'Why we started' },
        ]}
        title={<>A small team in Accra that <span className="kl-glow">builds and ships.</span></>}
        lede="KiruLabs (Dekiru Company Limited) was founded in Ghana in 2024. We build assistants, web platforms, security checks, and motion design for businesses, and hand over everything we build."
      />

      <section id="team" className="kl-section kl-section--first" aria-labelledby="team-title">
        <h2 id="team-title" className="kl-h2">
          Meet the team
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none m-0 p-0">
          {TEAM.map((p, i) => (
            <li key={p.name} className="kl-card h-full">
              <div className="kl-frame aspect-[4/5] mb-4">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              </div>
              <div className="kl-card__top">
                <span className="kl-card__num">{String(i + 1).padStart(2, '0')}</span>
                <span>{p.title}</span>
              </div>
              <h3 className="kl-card__name kl-card__name--sm">{p.name}</h3>
              <p className="kl-card__body">{p.bio}</p>
              <div className="flex gap-2">
                {p.socials.map((s) => {
                  const Icon = ICONS[s.kind]
                  const external = s.link.startsWith('http')
                  return (
                    <a
                      key={s.kind}
                      href={s.link}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="kl-icon-btn"
                      aria-label={`${p.name} on ${LABELS[s.kind]}`}
                    >
                      <Icon size={15} aria-hidden="true" />
                    </a>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="story" className="kl-section">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div>
            <h2 className="kl-h2">Why we started</h2>
            <p className="kl-text">
              Growing teams lose months coordinating separate freelancers for apps, security, and video. We bring that work under one scope, one weekly delivery rhythm, and clean ownership when the build goes live.
            </p>
          </div>
          <dl className="kl-rows">
            {CAPABILITIES.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaSection
        title="Have a project in mind?"
        text="Tell us what is slowing your business down and we will reply with a clear plan."
        primary={{ href: '/get-started', label: 'Schedule a call' }}
        secondary={{ href: '/ideas', label: 'See our work' }}
      />
    </PageShell>
  )
}
