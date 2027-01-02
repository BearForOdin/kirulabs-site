'use client'

import React, { useEffect, useRef } from 'react'
import './liquid-kasa.css'

/**
 * Kasa's liquid-metal swarm for the Next.js pages. This is a port of the home page's Blood swarm
 * (blood/kiru/home/swarm.blood) with the same physics, sizes and `#kasa-metal` filter, so the
 * drop looks and moves the same on every page.
 *
 * Droplets of chrome swirl in the bottom-right corner and stay there (they do not follow the
 * pointer). Clicking the drop opens the Kasa chat. The animation writes transforms straight to the
 * DOM in a requestAnimationFrame loop, so React never re-renders per frame.
 */

const BOTS = 18
const DOCK = 52
const REACH = 74

type State = {
  cx: number
  cy: number
  vx: number
  vy: number
  bx: Float32Array
  by: Float32Array
  bvx: Float32Array
  bvy: Float32Array
  spread: number
  t: number
  acc: number
  vw: number
  vh: number
  placed: boolean
}

function makeState(): State {
  return {
    cx: 0, cy: 0, vx: 0, vy: 0,
    bx: new Float32Array(BOTS), by: new Float32Array(BOTS),
    bvx: new Float32Array(BOTS), bvy: new Float32Array(BOTS),
    spread: 1, t: 0, acc: 0, vw: 0, vh: 0, placed: false,
  }
}

const dockX = (s: State) => s.vw - DOCK - 12
const dockY = (s: State) => s.vh - DOCK - 12

const SVG_FILTER = (
  <svg className="lk-fx" width="0" height="0" aria-hidden="true" focusable="false">
    <filter id="kasa-metal" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
      <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
      <feGaussianBlur in="goo" stdDeviation="2.5" result="soft" />
      <feSpecularLighting in="soft" surfaceScale="6" specularConstant="1.2" specularExponent="28" lightingColor="#ffffff" result="spec">
        <feDistantLight azimuth="225" elevation="45" />
      </feSpecularLighting>
      <feComposite in="spec" in2="goo" operator="in" result="shine" />
      <feSpecularLighting in="soft" surfaceScale="5" specularConstant="0.8" specularExponent="12" lightingColor="#ff8a3d" result="rim">
        <feDistantLight azimuth="45" elevation="20" />
      </feSpecularLighting>
      <feComposite in="rim" in2="goo" operator="in" result="warm" />
      <feComposite in="goo" in2="shine" operator="arithmetic" k2="1" k3="1" result="lit" />
      <feComposite in="lit" in2="warm" operator="arithmetic" k2="1" k3="0.6" />
    </filter>
  </svg>
)

export function LiquidKasa({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const swarmRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLButtonElement>(null)
  const blobRef = useRef<HTMLSpanElement>(null)
  const botRefs = useRef<(HTMLSpanElement | null)[]>([])
  const openRef = useRef(open)
  openRef.current = open

  useEffect(() => {
    const s = makeState()
    const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const resize = () => {
      // clientWidth leaves out a desktop scrollbar, so the drop never hides under it.
      s.vw = document.documentElement.clientWidth || window.innerWidth
      s.vh = window.innerHeight
      if (!s.placed) {
        s.placed = true
        s.cx = dockX(s)
        s.cy = dockY(s)
        s.bx.fill(s.cx)
        s.by.fill(s.cy)
        swarmRef.current?.classList.add('is-live')
        coreRef.current?.classList.add('is-live')
      }
    }

    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const calm = calmQuery.matches
      s.acc += Math.min((now - last) / 1000, 0.05)
      last = now
      if (!s.placed) return
      // Phones move the liquid every other frame, so the metal filter repaints half as often.
      if (s.vw < 700 && s.acc < 0.03 && !calm) return
      const dt = Math.min(s.acc, 0.05)
      s.acc = 0
      const isOpen = openRef.current
      s.t += dt

      const tx = dockX(s)
      const ty = dockY(s)
      const bob = calm ? 0 : Math.sin(s.t * 1.7) * 4

      if (calm) {
        s.cx = tx
        s.cy = ty
        s.vx = 0
        s.vy = 0
      } else {
        s.vx += ((tx - s.cx) * 38 - s.vx * 10.5) * dt
        s.vy += ((ty + bob - s.cy) * 38 - s.vy * 10.5) * dt
        s.cx += s.vx * dt
        s.cy += s.vy * dt
      }

      const speed = Math.hypot(s.vx, s.vy)
      const want = isOpen ? 0.75 : 1
      s.spread += (want - s.spread) * Math.min(dt * 6, 1)

      for (let i = 0; i < BOTS; i++) {
        const phase = i * 2.399
        const spin = i % 2 === 0 ? 0.7 : -0.55
        const angle = calm ? phase : phase + s.t * spin
        const breathe = calm ? 1 : 1 + 0.18 * Math.sin(s.t * 2.1 + i * 1.3)
        const r = (12 + (i % 6) * 4.2) * breathe * s.spread
        const ox = Math.cos(angle) * r
        const oy = Math.sin(angle) * r * 0.82

        if (calm) {
          s.bx[i] = s.cx + ox
          s.by[i] = s.cy + oy
        } else {
          const k = 16 + i * 2.6
          const d = 2 * Math.sqrt(k) * 0.62
          s.bvx[i] += ((s.cx + ox - s.bx[i]) * k - s.bvx[i] * d) * dt
          s.bvy[i] += ((s.cy + oy - s.by[i]) * k - s.bvy[i] * d) * dt
          s.bx[i] += s.bvx[i] * dt
          s.by[i] += s.bvy[i] * dt
        }
        let fx = s.bx[i] - s.cx
        let fy = s.by[i] - s.cy
        const rd = Math.hypot(fx, fy)
        if (rd > REACH) {
          fx = (fx / rd) * REACH
          fy = (fy / rd) * REACH
        }
        s.bx[i] = s.cx + fx
        s.by[i] = s.cy + fy
        const size = Math.min(Math.max(1.15 - Math.hypot(fx, fy) / 210, 0.62), 1.15)
        const el = botRefs.current[i]
        if (el) el.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) scale(${size.toFixed(3)})`
      }
      const wobble = calm ? 1 : 1 + 0.05 * Math.sin(s.t * 2.6) + Math.min(speed / 3000, 0.14)
      if (blobRef.current) blobRef.current.style.transform = `scale(${wobble.toFixed(3)})`
      const pos = `translate(${s.cx.toFixed(1)}px, ${s.cy.toFixed(1)}px)`
      if (swarmRef.current) swarmRef.current.style.transform = pos
      if (coreRef.current) coreRef.current.style.transform = pos
    }

    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <>
      {SVG_FILTER}
      <div ref={swarmRef} className="lk-swarm" aria-hidden="true">
        <span ref={blobRef} className="lk-blob" />
        {Array.from({ length: BOTS }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              botRefs.current[i] = el
            }}
            className={i % 4 === 0 ? 'lk-bot lk-bot--l' : i % 3 === 0 ? 'lk-bot lk-bot--s' : 'lk-bot'}
          />
        ))}
      </div>
      <button
        ref={coreRef}
        type="button"
        className="lk-core"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="kasa-panel"
        aria-label={open ? 'Close Kasa chat' : 'Talk to Kasa'}
      >
        <span className="lk-core__tag">{open ? 'close' : 'ask Kasa'}</span>
      </button>
    </>
  )
}
