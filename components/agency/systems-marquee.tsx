import React from 'react'
import Link from 'next/link'

const ROW_ONE = [
  { label: 'siesie.app', href: '/ideas/siesie-app' },
  { label: 'Kasa AI', href: '/ideas/kasa' },
  { label: 'MenuView 3D', href: '/ideas/menuview-3d' },
  { label: 'World Community Church', href: '/ideas/world-community-church' },
  { label: 'AI Automation', href: '/ideas/ai-automated-solutions' },
]

const ROW_TWO = [
  { label: 'Workflow agents', href: '/#services' },
  { label: 'Cloud & API security', href: '/security' },
  { label: 'Web & mobile builds', href: '/ideas' },
  { label: 'Motion & 3D video', href: '/ideas/menuview-3d' },
  { label: 'NFC & smart hardware', href: '/get-started?idea=Custom%20NFC%20Systems' },
]

export function SystemsMarquee() {
  return (
    <div className="macos-card overflow-hidden grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr]">
      {/* Static left summary cell */}
      <div className="bg-secondary/70 border-b md:border-b-0 md:border-r border-border p-5 sm:p-6 lg:p-7 flex flex-col justify-center">
        <div className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          4 live products
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
          Shipped end to end, from scoping call to handover in Ghana and beyond.
        </p>
      </div>

      {/* Dual counter-scrolling rails with soft edge fade masks */}
      <div
        className="marquee-rail overflow-hidden flex flex-col divide-y divide-border"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div className="flex w-max marquee-left">
          {[...ROW_ONE, ...ROW_ONE].map((item, i) => (
            <Link
              key={`${item.label}-${i}`}
              href={item.href}
              className="flex items-center justify-center h-16 sm:h-20 px-5 sm:px-8 border-r border-border text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex w-max marquee-right">
          {[...ROW_TWO, ...ROW_TWO].map((item, i) => (
            <Link
              key={`${item.label}-${i}`}
              href={item.href}
              className="flex items-center justify-center h-16 sm:h-20 px-5 sm:px-8 border-r border-border text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
