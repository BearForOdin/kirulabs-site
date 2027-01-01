import React from 'react'
import { IdeaCard } from '@/components/idea-card'
import { PageShell, PageHero, CtaSection } from '@/components/kl/page'
import { AiAutomationDemo } from '@/components/ai-automation-demo'
import { MotionGraphicsSection } from '@/components/motion-graphics-section'
import { PROJECTS } from '@/lib/projects-data'

export default function IdeasPage() {
  const liveProjects = PROJECTS.filter((p) => p.externalUrl)

  return (
    <PageShell>
      <PageHero
        kicker="Our work"
        crumbs={[{ label: '01 Work' }]}
        jump={[
          { href: '#live', label: 'Live products' },
          { href: '#automation', label: 'Automation demo' },
          { href: '#motion-graphics', label: 'Motion graphics' },
        ]}
        title={<>Shipped and <span className="kl-glow">running.</span></>}
        lede="Live platforms, assistants and interactive media, built end to end by KiruLabs."
      />

      <section id="live" className="kl-section kl-section--first" aria-label="Live products">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none m-0 p-0">
          {liveProjects.map((project, i) => (
            <IdeaCard
              key={project.id}
              id={project.id}
              num={i + 1}
              title={project.title}
              subtitle={project.subtitle}
              category={project.category}
              description={project.description}
              externalUrl={project.externalUrl}
            />
          ))}
        </ul>
      </section>

      <section id="automation" className="kl-section">
        <AiAutomationDemo />
      </section>

      <section id="motion-graphics" className="kl-section">
        <MotionGraphicsSection />
      </section>

      <CtaSection
        title="Want something like this?"
        text="Tell us what you want to build and we will reply with a clear plan."
        primary={{ href: '/get-started', label: 'Start a project' }}
        secondary={{ href: '/about', label: 'Meet the team' }}
      />
    </PageShell>
  )
}
