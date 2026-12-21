'use client'

import React, { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { MacWindow } from './mac-window'

const CHECKLIST = [
  'Scope agreed in writing',
  'Deployed in your account',
  'Access granted to your team',
  'WhatsApp & web hooks live',
  'Security headers verified',
  'Walkthrough recorded',
  'Docs handed over',
]

export function AgentsAtWork() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setTick(12)
      return
    }
    const id = setInterval(() => {
      setTick((prev) => (prev + 1) % 14)
    }, 950)
    return () => clearInterval(id)
  }, [])

  const progress = Math.min(100, Math.round(((tick + 1) / 9) * 100))
  const completedCount = Math.min(CHECKLIST.length, Math.max(2, tick - 1))

  return (
    <MacWindow
      title="kirulabs-agents — live pipeline"
      matSrc="/frames/mat-agents.jpg"
      matGradient="linear-gradient(135deg, #4b365f 0%, #8e7294 52%, #b7a8a0 100%)"
      headerRight={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 border border-border px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
          running
        </span>
      }
      contentClassName="p-4 sm:p-6 lg:p-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 pt-2 items-start">
        {/* Column 1: Agent Alpha */}
        <div className="md:col-span-2 lg:col-span-4 lg:mt-16">
          <div className="relative rounded-xl border border-border-strong bg-card p-4 shadow-sm">
            <div className="absolute -top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
              Agent Alpha
            </div>
            <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] text-muted-foreground">
              <span>Reading client inquiry</span>
              <span className="text-foreground">[extract]</span>
            </div>
            <div className="mt-3 rounded-lg bg-secondary/70 border border-border p-3 font-mono text-[11px] leading-relaxed text-foreground min-h-[76px]">
              <span>
                {tick % 14 >= 1
                  ? 'Channel: WhatsApp + Web form'
                  : 'Listening for incoming leads'}
              </span>
              <br />
              <span className="text-muted-foreground">
                {tick % 14 >= 2
                  ? 'Intent: Booking & quote request'
                  : 'Parsing context'}
              </span>
              <span
                aria-hidden="true"
                className="agent-caret inline-block ml-1 h-3 w-1.5 bg-[var(--brand-accent)] align-middle"
              />
            </div>
          </div>
        </div>

        {/* Column 2: Agent Bravo + Agent Charlie stacked */}
        <div className="md:col-span-1 lg:col-span-4 space-y-6">
          <div className="relative rounded-xl border border-border-strong bg-card p-4 shadow-sm">
            <div className="absolute -top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
              Agent Bravo
            </div>
            <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] text-muted-foreground">
              <span>Checking rules &amp; pricing</span>
              <span className="text-foreground">[verify]</span>
            </div>
            <div className="mt-3 space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Knowledge match</span>
                <span className="text-foreground font-medium">98%</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Policy boundary</span>
                <span className="text-foreground font-medium">Passed</span>
              </div>
            </div>
          </div>

          <div className="relative rounded-xl border border-border-strong bg-card p-4 shadow-sm">
            <div className="absolute -top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
              Agent Charlie
            </div>
            <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] text-muted-foreground">
              <span>Preparing client reply</span>
              <span className="text-foreground">[draft]</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between font-mono text-[10.5px]">
                <span className="text-muted-foreground">Progress</span>
                <span className="text-foreground font-semibold tabular-nums">
                  {progress}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--brand-accent)] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Agent Delta checklist + Result card */}
        <div className="md:col-span-1 lg:col-span-4 space-y-4">
          <div className="relative rounded-xl border border-border-strong bg-card p-4 shadow-sm">
            <div className="absolute -top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
              Agent Delta
            </div>
            <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] text-muted-foreground mb-3">
              <span>Handover checklist</span>
              <span className="text-foreground">[ship]</span>
            </div>
            <ul className="space-y-2">
              {CHECKLIST.map((step, i) => {
                const done = i < completedCount
                return (
                  <li
                    key={step}
                    className={`flex items-center gap-2 text-[12px] transition-colors ${
                      done ? 'text-foreground' : 'text-muted-foreground/70'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        done
                          ? 'bg-foreground border-foreground text-background'
                          : 'border-border-strong bg-transparent'
                      }`}
                    >
                      {done && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span>{step}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="rounded-xl border border-border-strong bg-secondary/80 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] text-muted-foreground">
                Ready to launch
              </div>
              <div className="text-xs font-medium text-foreground mt-0.5">
                Checklist complete, cleared for handover
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-background">
              <Check size={14} />
            </span>
          </div>
        </div>
      </div>
    </MacWindow>
  )
}
