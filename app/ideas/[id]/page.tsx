'use client'

import React from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { AiAutomationDemo } from '@/components/ai-automation-demo'
import { getProjectById } from '@/lib/projects-data'
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react'

export default function IdeaDetailPage() {
  const params = useParams()
  const rawId = (params?.id as string) || ''
  const project = getProjectById(rawId)

  if (!project) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteNavbar />
        <main id="main" className="pt-36 pb-20 px-5 sm:px-8">
          <div className="max-w-xl mx-auto text-center macos-card p-10 space-y-5">
            <h1 className="text-2xl font-semibold text-foreground">
              Project not found
            </h1>
            <p className="text-muted-foreground text-sm">
              That project link does not exist or has moved.
            </p>
            <Link
              href="/ideas"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-foreground text-background text-sm font-medium"
            >
              Back to projects
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main
        id="main"
        className="relative z-10 max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <section className="pt-28 sm:pt-32 pb-8 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/ideas"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to projects
            </Link>

            {project.externalUrl ? (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90"
              >
                {project.youtubeEmbedId
                  ? `Watch ${project.externalLabel || 'demo video'}`
                  : `Visit ${project.title}`}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={`/get-started?idea=${encodeURIComponent(project.title)}`}
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90"
              >
                Schedule a call
              </Link>
            )}
          </div>

          {project.id === 'ai-automated-solutions' ? (
            <AiAutomationDemo />
          ) : (
            <div className="macos-card overflow-hidden">
              <div className="macos-titlebar">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {project.id}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {project.category}
                </span>
              </div>

              <div className="p-5 sm:p-10 space-y-5">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-foreground">
                  {project.title}
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[68ch]">
                  {project.longDescription}
                </p>

                {project.youtubeEmbedId && (
                  <div className="pt-2">
                    <div className="relative w-full overflow-hidden rounded-xl border border-border aspect-video bg-black">
                      <iframe
                        src={`https://www.youtube.com/embed/${project.youtubeEmbedId}`}
                        title={`${project.title} demo video`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="lazy"
                        className="absolute inset-0 h-full w-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="py-6 grid md:grid-cols-2 gap-6">
          <div className="macos-card p-6 sm:p-7 space-y-4">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-foreground">
              Key features
            </h2>
            <ul className="space-y-3">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="text-foreground shrink-0 mt-0.5"
                    size={16}
                    aria-hidden="true"
                  />
                  <span className="text-sm text-muted-foreground leading-relaxed">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="macos-card p-6 sm:p-7 space-y-4">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-foreground">
              Outcomes
            </h2>
            <ul className="space-y-3">
              {project.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="text-foreground shrink-0 mt-0.5"
                    size={16}
                    aria-hidden="true"
                  />
                  <span className="text-sm text-muted-foreground leading-relaxed">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-10 pb-20 sm:pb-24">
          <div className="macos-card text-center space-y-5 p-8 sm:p-10">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
              Interested in {project.title}?
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Reach out to discuss how we can adapt or deploy this system inside your organization.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {project.externalUrl && (
                <a
                  href={project.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="rounded-full bg-foreground text-background hover:opacity-90 font-medium gap-1.5 px-6 min-h-[44px]">
                    {project.externalLabel
                      ? `Watch ${project.externalLabel}`
                      : `Visit ${project.title}`}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Button>
                </a>
              )}
              <Link href={`/get-started?idea=${encodeURIComponent(project.title)}`}>
                <Button
                  variant={project.externalUrl ? 'glass' : 'default'}
                  className="rounded-full px-6 min-h-[44px]"
                >
                  Schedule a call
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
