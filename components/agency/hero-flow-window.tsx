'use client'

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MacWindow } from './mac-window'

const PROBLEMS = [
  'Growth is bottlenecked',
  'Most daily work is manual',
  'Headcount scales with load',
  'Tools do not share data',
  'Reports built by hand',
  'Customer leads slip through',
]

const OUTCOMES = [
  { title: 'Workflows run end to end', detail: 'Triggered automatically, around the clock' },
  { title: 'Instant customer replies', detail: 'Web, WhatsApp, and voice answered in seconds' },
  { title: 'Onboarding', detail: 'Weeks compressed into days' },
  { title: 'First agent live', detail: 'Shipped into your stack, not a sandbox' },
  { title: 'Support load', detail: 'Resolved upfront, not deferred' },
  { title: 'Errors', detail: 'Flagged before they reach customers' },
]

interface MeasuredPaths {
  width: number
  height: number
  topPaths: string[]
  busStem: string
  busRail: string
  dropPaths: string[]
  pulseOutPaths: string[]
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function HeroFlowWindow() {
  const stageRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const problemRefs = useRef<(HTMLDivElement | null)[]>([])
  const outcomeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [paths, setPaths] = useState<MeasuredPaths | null>(null)

  const measure = useCallback(() => {
    const stage = stageRef.current
    const hub = hubRef.current
    if (!stage || !hub) return

    const sRect = stage.getBoundingClientRect()
    if (sRect.width === 0 || sRect.height === 0) return

    const hRect = hub.getBoundingClientRect()
    const hubCx = hRect.left - sRect.left + hRect.width / 2
    const hubTop = hRect.top - sRect.top
    const hubBottom = hRect.bottom - sRect.top
    const hubLeft = hRect.left - sRect.left
    const hubRight = hRect.right - sRect.left
    const hubCy = hRect.top - sRect.top + hRect.height / 2

    const topPaths: string[] = []
    problemRefs.current.forEach((el, idx) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const bottom = r.bottom - sRect.top
      const right = r.right - sRect.left
      const left = r.left - sRect.left
      const cy = r.top - sRect.top + r.height / 2

      // Flanking middle chips enter horizontally into hub left/right edges
      if (idx === 3) {
        const midX = (right + hubLeft) / 2
        topPaths.push(`M ${right} ${cy} C ${midX} ${cy}, ${midX} ${hubCy}, ${hubLeft} ${hubCy}`)
        return
      }
      if (idx === 5) {
        const midX = (left + hubRight) / 2
        topPaths.push(`M ${left} ${cy} C ${midX} ${cy}, ${midX} ${hubCy}, ${hubRight} ${hubCy}`)
        return
      }

      // Top 4 problem chips curve smoothly into the top edge of the hub square
      const spreadOffset = (idx === 0 ? -18 : idx === 1 ? -6 : idx === 2 ? 6 : 18)
      const targetX = hubCx + spreadOffset
      const ctrlY1 = bottom + (hubTop - bottom) * 0.55
      const ctrlY2 = hubTop - (hubTop - bottom) * 0.45
      topPaths.push(`M ${cx} ${bottom} C ${cx} ${ctrlY1}, ${targetX} ${ctrlY2}, ${targetX} ${hubTop}`)
    })

    const outcomeAnchors = outcomeRefs.current
      .map((el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return {
          x: r.left - sRect.left + r.width / 2,
          top: r.top - sRect.top,
        }
      })
      .filter((a): a is { x: number; top: number } => a !== null)

    if (outcomeAnchors.length === 0) return

    const minTop = Math.min(...outcomeAnchors.map((a) => a.top))
    const busY = Math.round(hubBottom + (minTop - hubBottom) * 0.48)
    const minX = Math.min(...outcomeAnchors.map((a) => a.x))
    const maxX = Math.max(...outcomeAnchors.map((a) => a.x))

    const busStem = `M ${hubCx} ${hubBottom} L ${hubCx} ${busY}`
    const busRail = `M ${minX} ${busY} L ${maxX} ${busY}`
    const dropPaths = outcomeAnchors.map((a) => `M ${a.x} ${busY} L ${a.x} ${a.top}`)
    const pulseOutPaths = outcomeAnchors
      .filter((_, i) => i === 0 || i === 2 || i === 4)
      .map((a) => `M ${hubCx} ${hubBottom} L ${hubCx} ${busY} L ${a.x} ${busY} L ${a.x} ${a.top}`)

    setPaths({
      width: sRect.width,
      height: sRect.height,
      topPaths,
      busStem,
      busRail,
      dropPaths,
      pulseOutPaths,
    })
  }, [])

