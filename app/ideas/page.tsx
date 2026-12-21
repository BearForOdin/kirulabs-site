'use client'

import React from 'react'
import { IdeaCard } from '@/components/idea-card'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { AiAutomationDemo } from '@/components/ai-automation-demo'
import { MotionGraphicsSection } from '@/components/motion-graphics-section'
import { KasaEmblem } from '@/components/kasa/kasa-assistant'
import { PROJECTS, ProjectItem } from '@/lib/projects-data'
import {
  Globe,
  Palette,
  Shield,
  Sparkles,
  Wrench,
  MapPin,
  Database,
  Cpu,
  Network,
  Sprout,
  Cloud,
  Smartphone,
  Code,
  Video,
} from 'lucide-react'

function getIconComponent(name: ProjectItem['iconName']) {
  switch (name) {
    case 'kasa':
      return <KasaEmblem className="h-5 w-5" />
    case 'wrench':
      return <Wrench size={18} />
    case 'sparkles':
      return <Sparkles size={18} />
    case 'globe':
      return <Globe size={18} />
    case 'map-pin':
      return <MapPin size={18} />
    case 'database':
      return <Database size={18} />
    case 'palette':
      return <Palette size={18} />
    case 'cpu':
      return <Cpu size={18} />
    case 'shield':
      return <Shield size={18} />
    case 'network':
      return <Network size={18} />
    case 'sprout':
      return <Sprout size={18} />
    case 'cloud':
      return <Cloud size={18} />
    case 'smartphone':
      return <Smartphone size={18} />
    case 'code':
      return <Code size={18} />
    case 'video':
      return <Video size={18} />
    default:
      return <Globe size={18} />
  }
}

export default function IdeasPage() {
  const liveProjects = PROJECTS.filter((p) => p.externalUrl)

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
              Projects
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Live platforms, AI assistants, and interactive media built end to end by KiruLabs.
            </p>
          </div>
        </section>

        {/* Shipped Products Grid */}
        <section className="pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {liveProjects.map((project) => (
              <IdeaCard
                key={project.id}
                id={project.id}
                title={project.title}
                category={project.category}
                description={project.description}
                externalUrl={project.externalUrl}
                externalLabel={project.externalLabel}
                icon={getIconComponent(project.iconName)}
              />
            ))}
          </div>
        </section>

        {/* AI Automated Solutions Interactive Showcase */}
        <section className="py-6">
          <AiAutomationDemo />
        </section>

        {/* Motion Graphics Sample Showcase */}
        <section id="motion-graphics" className="py-6 pb-20 sm:pb-24 scroll-mt-24">
          <MotionGraphicsSection />
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
