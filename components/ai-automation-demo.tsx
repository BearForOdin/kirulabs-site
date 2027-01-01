'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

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
    tab: 'Customer replies',
    step1Title: 'Message in',
    step1Sub: 'WhatsApp or web',
    step2Title: 'Assistant',
    step2Sub: 'Writes instant reply',
    step3Title: 'Solved',
    step3Sub: 'Customer helped 24/7',
  },
  {
    id: 'sales',
    tab: 'Lead booking',
    step1Title: 'New inquiry',
    step1Sub: 'Client form or chat',
    step2Title: 'Assistant',
    step2Sub: 'Qualifies & follows up',
    step3Title: 'Booked',
    step3Sub: 'Added to calendar',
  },
  {
    id: 'ops',
    tab: 'Invoicing',
    step1Title: 'Receipt / PDF',
    step1Sub: 'Invoice uploaded',
    step2Title: 'Assistant',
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
  const steps = [
    { title: flow.step1Title, sub: flow.step1Sub },
    { title: flow.step2Title, sub: flow.step2Sub },
    { title: flow.step3Title, sub: flow.step3Sub },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5">
        <h2 className="kl-h2">Workflow automation</h2>
        <p className="kl-text">
          Automate customer replies, client bookings and daily paperwork. Pick an example to see how it runs.
        </p>
        <div className="flex flex-wrap gap-2 mt-6" role="group" aria-label="Examples">
          {FLOWS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === activeIdx}
              onClick={() => {
                setActiveIdx(idx)
                setActiveStep(0)
              }}
              className="kl-chip"
            >
              {item.tab}
            </button>
          ))}
        </div>
        <div className="kl-cta">
          <Link href="/get-started?idea=Workflow%20automation%20(Free%20demo)" className="kl-btn">
            Book a free demo
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7">
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 list-none m-0 p-0">
          {steps.map((step, i) => (
            <li
              key={i}
              className="kl-card"
              style={activeStep === i ? { borderColor: 'rgba(255, 138, 61, 0.6)' } : undefined}
            >
              <div className="kl-card__top">
                <span className="kl-card__num">{String(i + 1).padStart(2, '0')}</span>
                {activeStep === i && <span className="kl-card__status">now</span>}
              </div>
              <h3 className="kl-card__name kl-card__name--sm">{step.title}</h3>
              <p className="kl-card__body" style={{ marginBottom: 0 }}>{step.sub}</p>
            </li>
          ))}
        </ol>
        <div className="mt-3 grid grid-cols-3 gap-3" aria-hidden="true">
          {[0, 1, 2].map((step) => (
            <div key={step} className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
              <div
                className={`h-full origin-left transition-transform duration-500 ${activeStep >= step ? 'scale-x-100' : 'scale-x-0'}`}
                style={{ background: 'linear-gradient(90deg, var(--sun-2), var(--sun))' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
