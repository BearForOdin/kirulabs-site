'use client'

import React, { useState } from 'react'
import { Plus } from 'lucide-react'

const FAQS = [
  {
    q: 'Who owns the code and systems after handover?',
    a: 'You do. We build directly in your repository and cloud accounts whenever possible, so nothing is locked behind a proprietary KiruLabs platform.',
  },
  {
    q: 'How long does a typical build take?',
    a: 'Focused business websites ship in 5 days. Custom AI agents, automations, and full-stack platforms typically go live in 2 to 6 weeks with weekly working builds.',
  },
  {
    q: 'Can you connect to the tools we already use?',
    a: 'Yes. We plug into WhatsApp, email, CRM systems, Google Workspace, payment providers including Mobile Money, and existing databases without forcing a migration.',
  },
  {
    q: 'What happens after launch?',
    a: 'Every project ends with written documentation and a team walkthrough. Optional support retainers are available when you want ongoing monitoring or upgrades.',
  },
  {
    q: 'How is our business data handled?',
    a: 'Systems run in your own cloud environment wherever possible. Whenever a third-party model API is used, we confirm exactly what it receives and retains before you sign.',
  },
]

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="macos-card bg-secondary/45 dark:bg-secondary/35 p-5 sm:p-10 lg:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 lg:gap-16 items-start">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground leading-tight text-balance">
            Before you book a call.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Straight answers on ownership, timelines, and security.
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                >
                  <span className="text-[15px] sm:text-base font-medium text-foreground group-hover:opacity-80 transition-opacity">
                    {item.q}
                  </span>
                  <Plus
                    size={18}
                    className={`shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? 'rotate-45 text-foreground' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-5 pr-0 sm:pr-8 text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
