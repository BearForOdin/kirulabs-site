'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Bot,
  CheckCircle2,
  FileText,
  MessageSquare,
  UserPlus,
} from 'lucide-react'

interface FlowExample {
  id: string
  tab: string
  step1Title: string
  step1Sub: string
  step2Title: string
  step2Sub: string
  step3Title: string
  step3Sub: string
}

const FLOWS: FlowExample[] = [
  {
    id: 'support',
    tab: 'Customer Replies',
    step1Title: 'Message In',
    step1Sub: 'WhatsApp or Web',
    step2Title: 'AI Agent',
    step2Sub: 'Writes instant reply',
    step3Title: 'Solved',
    step3Sub: 'Customer helped 24/7',
  },
  {
    id: 'sales',
    tab: 'Lead Booking',
    step1Title: 'New Inquiry',
    step1Sub: 'Client form or chat',
    step2Title: 'AI Agent',
    step2Sub: 'Qualifies & follows up',
    step3Title: 'Booked',
    step3Sub: 'Added to calendar',
  },
  {
    id: 'ops',
    tab: 'Invoicing',
    step1Title: 'Receipt / PDF',
    step1Sub: 'Invoice uploaded',
    step2Title: 'AI Agent',
    step2Sub: 'Reads amounts & items',
    step3Title: 'Saved',
    step3Sub: 'Records updated',
  },
]

export function AiAutomationDemo() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev === 2) {
          setActiveIdx((idx) => (idx + 1) % FLOWS.length)
          return 0
        }
        return (prev + 1) as 0 | 1 | 2
      })
    }, 1800)
    return () => clearInterval(stepTimer)
  }, [])

  const flow = FLOWS[activeIdx]

  return (
    <div className="macos-card p-5 sm:p-8 md:p-10">
      {/* Minimal Header Bar */}
      <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-border">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary border border-border px-3 py-1 text-xs font-mono text-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" aria-hidden="true" />
          AI automation
        </span>
        <span className="text-xs font-mono text-muted-foreground">
          24/7 workflows
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Left: Plain Title, 1-Sentence Pitch, Tabs & CTA */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground leading-tight">
            AI automated solutions
          </h2>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Automate your customer replies, client bookings, and daily business tasks effortlessly.
          </p>

          {/* Simple Scenario Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {FLOWS.map((item, idx) => {
              const selected = idx === activeIdx
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setActiveIdx(idx)
                    setActiveStep(0)
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer border ${
                    selected
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-transparent text-muted-foreground border-border hover:border-foreground/50 hover:text-foreground'
                  }`}
                >
                  {item.tab}
                </button>
              )
            })}
          </div>

          <div className="pt-3">
            <Link
              href="/get-started?idea=AI%20Automated%20Solutions%20(Free%20Demo)"
              className="block sm:inline-block"
            >
              <Button className="w-full sm:w-auto rounded-full bg-foreground text-background hover:opacity-90 font-medium px-6 min-h-[44px] transition-opacity duration-200">
                Free demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Right: Clean 3-Step Animated Infographic */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
            {/* Step 1: Input */}
            <div
              className={`macos-node p-4 flex flex-col justify-between gap-4 ${
                activeStep === 0
                  ? 'border-foreground bg-secondary/40 -translate-y-0.5'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-muted-foreground">
                  01
                </span>
                <div className="h-8 w-8 rounded-lg border border-border flex items-center justify-center text-foreground">
                  {flow.id === 'support' && <MessageSquare size={15} aria-hidden="true" />}
                  {flow.id === 'sales' && <UserPlus size={15} aria-hidden="true" />}
                  {flow.id === 'ops' && <FileText size={15} aria-hidden="true" />}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">
                  {flow.step1Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step1Sub}
                </div>
              </div>
            </div>

            {/* Step 2: AI Agent */}
            <div
              className={`macos-node p-4 flex flex-col justify-between gap-4 ${
                activeStep === 1
                  ? 'border-[var(--brand-accent)] -translate-y-0.5'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-[var(--brand-accent)] font-medium">
                  02
                </span>
                <div className="h-8 w-8 rounded-lg bg-[var(--brand-accent-soft)] border border-[var(--brand-accent-border)] flex items-center justify-center text-[var(--brand-accent)]">
                  <Bot size={16} aria-hidden="true" />
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">
                  {flow.step2Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step2Sub}
                </div>
              </div>
            </div>

            {/* Step 3: Done */}
            <div
              className={`macos-node p-4 flex flex-col justify-between gap-4 ${
                activeStep === 2
                  ? 'border-foreground bg-secondary/40 -translate-y-0.5'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-muted-foreground">
                  03
                </span>
                <div className="h-8 w-8 rounded-lg border border-border flex items-center justify-center text-[var(--brand-accent)]">
                  <CheckCircle2 size={16} aria-hidden="true" />
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">
                  {flow.step3Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step3Sub}
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar Under the 3 Steps (transform-only) */}
          <div className="mt-3 grid grid-cols-3 gap-3" aria-hidden="true">
            {[0, 1, 2].map((step) => (
              <div
                key={step}
                className="h-1 rounded-full bg-border overflow-hidden"
              >
                <div
                  className={`h-full origin-left transition-transform duration-500 ${
                    step === 1
                      ? 'bg-[var(--brand-accent)]'
                      : 'bg-foreground'
                  } ${activeStep >= step ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
