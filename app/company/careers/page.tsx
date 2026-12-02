'use client'

import React from 'react'
import Link from 'next/link'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { Floating3DEasterEggs } from '@/components/floating-3d-easter-eggs'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { SmartReveal } from '@/components/smart-reveal'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function CareersPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground transition-colors duration-300">
      <SlxInteractiveCanvas />
      <Floating3DEasterEggs />
      <SiteNavbar />

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        <section className="pt-28 sm:pt-36 pb-8 sm:pb-12">
          <SmartReveal>
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Join the Team
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
                Careers at <span className="text-muted-foreground">Kirulabs</span>
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Join KiruLabs and grow your career with us. Explore opportunities as an intern, contractor, or core team member.
              </p>
            </div>
          </SmartReveal>
        </section>

        <section className="py-6 sm:py-10 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SmartReveal delay={60}>
              <div className="glass-card p-6 sm:p-8 flex flex-col justify-between h-full">
                <div>
                  <div className="text-xs font-mono text-muted-foreground mb-2">01</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2.5">Interns</h2>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-8">
                    Get hands-on experience and learn from industry experts in a supportive environment.
                  </p>
                </div>
                <Button disabled variant="glass" className="w-full rounded-full opacity-50">
                  Coming Soon
                </Button>
              </div>
            </SmartReveal>

            <SmartReveal delay={120}>
              <div className="glass-card p-6 sm:p-8 flex flex-col justify-between h-full">
                <div>
                  <div className="text-xs font-mono text-muted-foreground mb-2">02</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2.5">Contractors</h2>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-8">
                    Part-time flexible opportunities to work on diverse and interesting projects.
                  </p>
                </div>
                <Button disabled variant="glass" className="w-full rounded-full opacity-50">
                  Coming Soon
                </Button>
              </div>
            </SmartReveal>

            <SmartReveal delay={180}>
              <div className="glass-card p-6 sm:p-8 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono text-muted-foreground">03</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider">
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                      HIRING
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2.5">Kiru Core</h2>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-5">
                    Full-time core positions and our partner recruitment for Ghana Education Service (GES) teachers.
                  </p>

                  {/* GES Teacher Recruitment Callout inside Kiru Core */}
                  <div className="rounded-xl border border-border bg-secondary/30 p-3.5 mb-6 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                      <GraduationCap size={15} className="text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>GES Teacher Recruitment</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Partnering to recruit qualified teachers for GES. Upload your CV directly.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link href="/company/careers/ges-teachers" className="block w-full">
                    <Button className="w-full group rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium gap-2">
                      <span>Apply: GES Teachers</span>
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Button>
                  </Link>
                  <Link href="/get-started?idea=Kiru%20Core%20Application" className="block w-full">
                    <Button variant="glass" className="w-full rounded-full text-xs font-medium">
                      View Other Open Roles
                    </Button>
                  </Link>
                </div>
              </div>
            </SmartReveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
