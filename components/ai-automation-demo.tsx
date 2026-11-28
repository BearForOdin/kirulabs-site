'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  FileText,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react'

interface WorkflowScenario {
  id: string
  label: string
  triggerTitle: string
  triggerSub: string
  aiAction: string
  aiLatency: string
  outputs: string[]
  metricValue: string
  metricLabel: string
  logLine: string
}

const SCENARIOS: WorkflowScenario[] = [
  {
    id: 'support',
    label: 'Customer Support AI',
    triggerTitle: 'WhatsApp & Web Inquiry',
    triggerSub: 'Incoming client question',
    aiAction: 'Intent & Knowledge Base Match',
    aiLatency: '0.28s processing',
    outputs: ['Instant Reply Sent', 'CRM Lead Logged', '24/7 Auto-Resolution'],
    metricValue: '94%',
    metricLabel: 'Queries Auto-Resolved',
    logLine: '[AI-CORE] Parsed WhatsApp inquiry → Dispatched verified answer in 280ms ✓',
  },
  {
    id: 'sales',
    label: 'Sales & Lead Triage',
    triggerTitle: 'New Business Lead',
    triggerSub: 'Form or social inbound',
    aiAction: 'Lead Scoring & Custom Proposal',
    aiLatency: '0.35s processing',
    outputs: ['Lead Qualified', 'Follow-Up Email Sent', 'Calendar Booking Link'],
    metricValue: '3.8×',
    metricLabel: 'Faster Lead Conversion',
    logLine: '[AI-CORE] Scored enterprise lead (98/100) → Sent tailored proposal & booking link ✓',
  },
  {
    id: 'ops',
    label: 'Operations & Invoicing',
    triggerTitle: 'Invoice / Document Upload',
    triggerSub: 'PDF, receipt, or spreadsheet',
    aiAction: 'Vision OCR & Ledger Extraction',
    aiLatency: '0.42s processing',
    outputs: ['Data Validated', 'Accounting Synced', 'Zero Human Entry Error'],
    metricValue: '-85%',
    metricLabel: 'Manual Admin Hours',
    logLine: '[AI-CORE] Extracted 42 invoice line-items → Synced to finance ledger with 0 errors ✓',
  },
]

interface AiAutomationDemoProps {
  compact?: boolean
}

