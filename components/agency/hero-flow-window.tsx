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

interface NodeDot {
  x: number
  y: number
}

interface DesktopPaths {
  width: number
  height: number
  topPaths: string[]
  busStem: string
  busRail: string
  dropPaths: string[]
  pulseOutPaths: string[]
  dots: NodeDot[]
}

interface VerticalPaths {
  width: number
  height: number
  inPaths: string[]
  outPaths: string[]
  trunkTop: string
  trunkBottom: string
  dots: NodeDot[]
}

interface TabletPaths {
  width: number
  height: number
  inPaths: string[]
  busStem: string
  busRail: string
  dropPaths: string[]
  pulseOutPaths: string[]
  dots: NodeDot[]
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function pulseClass(idx: number) {
  if (idx % 3 === 1) return 'flow-pulse-norm-delay'
  if (idx % 3 === 2) return 'flow-pulse-norm-late'
  return 'flow-pulse-norm'
}

export function HeroFlowWindow() {
  // Desktop (lg+) refs
  const deskStageRef = useRef<HTMLDivElement>(null)
  const deskHubRef = useRef<HTMLDivElement>(null)
  const deskProblemRefs = useRef<(HTMLDivElement | null)[]>([])
  const deskOutcomeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [deskPaths, setDeskPaths] = useState<DesktopPaths | null>(null)

  // Tablet (sm..lg) refs
  const tabStageRef = useRef<HTMLDivElement>(null)
  const tabHubRef = useRef<HTMLDivElement>(null)
  const tabProblemRefs = useRef<(HTMLDivElement | null)[]>([])
  const tabOutcomeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [tabPaths, setTabPaths] = useState<TabletPaths | null>(null)

  // Mobile (<sm) refs
  const mobStageRef = useRef<HTMLDivElement>(null)
  const mobHubRef = useRef<HTMLDivElement>(null)
  const mobProblemRefs = useRef<(HTMLDivElement | null)[]>([])
  const mobOutcomeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [mobPaths, setMobPaths] = useState<VerticalPaths | null>(null)

  const measureDesktop = useCallback(() => {
    const stage = deskStageRef.current
    const hub = deskHubRef.current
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
    const dots: NodeDot[] = []

    deskProblemRefs.current.forEach((el, idx) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const bottom = r.bottom - sRect.top
      const right = r.right - sRect.left
      const left = r.left - sRect.left
      const cy = r.top - sRect.top + r.height / 2

      if (idx === 3) {
        const midX = (right + hubLeft) / 2
        topPaths.push(`M ${right} ${cy} C ${midX} ${cy}, ${midX} ${hubCy}, ${hubLeft} ${hubCy}`)
        dots.push({ x: right, y: cy })
        return
      }
      if (idx === 5) {
        const midX = (left + hubRight) / 2
        topPaths.push(`M ${left} ${cy} C ${midX} ${cy}, ${midX} ${hubCy}, ${hubRight} ${hubCy}`)
        dots.push({ x: left, y: cy })
        return
      }

      const spreadOffset = idx === 0 ? -18 : idx === 1 ? -6 : idx === 2 ? 6 : 18
      const targetX = hubCx + spreadOffset
      const ctrlY1 = bottom + (hubTop - bottom) * 0.55
      const ctrlY2 = hubTop - (hubTop - bottom) * 0.45
      topPaths.push(`M ${cx} ${bottom} C ${cx} ${ctrlY1}, ${targetX} ${ctrlY2}, ${targetX} ${hubTop}`)
      dots.push({ x: cx, y: bottom })
    })

    const outcomeAnchors = deskOutcomeRefs.current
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

    outcomeAnchors.forEach((a) => dots.push({ x: a.x, y: a.top }))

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

    setDeskPaths({
      width: sRect.width,
      height: sRect.height,
      topPaths,
      busStem,
      busRail,
      dropPaths,
      pulseOutPaths,
      dots,
    })
  }, [])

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
    const dots: NodeDot[] = []

    // Bottom row of the 3x2 problem grid curves directly into hub top; top row routes cleanly down outer gaps
    const row2Nodes = tabProblemRefs.current.slice(3, 6)
    const row1Nodes = tabProblemRefs.current.slice(0, 3)

