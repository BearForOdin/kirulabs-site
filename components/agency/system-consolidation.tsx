import React from 'react'
import { MacWindow } from './mac-window'

const INPUTS = [
  'WhatsApp messages',
  'Web inquiry forms',
  'Spreadsheets',
  'Invoices & PDFs',
  'Support tickets',
]

const OUTPUTS = [
  { title: 'Unified records', detail: 'One clean source across every tool' },
  { title: 'Automated replies', detail: 'Instant answers in your brand voice' },
  { title: 'Reports you trust', detail: 'Clear status without manual cleanup' },
]

export function SystemConsolidation() {
  return (
    <MacWindow
      title="system-bus — unified stack"
      matSrc="/frames/mat-systems.jpg"
      matGradient="linear-gradient(135deg, #5f7b96 0%, #9fa9c8 55%, #dfe3eb 100%)"
      contentClassName="p-4 sm:p-6 lg:p-8 xl:p-10"
    >
      {/* Desktop (1024px+): clean left-to-right architectural flow */}
      <div className="hidden lg:grid grid-cols-[1fr_minmax(72px,110px)_minmax(88px,112px)_minmax(72px,110px)_1fr] items-center relative min-h-[340px]">
        {/* Inputs stack */}
        <div className="space-y-3 relative z-10">
          {INPUTS.map((label) => (
            <div
              key={label}
              className="macos-node px-4 py-3 text-[13px] font-medium text-foreground"
            >
              {label}
            </div>
          ))}
        </div>

        {/* Connector SVG left -> hub */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 340"
          preserveAspectRatio="none"
          className="h-full w-full pointer-events-none"
        >
          {[32, 100, 170, 240, 308].map((y, idx) => (
            <React.Fragment key={y}>
              <path
                d={`M 0 ${y} L 54 ${y} L 54 170 L 110 170`}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
              {idx % 2 === 0 && (
                <path
                  d={`M 0 ${y} L 54 ${y} L 54 170 L 110 170`}
                  fill="none"
                  stroke="var(--brand-accent)"
                  strokeWidth="1.4"
                  className={idx === 2 ? 'flow-pulse-delay' : 'flow-pulse'}
                />
              )}
            </React.Fragment>
          ))}
        </svg>

        {/* Central KiruLabs Hub */}
        <div className="flex items-center justify-center relative z-10">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-border-strong bg-background/80">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background shadow-md">
              <img
                src="/kiru-logo.png"
                alt="KiruLabs Core"
                width={28}
                height={28}
                className="h-7 w-7 object-contain invert dark:invert-0"
              />
            </div>
          </div>
        </div>

        {/* Connector SVG hub -> right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 340"
          preserveAspectRatio="none"
          className="h-full w-full pointer-events-none"
        >
          {[80, 170, 260].map((y, idx) => (
            <React.Fragment key={y}>
              <path
                d={`M 0 170 L 56 170 L 56 ${y} L 110 ${y}`}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
              <path
                d={`M 0 170 L 56 170 L 56 ${y} L 110 ${y}`}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="1.4"
                className={idx === 1 ? 'flow-pulse-delay' : 'flow-pulse'}
              />
            </React.Fragment>
          ))}
        </svg>

        {/* Outputs stack */}
        <div className="space-y-4 relative z-10">
          {OUTPUTS.map((out) => (
            <div key={out.title} className="macos-node px-4 py-3.5">
              <div className="text-[13.5px] font-semibold text-foreground">
                {out.title}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {out.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile & portrait tablet: stacked clean conversion */}
      <div className="lg:hidden space-y-4">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
          {INPUTS.map((label) => (
            <div
              key={label}
              className="macos-node px-3 py-2.5 text-center sm:text-left text-xs font-medium text-foreground break-words"
            >
              {label}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground text-background">
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={22}
              height={22}
              className="h-5 w-5 object-contain invert dark:invert-0"
            />
          </div>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {OUTPUTS.map((out) => (
            <div key={out.title} className="macos-node px-4 py-3">
              <div className="text-sm font-semibold text-foreground">
                {out.title}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {out.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