export function AiAutomationDemo({ compact = false }: AiAutomationDemoProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [stepPhase, setStepPhase] = useState<0 | 1 | 2>(2)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SCENARIOS.length)
    }, 5200)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    setStepPhase(0)
    const t1 = setTimeout(() => setStepPhase(1), 400)
    const t2 = setTimeout(() => setStepPhase(2), 950)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [activeIdx])

  const scenario = SCENARIOS[activeIdx]

  return (
    <div className="glass-card p-5 sm:p-8 md:p-10 relative overflow-hidden">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-5 mb-6 border-b border-border">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-600 text-white px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-widest shadow-[0_0_16px_rgba(147,51,234,0.4)]">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
            AI AUTOMATION
          </span>
          <span className="text-xs font-mono text-muted-foreground hidden sm:inline">
            INTERACTIVE WORKFLOW DEMO
          </span>
        </div>

        <span className="text-xs font-mono font-semibold text-purple-600 dark:text-purple-400">
          24/7 AUTONOMOUS AGENTS
        </span>
      </div>

      {/* Main Content + Interactive Infographic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy & CTA (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
            AI Automated Solutions
          </h2>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Eliminate repetitive manual tasks. We deploy custom AI agents that answer customers, qualify leads, process documents, and update your business systems automatically.
          </p>

          {/* Scenario Selector Pills */}
          <div className="space-y-2 pt-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Click to test live automation flow:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SCENARIOS.map((item, idx) => {
                const isSelected = idx === activeIdx
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer border ${
                      isSelected
                        ? 'bg-foreground text-background border-foreground shadow-2xs'
                        : 'bg-transparent text-muted-foreground border-border hover:border-foreground/50 hover:text-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Get Started Button */}
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link
              href="/get-started?idea=AI%20Automated%20Solutions"
              className="w-full sm:w-auto"
            >
              <Button className="w-full sm:w-auto group rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium px-6 h-10 gap-2 transition-all duration-300 hover:-translate-y-0.5">
                <span>Get Started</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </Link>

            {!compact && (
              <Link
                href="/ideas/ai-automated-solutions"
                className="text-xs font-mono text-muted-foreground hover:text-foreground underline underline-offset-4"
              >
                View Specs →
              </Link>
            )}
          </div>
        </div>

        {/* Right Interactive Animated Mini Infographic (7 cols) */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border p-4 sm:p-6 space-y-5 relative overflow-hidden">
            {/* Subtle Purple Ambient Glow behind the AI Core */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-purple-600/15 blur-2xl" />

            {/* Top Infographic Telemetry Bar */}
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pb-3 border-b border-border">
              <span className="inline-flex items-center gap-1.5 text-foreground font-semibold">
                <Sparkles size={13} className="text-purple-600 dark:text-purple-400" />
                {scenario.label} Pipeline
              </span>
              <span className="text-purple-600 dark:text-purple-400 font-semibold">
                {scenario.metricValue} {scenario.metricLabel}
              </span>
            </div>

            {/* 3-Node Animated Pipeline Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-stretch relative">
              {/* NODE 1: INPUT TRIGGER */}
              <div
                className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all duration-300 ${
                  stepPhase >= 0
                    ? 'border-foreground/40 bg-secondary/30'
                    : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground">
                    01 • Trigger
                  </span>
                  <div className="h-7 w-7 rounded-lg border border-border flex items-center justify-center text-foreground">
                    {scenario.id === 'support' && <MessageSquare size={14} />}
                    {scenario.id === 'sales' && <TrendingUp size={14} />}
                    {scenario.id === 'ops' && <FileText size={14} />}
                  </div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-foreground">
                    {scenario.triggerTitle}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {scenario.triggerSub}
                  </div>
                </div>
                {/* Animated Outgoing Pulse Bar */}
                <div className="mt-3 h-1 w-full rounded-full bg-border overflow-hidden">
                  <div className="h-full bg-purple-600 dark:bg-purple-400 animate-pulse w-full" />
                </div>
              </div>

              {/* NODE 2: KIRULABS AI AGENT CORE (Purple Animated Centerpiece) */}
              <div
                className={`rounded-xl border p-3.5 flex flex-col justify-between relative transition-all duration-500 ${
                  stepPhase >= 1
                    ? 'border-purple-500/80 shadow-[0_0_24px_rgba(147,51,234,0.18)]'
                    : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase text-purple-600 dark:text-purple-400 font-semibold">
                    02 • Kiru AI Core
                  </span>
                  <div className="relative h-7 w-7 rounded-lg bg-purple-600/15 border border-purple-500/50 flex items-center justify-center text-purple-600 dark:text-purple-300">
                    <Bot size={15} className="animate-bounce" />
                  </div>
                </div>

                <div>
                  <div className="text-xs sm:text-sm font-bold text-foreground">
                    {scenario.aiAction}
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-600 dark:text-purple-400 mt-0.5">
                    <Zap size={11} />
                    <span>{scenario.aiLatency}</span>
                  </div>
                </div>

                {/* Animated Purple Neural Activity Bars */}
                <div className="mt-3 flex items-end gap-1 h-3">
                  {[60, 100, 45, 90, 70, 100, 55, 85].map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: stepPhase >= 1 ? `${h}%` : '25%',
                        transitionDelay: `${i * 40}ms`,
                      }}
                      className="flex-1 rounded-xs bg-purple-600 dark:bg-purple-400 transition-all duration-300"
                    />
                  ))}
                </div>
              </div>

              {/* NODE 3: AUTOMATED EXECUTION OUTPUTS */}
              <div
                className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all duration-500 ${
                  stepPhase >= 2
                    ? 'border-foreground bg-secondary/30'
                    : 'border-border opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground">
                    03 • Executed
                  </span>
                  <Cpu size={14} className="text-foreground" />
                </div>

                <div className="space-y-1.5 my-1">
                  {scenario.outputs.map((out, idx) => (
                    <div
                      key={out}
                      style={{ transitionDelay: `${idx * 90}ms` }}
                      className={`flex items-center gap-1.5 text-[11px] font-medium transition-all duration-300 ${
                        stepPhase >= 2
                          ? 'opacity-100 translate-x-0 text-foreground'
                          : 'opacity-40 -translate-x-1 text-muted-foreground'
                      }`}
                    >
                      <CheckCircle2
                        size={12}
                        className="text-purple-600 dark:text-purple-400 shrink-0"
                      />
                      <span className="truncate">{out}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Live Telemetry Log Ticker */}
            <div className="rounded-lg border border-border bg-secondary/40 px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-muted-foreground truncate">
                {scenario.logLine}
              </span>
              <span className="shrink-0 text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                ACTIVE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