    row1Nodes.forEach((el, i) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const bottom = r.bottom - sRect.top
      const below = row2Nodes[i]?.getBoundingClientRect()
      if (below) {
        const belowTop = below.top - sRect.top
        inPaths.push(`M ${cx} ${bottom} L ${cx} ${belowTop}`)
        dots.push({ x: cx, y: bottom })
      }
    })

    row2Nodes.forEach((el, i) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left - sRect.left + r.width / 2
      const bottom = r.bottom - sRect.top
      const targetX = hubCx + (i === 0 ? -12 : i === 2 ? 12 : 0)
      const c1y = bottom + (hubTop - bottom) * 0.55
      const c2y = hubTop - (hubTop - bottom) * 0.45
      inPaths.push(`M ${cx} ${bottom} C ${cx} ${c1y}, ${targetX} ${c2y}, ${targetX} ${hubTop}`)
      dots.push({ x: cx, y: bottom })
    })

    // 2-column outcome grid with a crisp center trunk down between columns
    const outAnchors = tabOutcomeRefs.current
      .map((el, idx) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return {
          idx,
          left: r.left - sRect.left,
          right: r.right - sRect.left,
          cy: r.top - sRect.top + r.height / 2,
          top: r.top - sRect.top,
        }
      })
      .filter((a): a is NonNullable<typeof a> => a !== null)

    if (outAnchors.length === 0) return

    const maxCy = Math.max(...outAnchors.map((a) => a.cy))
    const busStem = `M ${hubCx} ${hubBottom} L ${hubCx} ${maxCy}`
    const dropPaths: string[] = []
    const pulseOutPaths: string[] = []

    outAnchors.forEach((a, i) => {
      const isLeft = i % 2 === 0
      const targetX = isLeft ? a.right : a.left
      const bendY = Math.max(hubBottom + 12, a.cy - 18)
      const elbow = `M ${hubCx} ${bendY} Q ${hubCx} ${a.cy}, ${hubCx + (isLeft ? -10 : 10)} ${a.cy} L ${targetX} ${a.cy}`
      dropPaths.push(elbow)
      pulseOutPaths.push(`M ${hubCx} ${hubBottom} L ${hubCx} ${bendY} Q ${hubCx} ${a.cy}, ${hubCx + (isLeft ? -10 : 10)} ${a.cy} L ${targetX} ${a.cy}`)
      dots.push({ x: targetX, y: a.cy })
    })

    setTabPaths({
      width: sRect.width,
      height: sRect.height,
      inPaths,
      busStem,
      busRail: '',
      dropPaths,
      pulseOutPaths,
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

    let minProbCy = hubTop
    mobProblemRefs.current.forEach((el) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      const left = r.left - sRect.left
      const cy = r.top - sRect.top + r.height / 2
      if (cy < minProbCy) minProbCy = cy
      const cornerY = Math.min(hubTop, cy + 16)
      inPaths.push(`M ${left} ${cy} L ${trunkX + 10} ${cy} Q ${trunkX} ${cy}, ${trunkX} ${cornerY} L ${trunkX} ${hubTop}`)
      dots.push({ x: left, y: cy })
    })

    let maxOutCy = hubBottom
    mobOutcomeRefs.current.forEach((el) => {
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
      trunkTop: `M ${trunkX} ${minProbCy} L ${trunkX} ${hubTop}`,
      trunkBottom: `M ${trunkX} ${hubBottom} L ${trunkX} ${maxOutCy}`,
      dots,
    })
  }, [])

  const measureAll = useCallback(() => {
    measureDesktop()
    measureTablet()
    measureMobile()
  }, [measureDesktop, measureTablet, measureMobile])

  useIsoLayoutEffect(() => {
    measureAll()
    const stages = [deskStageRef.current, tabStageRef.current, mobStageRef.current].filter(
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
      title="kirulabs — system-architecture"
      matSrc="/frames/mat-hero.jpg"
      matGradient="linear-gradient(135deg, #6b5ca5 0%, #9ea5ba 48%, #c9c3e2 100%)"
      contentClassName="p-4 sm:p-6 lg:p-8 xl:p-10"
    >
      {/* DESKTOP (1024px+): exact DOM-measured hub-and-spoke mind map */}
      <div ref={deskStageRef} className="hidden lg:block relative">
        {deskPaths && (
          <svg
            aria-hidden="true"
            width={deskPaths.width}
            height={deskPaths.height}
            viewBox={`0 0 ${deskPaths.width} ${deskPaths.height}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            {deskPaths.topPaths.map((d, idx) => (
              <React.Fragment key={`d-top-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                {(idx === 0 || idx === 2 || idx === 3 || idx === 4) && (
                  <path
                    d={d}
                    pathLength={100}
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    className={pulseClass(idx)}
                  />
                )}
              </React.Fragment>
            ))}

            <path d={deskPaths.busStem} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            <path d={deskPaths.busRail} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
            {deskPaths.dropPaths.map((d, idx) => (
              <path key={`d-drop-${idx}`} d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            ))}
            {deskPaths.pulseOutPaths.map((d, idx) => (
              <path
                key={`d-out-${idx}`}
                d={d}
                pathLength={100}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={pulseClass(idx)}
              />
            ))}
            {deskPaths.dots.map((dot, idx) => (
              <circle
                key={`d-dot-${idx}`}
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

        <div className="relative z-10 grid grid-cols-4 gap-3.5 xl:gap-6 pt-1">
          {[0, 1, 2, 4].map((pIdx) => (
            <div
              key={PROBLEMS[pIdx]}
              ref={(el) => {
                deskProblemRefs.current[pIdx] = el
              }}
              className="macos-node min-w-0 px-2.5 xl:px-3.5 py-2.5 text-center text-[12px] xl:text-[13px] leading-snug text-foreground break-words"
            >
              {PROBLEMS[pIdx]}
            </div>
          ))}
        </div>

        <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4 xl:gap-6 mt-12 xl:mt-14">
          <div className="flex justify-center">
            <div
              ref={(el) => {
                deskProblemRefs.current[3] = el
              }}
              className="macos-node px-3 xl:px-4 py-2.5 text-[12px] xl:text-[13px] text-center text-foreground"
            >
              {PROBLEMS[3]}
            </div>
          </div>

          <div
            ref={deskHubRef}
            className="relative flex h-14 w-14 xl:h-16 xl:w-16 items-center justify-center rounded-2xl bg-foreground text-background shadow-lg ring-8 ring-[var(--surface-window)]"
          >
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={32}
              height={32}
              className="h-7 w-7 xl:h-8 xl:w-8 object-contain invert"
            />
          </div>

          <div className="flex justify-center">
            <div
              ref={(el) => {
                deskProblemRefs.current[5] = el
              }}
              className="macos-node px-3 xl:px-4 py-2.5 text-[12px] xl:text-[13px] text-center text-foreground"
            >
              {PROBLEMS[5]}
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-5 gap-2.5 xl:gap-3.5 mt-14 xl:mt-16 pb-2">
          {OUTCOMES.slice(0, 5).map((item, idx) => (
            <div
              key={item.title}
              ref={(el) => {
                deskOutcomeRefs.current[idx] = el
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

      {/* TABLET (640px–1023px): live animated vertical mind map with central trunk */}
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
              <React.Fragment key={`t-in-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                {idx >= 3 && (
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

            <path d={tabPaths.busStem} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />

            {tabPaths.dropPaths.map((d, idx) => (
              <path key={`t-drop-${idx}`} d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
            ))}
            {tabPaths.pulseOutPaths.map((d, idx) => (
              <path
                key={`t-out-${idx}`}
                d={d}
                pathLength={100}
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="1.55"
                strokeLinecap="round"
                className={pulseClass(idx)}
              />
            ))}
            {tabPaths.dots.map((dot, idx) => (
              <circle
                key={`t-dot-${idx}`}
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

        <div className="relative z-10 grid grid-cols-3 gap-x-4 gap-y-4">
          {PROBLEMS.map((problem, idx) => (
            <div
              key={problem}
              ref={(el) => {
                tabProblemRefs.current[idx] = el
              }}
              className="macos-node min-w-0 px-3 py-2.5 text-center text-xs leading-snug text-foreground break-words"
            >
              {problem}
            </div>
          ))}
        </div>

        <div className="relative z-10 flex justify-center my-9">
          <div
            ref={tabHubRef}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background shadow-lg ring-8 ring-[var(--surface-window)]"
          >
            <img
              src="/kiru-logo.png"
              alt="KiruLabs"
              width={28}
              height={28}
              className="h-7 w-7 object-contain invert"
            />
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-x-12 gap-y-3">
          {OUTCOMES.map((item, idx) => (
            <div
              key={item.title}
              ref={(el) => {
                tabOutcomeRefs.current[idx] = el
              }}
              className="macos-node px-3.5 py-3 text-left"
            >
              <div className="text-[13px] font-semibold text-foreground leading-snug">
                {item.title}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground leading-snug">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE (<640px): clean left-spine animated mind-map tree (full readable card width) */}
      <div ref={mobStageRef} className="sm:hidden relative py-1">
        {mobPaths && (
          <svg
            aria-hidden="true"
            width={mobPaths.width}
            height={mobPaths.height}
            viewBox={`0 0 ${mobPaths.width} ${mobPaths.height}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            <path d={mobPaths.trunkTop} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            <path d={mobPaths.trunkBottom} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />
            {mobPaths.inPaths.map((d, idx) => (
              <React.Fragment key={`m-in-${idx}`}>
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
              <React.Fragment key={`m-out-${idx}`}>
                <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" strokeLinecap="round" />
                {idx % 2 === 0 && (
                  <path
                    d={d}
                    pathLength={100}
                    fill="none"
                    stroke="var(--brand-accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className={pulseClass(idx + 1)}
                  />
                )}
              </React.Fragment>
            ))}
            {mobPaths.dots.map((dot, idx) => (
              <circle
                key={`m-dot-${idx}`}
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
            Where teams get stuck
          </p>
          {PROBLEMS.map((problem, idx) => (
            <div
              key={problem}
              ref={(el) => {
                mobProblemRefs.current[idx] = el
              }}
              className="macos-node px-3 py-2 text-[12px] leading-snug text-foreground"
            >
              {problem}
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center gap-3 my-4">
          <div
            ref={mobHubRef}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-md ring-4 ring-[var(--surface-window)]"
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
            Connected through KiruLabs
          </div>
        </div>

        <div className="relative z-10 space-y-2 pl-[56px]">
          <p className="text-[11px] font-mono text-muted-foreground pb-0.5">
            What runs for you
          </p>
          {OUTCOMES.map((item, idx) => (
            <div
              key={item.title}
              ref={(el) => {
                mobOutcomeRefs.current[idx] = el
              }}
              className="macos-node px-3 py-2.5"
            >
              <div className="text-[12.5px] font-semibold text-foreground leading-snug">
                {item.title}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </MacWindow>
  )
}