  useIsoLayoutEffect(() => {
    measure()
    const stage = stageRef.current
    if (!stage || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(stage)
    window.addEventListener('resize', measure, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  return (
    <MacWindow
      title="kirulabs — system-architecture"
      matSrc="/frames/mat-hero.jpg"
      matGradient="linear-gradient(135deg, #6b5ca5 0%, #9ea5ba 48%, #c9c3e2 100%)"
      contentClassName="p-4 sm:p-6 lg:p-8 xl:p-10"
    >
      {/* Desktop: exact DOM-measured hub-and-spoke SVG diagram */}
      <div ref={stageRef} className="hidden lg:block relative">
        {paths && (
          <svg
            aria-hidden="true"
            width={paths.width}
            height={paths.height}
            viewBox={`0 0 ${paths.width} ${paths.height}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            {paths.topPaths.map((d, idx) => (
              <React.Fragment key={`top-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                {(idx === 0 || idx === 2 || idx === 3) && (
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className={idx === 2 ? 'flow-pulse-delay' : 'flow-pulse'}
                  />
                )}
              </React.Fragment>
            ))}

            <path
              d={paths.busStem}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.25"
            />
            <path
              d={paths.busRail}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {paths.dropPaths.map((d, idx) => (
              <path
                key={`drop-${idx}`}
                d={d}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
            ))}
            {paths.pulseOutPaths.map((d, idx) => (
              <path
                key={`pulse-out-${idx}`}
                d={d}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={idx === 1 ? 'flow-pulse-delay' : 'flow-pulse'}
              />
            ))}
          </svg>
        )}

        {/* Top row problem chips (indices 0, 1, 2, 4) */}
        <div className="relative z-10 grid grid-cols-4 gap-3.5 xl:gap-6 pt-1">
          {[0, 1, 2, 4].map((pIdx) => (
            <div
              key={PROBLEMS[pIdx]}
              ref={(el) => {
                problemRefs.current[pIdx] = el
              }}
              className="macos-node min-w-0 px-2.5 xl:px-3.5 py-2.5 text-center text-[12px] xl:text-[13px] leading-snug text-foreground break-words"
            >
              {PROBLEMS[pIdx]}
            </div>
          ))}
        </div>

        {/* Middle flanking chips + centered KiruLabs hub */}
        <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4 xl:gap-6 mt-12 xl:mt-14">
          <div className="flex justify-center">
            <div
              ref={(el) => {
                problemRefs.current[3] = el
              }}
              className="macos-node px-3 xl:px-4 py-2.5 text-[12px] xl:text-[13px] text-center text-foreground"
            >
              {PROBLEMS[3]}
            </div>
          </div>

          {/* Central KiruLabs Hub */}
          <div
            ref={hubRef}
            className="relative flex h-14 w-14 xl:h-16 xl:w-16 items-center justify-center rounded-2xl bg-foreground text-background shadow-lg ring-8 ring-[var(--surface-window)]"
          >
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={32}
              height={32}
              className="h-7 w-7 xl:h-8 xl:w-8 object-contain invert dark:invert-0"
            />
          </div>

          <div className="flex justify-center">
            <div
              ref={(el) => {
                problemRefs.current[5] = el
              }}
              className="macos-node px-3 xl:px-4 py-2.5 text-[12px] xl:text-[13px] text-center text-foreground"
            >
              {PROBLEMS[5]}
            </div>
          </div>
        </div>

        {/* Bottom row outcome cards */}
        <div className="relative z-10 grid grid-cols-5 gap-2.5 xl:gap-3.5 mt-14 xl:mt-16 pb-2">
          {OUTCOMES.slice(0, 5).map((item, idx) => (
            <div
              key={item.title}
              ref={(el) => {
                outcomeRefs.current[idx] = el
              }}
              className="macos-node min-w-0 px-3 xl:px-3.5 py-3 text-left break-words"
            >
              <div className="text-[12px] xl:text-[13px] font-semibold text-foreground leading-snug">
                {item.title}
              </div>
              <div className="mt-1 text-[11px] xl:text-[11.5px] text-muted-foreground leading-snug">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tablet & Mobile: calm vertical flow with zero overflow */}
      <div className="lg:hidden space-y-4 sm:space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
          {PROBLEMS.map((problem) => (
            <div
              key={problem}
              className="macos-node min-w-0 px-2.5 sm:px-3 py-2.5 text-center text-[11.5px] min-[380px]:text-xs leading-snug text-foreground break-words"
            >
              {problem}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background shadow-md">
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={24}
              height={24}
              className="h-6 w-6 object-contain invert dark:invert-0"
            />
          </div>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OUTCOMES.map((item) => (
            <div key={item.title} className="macos-node px-3.5 py-3">
              <div className="text-[13px] font-semibold text-foreground">
                {item.title}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
