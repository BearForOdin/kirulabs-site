'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import { PageShell, PageHero, CtaSection } from '@/components/kl/page'
import { AiAutomationDemo } from '@/components/ai-automation-demo'
import { getProjectById } from '@/lib/projects-data'

export default function IdeaDetailPage() {
  const params = useParams()
  const rawId = (params?.id as string) || ''
  const project = getProjectById(rawId)

  if (!project) {
    return (
      <PageShell>
        <PageHero
          crumbs={[{ label: '01 Work', href: '/ideas' }, { label: 'Not found' }]}
          kicker="Not found"
          title="Project not found."
          lede="That project link does not exist or has moved."
        />
      </PageShell>
    )
  }

  const isVideo = !!project.externalUrl && /youtu\.?be/.test(project.externalUrl)
  const externalLabel = isVideo ? 'Watch the demo' : `Visit ${project.title}`
  const startHref = `/get-started?idea=${encodeURIComponent(project.title)}`

  return (
    <PageShell>
      <PageHero
        crumbs={[{ label: '01 Work', href: '/ideas' }, { label: project.title }]}
        kicker={project.category}
        title={project.title}
        lede={project.subtitle}
      />

      {project.id === 'ai-automated-solutions' ? (
        <section className="kl-section kl-section--first">
          <AiAutomationDemo />
        </section>
      ) : (
        <section className="kl-section kl-section--first" aria-labelledby="overview-title">
          <h2 id="overview-title" className="kl-h2">
            Overview
          </h2>
          <p className="kl-text" style={{ maxWidth: '68ch' }}>
            {project.longDescription}
          </p>
          {project.externalUrl && (
            <div className="kl-cta">
              <a href={project.externalUrl} target="_blank" rel="noopener noreferrer" className="kl-btn">
                {externalLabel}
              </a>
            </div>
          )}
          {project.youtubeEmbedId && (
            <div className="kl-frame aspect-video w-full bg-black mt-8">
              <iframe
                src={`https://www.youtube.com/embed/${project.youtubeEmbedId}`}
                title={`${project.title} demo video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                className="absolute inset-0 h-full w-full"
              />
            </div>
          )}
        </section>
      )}

      <section className="kl-section">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="kl-card">
            <div className="kl-card__top">
              <span className="kl-card__num">01</span>
            </div>
            <h2 className="kl-card__name kl-card__name--sm" style={{ marginBottom: 16 }}>
              Key features
            </h2>
            <ul className="kl-list">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </div>
          <div className="kl-card">
            <div className="kl-card__top">
              <span className="kl-card__num">02</span>
            </div>
            <h2 className="kl-card__name kl-card__name--sm" style={{ marginBottom: 16 }}>
              Outcomes
            </h2>
            <ul className="kl-list">
              {project.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaSection
        title={`Interested in ${project.title}?`}
        text="Reach out to discuss how we can adapt or deploy this system inside your organization."
        primary={{ href: startHref, label: 'Schedule a call' }}
        secondary={project.externalUrl ? { href: project.externalUrl, label: externalLabel, external: true } : undefined}
      />
    </PageShell>
  )
}
