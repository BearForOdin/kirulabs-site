'use client'

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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

interface NodeDot {
  x: number
  y: number
}

interface FlowPaths {
  width: number
  height: number
  inPaths: string[]
  outPaths: string[]
  trunkTop?: string
  trunkBottom?: string
  dots: NodeDot[]
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function pulseClass(idx: number) {
  if (idx % 3 === 1) return 'flow-pulse-norm-delay'
  if (idx % 3 === 2) return 'flow-pulse-norm-late'
  return 'flow-pulse-norm'
}

export function SystemConsolidation() {
  // Tablet (sm..lg) refs
  const tabStageRef = useRef<HTMLDivElement>(null)
  const tabHubRef = useRef<HTMLDivElement>(null)
  const tabInputRefs = useRef<(HTMLDivElement | null)[]>([])
  const tabOutputRefs = useRef<(HTMLDivElement | null)[]>([])
  const [tabPaths, setTabPaths] = useState<FlowPaths | null>(null)

  // Mobile (<sm) refs
  const mobStageRef = useRef<HTMLDivElement>(null)
  const mobHubRef = useRef<HTMLDivElement>(null)
  const mobInputRefs = useRef<(HTMLDivElement | null)[]>([])
  const mobOutputRefs = useRef<(HTMLDivElement | null)[]>([])
  const [mobPaths, setMobPaths] = useState<FlowPaths | null>(null)

  const measureTablet = useCallback(() => {
    const stage = tabStageRef.current
    const hub = tabHubRef.current
    if (!stage || !hub) return

    const sRect = stage.getBoundingClientRect()
    if (sRect.width === 0 || sRect.height === 0) return

    const hRect = hub.getBoundingClientRect()
    const hubCx = hRect.left - sRect.left + hRect.width / 2
    const hubTop = hRect.top - sRect.top
    const hubBottom = hRect.bottom - sRect.top

    const inPaths: string[] = []
    const outPaths: string[] = []
    const dots: NodeDot[] = []

    // Row 1 (indices 0,1,2) feed down into row 2 or directly to hub
    const row2Left = tabInputRefs.current[3]?.getBoundingClientRect()
    const row2Right = tabInputRefs.current[4]?.getBoundingClientRect()

    tabInputRefs.current.forEach((el, idx) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const bottom = r.bottom - sRect.top

      if (idx === 1) {
        // Middle chip curves straight down between row 2 cards to hub top
        inPaths.push(`M ${cx} ${bottom} L ${hubCx} ${hubTop}`)
        dots.push({ x: cx, y: bottom })
        return
      }

      if (idx === 0 && row2Left) {
        const yEnd = row2Left.top - sRect.top
        inPaths.push(`M ${cx} ${bottom} L ${cx} ${yEnd}`)
        dots.push({ x: cx, y: bottom })
        return
      }

      if (idx === 2 && row2Right) {
        const yEnd = row2Right.top - sRect.top
        inPaths.push(`M ${cx} ${bottom} L ${cx} ${yEnd}`)
        dots.push({ x: cx, y: bottom })
        return
      }

      const targetX = hubCx + (idx === 3 ? -12 : 12)
      const c1y = bottom + (hubTop - bottom) * 0.55
      const c2y = hubTop - (hubTop - bottom) * 0.45
      inPaths.push(`M ${cx} ${bottom} C ${cx} ${c1y}, ${targetX} ${c2y}, ${targetX} ${hubTop}`)
      dots.push({ x: cx, y: bottom })
    })

    tabOutputRefs.current.forEach((el, idx) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const top = r.top - sRect.top
      const startX = hubCx + (idx === 0 ? -12 : idx === 2 ? 12 : 0)
      const c1y = hubBottom + (top - hubBottom) * 0.5
      const c2y = top - (top - hubBottom) * 0.45
      outPaths.push(`M ${startX} ${hubBottom} C ${startX} ${c1y}, ${cx} ${c2y}, ${cx} ${top}`)
      dots.push({ x: cx, y: top })
    })

    setTabPaths({
      width: sRect.width,
      height: sRect.height,
      inPaths,
      outPaths,
      dots,
    })
  }, [])

  const measureMobile = useCallback(() => {
    const stage = mobStageRef.current
    const hub = mobHubRef.current
    if (!stage || !hub) return

    const sRect = stage.getBoundingClientRect()
    if (sRect.width === 0 || sRect.height === 0) return

    const hRect = hub.getBoundingClientRect()
    const trunkX = hRect.left - sRect.left + hRect.width / 2
    const hubTop = hRect.top - sRect.top
    const hubBottom = hRect.bottom - sRect.top

    const inPaths: string[] = []
    const outPaths: string[] = []
    const dots: NodeDot[] = []

    let minInCy = hubTop
    mobInputRefs.current.forEach((el) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const left = r.left - sRect.left
      const cy = r.top - sRect.top + r.height / 2
      if (cy < minInCy) minInCy = cy
      const cornerY = Math.min(hubTop, cy + 16)
      inPaths.push(`M ${left} ${cy} L ${trunkX + 10} ${cy} Q ${trunkX} ${cy}, ${trunkX} ${cornerY} L ${trunkX} ${hubTop}`)
      dots.push({ x: left, y: cy })
    })

    let maxOutCy = hubBottom
    mobOutputRefs.current.forEach((el) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const left = r.left - sRect.left
      const cy = r.top - sRect.top + r.height / 2
      if (cy > maxOutCy) maxOutCy = cy
      const startY = Math.max(hubBottom, cy - 16)
      outPaths.push(`M ${trunkX} ${hubBottom} L ${trunkX} ${startY} Q ${trunkX} ${cy}, ${trunkX + 10} ${cy} L ${left} ${cy}`)
      dots.push({ x: left, y: cy })
    })

    setMobPaths({
      width: sRect.width,
      height: sRect.height,
      inPaths,
      outPaths,
      trunkTop: `M ${trunkX} ${minInCy} L ${trunkX} ${hubTop}`,
      trunkBottom: `M ${trunkX} ${hubBottom} L ${trunkX} ${maxOutCy}`,
      dots,
    })
  }, [])

  const measureAll = useCallback(() => {
    measureTablet()
    measureMobile()
  }, [measureTablet, measureMobile])

  useIsoLayoutEffect(() => {
    measureAll()
    const stages = [tabStageRef.current, mobStageRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    )
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measureAll()) : null
    stages.forEach((el) => ro?.observe(el))
    window.addEventListener('resize', measureAll, { passive: true })
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(measureAll)
    }
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measureAll)
    }
  }, [measureAll])

  return (
    <MacWindow
      title="system-bus — unified stack"
      matSrc="/frames/mat-systems.jpg"
      matGradient="linear-gradient(135deg, #5f7b96 0%, #9fa9c8 55%, #dfe3eb 100%)"
      contentClassName="p-4 sm:p-6 lg:p-8 xl:p-10"
    >
      {/* DESKTOP (1024px+): clean left-to-right architectural flow */}
      <div className="hidden lg:grid grid-cols-[1fr_minmax(72px,110px)_minmax(88px,112px)_minmax(72px,110px)_1fr] items-center relative min-h-[340px]">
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
                  pathLength={100}
                  fill="none"
                  stroke="var(--brand-accent)"
                  strokeWidth="1.5"
                  className={pulseClass(idx)}
                />
              )}
            </React.Fragment>
          ))}
        </svg>

        <div className="flex items-center justify-center relative z-10">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-border-strong bg-background/80">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background shadow-md">
              <img
                src="/kiru-logo.png"
                alt="KiruLabs Core"
                width={28}
                height={28}
                className="h-7 w-7 object-contain invert"
              />
            </div>
          </div>
        </div>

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
                pathLength={100}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="1.5"
                className={pulseClass(idx)}
              />
            </React.Fragment>
          ))}
        </svg>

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

      {/* TABLET (640px–1023px): live animated vertical mind map */}
      <div ref={tabStageRef} className="hidden sm:block lg:hidden relative py-1">
        {tabPaths && (
          <svg
            aria-hidden="true"
            width={tabPaths.width}
            height={tabPaths.height}
            viewBox={`0 0 ${tabPaths.width} ${tabPaths.height}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            {tabPaths.inPaths.map((d, idx) => (
              <React.Fragment key={`ts-in-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                {(idx === 1 || idx === 3 || idx === 4) && (
                  <path
                    d={d}
                    pathLength={100}
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className={pulseClass(idx)}
                  />
                )}
              </React.Fragment>
            ))}
            {tabPaths.outPaths.map((d, idx) => (
              <React.Fragment key={`ts-out-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                <path
                  d={d}
                  pathLength={100}
                  fill="none"
                  stroke="var(--brand-accent)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className={pulseClass(idx)}
                />
              </React.Fragment>
            ))}
            {tabPaths.dots.map((dot, idx) => (
              <circle
                key={`ts-dot-${idx}`}
                cx={dot.x}
                cy={dot.y}
                r="2.75"
                fill="var(--card)"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
            ))}
          </svg>
        )}

        <div className="relative z-10 space-y-3.5">
          <div className="grid grid-cols-3 gap-3.5">
            {INPUTS.slice(0, 3).map((label, idx) => (
              <div
                key={label}
                ref={(el) => {
                  tabInputRefs.current[idx] = el
                }}
                className="macos-node px-3 py-2.5 text-center text-xs font-medium text-foreground"
              >
                {label}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-16 max-w-md mx-auto">
            {INPUTS.slice(3, 5).map((label, i) => (
              <div
                key={label}
                ref={(el) => {
                  tabInputRefs.current[3 + i] = el
                }}
                className="macos-node px-3 py-2.5 text-center text-xs font-medium text-foreground"
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex justify-center my-9">
          <div
            ref={tabHubRef}
            className="flex h-20 w-20 items-center justify-center rounded-full border border-border-strong bg-background/85 shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background shadow-md">
              <img
                src="/kiru-logo.png"
                alt="KiruLabs Core"
                width={24}
                height={24}
                className="h-6 w-6 object-contain invert"
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3">
          {OUTPUTS.map((out, idx) => (
            <div
              key={out.title}
              ref={(el) => {
                tabOutputRefs.current[idx] = el
              }}
              className="macos-node px-3.5 py-3 text-left"
            >
              <div className="text-[13px] font-semibold text-foreground leading-snug">
                {out.title}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground leading-snug">
                {out.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE (<640px): clean left-spine animated mind-map tree */}
      <div ref={mobStageRef} className="sm:hidden relative py-1">
        {mobPaths && (
          <svg
            aria-hidden="true"
            width={mobPaths.width}
            height={mobPaths.height}
            viewBox={`0 0 ${mobPaths.width} ${mobPaths.height}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            {mobPaths.trunkTop && (
              <path d={mobPaths.trunkTop} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            )}
            {mobPaths.trunkBottom && (
              <path d={mobPaths.trunkBottom} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            )}
            {mobPaths.inPaths.map((d, idx) => (
              <React.Fragment key={`ms-in-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                {idx % 2 === 0 && (
                  <path
                    d={d}
                    pathLength={100}
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className={pulseClass(idx)}
                  />
                )}
              </React.Fragment>
            ))}
            {mobPaths.outPaths.map((d, idx) => (
              <React.Fragment key={`ms-out-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                <path
                  d={d}
                  pathLength={100}
                  fill="none"
                  stroke="var(--brand-accent)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className={pulseClass(idx + 1)}
                />
              </React.Fragment>
            ))}
            {mobPaths.dots.map((dot, idx) => (
              <circle
                key={`ms-dot-${idx}`}
                cx={dot.x}
                cy={dot.y}
                r="2.5"
                fill="var(--card)"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
            ))}
          </svg>
        )}

        <div className="relative z-10 space-y-2 pl-[56px]">
          <p className="text-[11px] font-mono text-muted-foreground pb-0.5">
            Scattered inputs
          </p>
          {INPUTS.map((label, idx) => (
            <div
              key={label}
              ref={(el) => {
                mobInputRefs.current[idx] = el
              }}
              className="macos-node px-3 py-2 text-[12px] font-medium text-foreground"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center gap-3 my-4">
          <div
            ref={mobHubRef}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-sm ring-4 ring-[var(--surface-window)]"
          >
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={22}
              height={22}
              className="h-5 w-5 object-contain invert"
            />
          </div>
          <div className="text-xs font-medium text-foreground">
            Unified in one system
          </div>
        </div>

        <div className="relative z-10 space-y-2 pl-[56px]">
          <p className="text-[11px] font-mono text-muted-foreground pb-0.5">
            Clear outcomes
          </p>
          {OUTPUTS.map((out, idx) => (
            <div
              key={out.title}
              ref={(el) => {
                mobOutputRefs.current[idx] = el
              }}
              className="macos-node px-3 py-2.5"
            >
              <div className="text-[12.5px] font-semibold text-foreground leading-snug">
                {out.title}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                {out.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
