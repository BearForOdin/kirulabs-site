'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  ArrowRight,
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
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev === 2) {
          setActiveIdx((idx) => (idx + 1) % FLOWS.length)
          return 0
        }
        return (prev + 1) as 0 | 1 | 2
      })
    }, 1600)
    return () => clearInterval(stepTimer)
  }, [])

  const flow = FLOWS[activeIdx]

  return (
    <div className="glass-card p-5 sm:p-8 md:p-10">
      {/* Minimal Header Bar */}
      <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-border">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-widest">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
          AI AUTOMATION
        </span>
        <span className="text-xs font-mono font-semibold text-foreground">
          24/7 AUTO
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Left: Plain Title, 1-Sentence Pitch, Tabs & CTA */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
            AI Automated Solutions
          </h2>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Automate your customer replies, client bookings, and daily business tasks effortlessly.
          </p>

          {/* Simple Scenario Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {FLOWS.map((item, idx) => {
              const selected = idx === activeIdx
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx)
                    setActiveStep(0)
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer border ${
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

          <div className="pt-2">
            <Link
              href="/get-started?idea=AI%20Automated%20Solutions%20(Free%20Demo)"
              className="block sm:inline-block"
            >
              <Button className="w-full sm:w-auto group rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium px-6 h-10 gap-2 transition-all duration-300 hover:-translate-y-0.5">
                <span>Free Demo</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </Link>
          </div>
        </div>

        {/* Right: Clean 3-Step Animated Infographic */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
            {/* Step 1: Input */}
            <div
              className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-all duration-300 ${
                activeStep === 0
                  ? 'border-foreground bg-secondary/40 -translate-y-0.5'
                  : 'border-border'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-muted-foreground">
                  01
                </span>
                <div className="h-8 w-8 rounded-lg border border-border flex items-center justify-center text-foreground">
                  {flow.id === 'support' && <MessageSquare size={15} />}
                  {flow.id === 'sales' && <UserPlus size={15} />}
                  {flow.id === 'ops' && <FileText size={15} />}
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">
                  {flow.step1Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step1Sub}
                </div>
              </div>
            </div>

            {/* Step 2: AI Agent (Purple Accent) */}
            <div
              className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-all duration-300 ${
                activeStep === 1
                  ? 'border-purple-500 shadow-[0_0_20px_rgba(147,51,234,0.16)] -translate-y-0.5'
                  : 'border-border'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-semibold">
                  02
                </span>
                <div className="h-8 w-8 rounded-lg bg-purple-600/15 border border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Bot
                    size={16}
                    className={activeStep === 1 ? 'animate-bounce' : ''}
                  />
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">
                  {flow.step2Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step2Sub}
                </div>
              </div>
            </div>

            {/* Step 3: Done */}
            <div
              className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-all duration-300 ${
                activeStep === 2
                  ? 'border-foreground bg-secondary/40 -translate-y-0.5'
                  : 'border-border'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-muted-foreground">
                  03
                </span>
                <div className="h-8 w-8 rounded-lg border border-border flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <CheckCircle2 size={16} />
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">
                  {flow.step3Title}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {flow.step3Sub}
                </div>
              </div>
            </div>
          </div>

          {/* Animated Progress Bar Under the 3 Steps */}
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[0, 1, 2].map((step) => (
              <div
                key={step}
                className="h-1 rounded-full bg-border overflow-hidden"
              >
                <div
                  className={`h-full transition-all duration-500 ${
                    step === 1
                      ? 'bg-purple-600 dark:bg-purple-400'
                      : 'bg-foreground'
                  } ${activeStep >= step ? 'w-full' : 'w-0'}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
