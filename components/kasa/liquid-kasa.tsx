'use client'

import React, { useEffect, useRef } from 'react'
import './liquid-kasa.css'

/**
 * Kasa's liquid-metal swarm for the Next.js pages. This is a port of the home page's Blood swarm
 * (blood/kiru/home/swarm.blood) with the same physics, sizes and `#kasa-metal` filter, so the
 * drop looks and moves the same on every page.
 *
 * Droplets of chrome float in the bottom-right corner, trail the mouse, reach toward it, splash on
 * click, and step aside from links and buttons so they never cover something you want to click.
 * Clicking the drop opens the Kasa chat. The animation writes transforms straight to the DOM in a
 * requestAnimationFrame loop, so React never re-renders per frame.
 */

const BOTS = 18
const CORE = 56
const DOCK = 52
const HOLD = 64
const REACH = 172
const CLEAR = 46
const CLICKABLE = 'a, button:not(.lk-core), input, textarea, select, summary, [role="button"]'

type Zone = { left: number; top: number; width: number; height: number }

type State = {
  aimX: number
  aimY: number
  chase: boolean
  idle: number
  touch: boolean
  px: number
  py: number
  hover: boolean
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
  vw: number
  vh: number
  placed: boolean
  zones: Zone[]
  zonedAt: number
  shy: boolean
}

function makeState(): State {
  return {
    aimX: 0, aimY: 0, chase: false, idle: 0, touch: false,
    px: 0, py: 0, hover: false,
    cx: 0, cy: 0, vx: 0, vy: 0,
    bx: new Float32Array(BOTS), by: new Float32Array(BOTS),
    bvx: new Float32Array(BOTS), bvy: new Float32Array(BOTS),
    spread: 1, t: 0, vw: 0, vh: 0, placed: false,
    zones: [], zonedAt: -10, shy: false,
  }
}

const dockX = (s: State) => s.vw - DOCK - 12
const dockY = (s: State) => s.vh - DOCK - 12
const near = (s: State, x: number, y: number) => Math.hypot(x - s.cx, y - s.cy) < HOLD

/** True when the viewport point (x, y) is within `pad` px of a link, button or field. */
function blocked(s: State, x: number, y: number, pad: number) {
  const py = y + window.scrollY
  for (const z of s.zones) {
    if (x > z.left - pad && x < z.left + z.width + pad && py > z.top - pad && py < z.top + z.height + pad) {
      return true
    }
  }
  return false
}

const OX = [1, 0, 1, -1, -1, 0, 0.7, -0.7]
const OY = [0, 1, 1, 0, 1, -1, -0.7, -0.7]

/**
 * A spot near (x, y) that covers nothing clickable; the preferred offset first, then a ring.
 * The third value is false when there is no such spot (a form whose fields fill the screen).
 */
function clearSpot(s: State, x: number, y: number, dx: number, dy: number): [number, number, boolean] {
  const pad = CORE * 0.5 + 6
  if (!blocked(s, x + dx, y + dy, CLEAR)) return [x + dx, y + dy, true]
  for (let step = 1; step < 5; step++) {
    const r = 60 + step * 40
    for (let k = 0; k < 8; k++) {
      const tx = x + OX[k] * r
      const ty = y + OY[k] * r
      const inside = tx > pad && tx < s.vw - pad && ty > pad && ty < s.vh - pad
      if (inside && !blocked(s, tx, ty, CLEAR)) return [tx, ty, true]
    }
  }
  return [x + dx, y + dy, false]
}

function splash(s: State, power: number) {
  for (let i = 0; i < BOTS; i++) {
    const a = i * 2.399 + s.t * 3
    const kick = (950 + (i % 5) * 180) * power
    s.bvx[i] += Math.cos(a) * kick
    s.bvy[i] += Math.sin(a) * kick
  }
}

function measure(s: State) {
  const zones: Zone[] = []
  const sy = window.scrollY
  document.querySelectorAll<HTMLElement>(CLICKABLE).forEach((el) => {
    if (el.closest('[data-lk-ignore]')) return
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return
    zones.push({ left: r.left, top: r.top + sy, width: r.width, height: r.height })
  })
  s.zones = zones
}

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
      measure(s)
      s.zonedAt = s.t
    }

    const onMove = (e: PointerEvent) => {
      if (s.t - s.zonedAt > 2.5) {
        s.zonedAt = s.t
        measure(s)
      }
      if (e.pointerType !== 'mouse') return
      s.idle = 0
      s.touch = false
      s.px = e.clientX
      s.py = e.clientY
      s.hover = true
      s.shy = blocked(s, e.clientX, e.clientY, 14)
      if (near(s, e.clientX, e.clientY) && !s.shy) {
        s.aimX = s.cx
        s.aimY = s.cy
        s.chase = true
        return
      }
      const [ax, ay, ok] = clearSpot(s, e.clientX, e.clientY, 34, 30)
      s.aimX = ax
      s.aimY = ay
      // Nowhere clear near the pointer: go home (which tucks to the edge if needed).
      s.chase = ok
    }

    const onDown = (e: PointerEvent) => {
      const x = e.clientX
      const y = e.clientY
      if (e.pointerType === 'mouse') {
        if (!near(s, x, y)) splash(s, 1)
        return
      }
      s.idle = 0
      s.touch = true
      s.hover = false
      if (near(s, x, y)) return
      if (blocked(s, x, y, 14)) {
        if (blocked(s, s.cx, s.cy, CLEAR)) {
          const [ax, ay, ok] = clearSpot(s, s.cx, s.cy, 0, 0)
          s.aimX = ax
          s.aimY = ay
          s.chase = ok
        }
        return
      }
      const [ax, ay, ok] = clearSpot(s, x, y, 0, -48)
      s.aimX = ax
      s.aimY = ay
      s.chase = ok
      if (ok) splash(s, 0.6)
    }

    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        s.chase = false
        s.hover = false
      }
    }

    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!s.placed) return
      const isOpen = openRef.current
      const calm = calmQuery.matches
      s.t += dt
      s.idle += dt
      if (s.idle > (s.touch ? 2.4 : 7)) s.chase = false

      const home = isOpen || !s.chase
      const pad = CORE * 0.5 + 6
      // The corner, unless a link or field sits there right now: then a clear spot nearby, or,
      // when the page has none (a full-width form), tuck half off the right edge so the field
      // under it stays tappable.
      let hx = dockX(s)
      let hy = dockY(s)
      let tucked = false
      if (!isOpen && blocked(s, hx, hy, CLEAR)) {
        const [x, y, ok] = clearSpot(s, hx, hy, 0, 0)
        if (ok) {
          hx = x
          hy = y
        } else {
          tucked = true
        }
      }
      const tx =
        home && tucked
          ? s.vw - 8
          : Math.min(Math.max(home ? hx : s.aimX, pad), Math.max(pad, s.vw - pad))
      const ty = Math.min(Math.max(home ? hy : s.aimY, pad), Math.max(pad, s.vh - pad))
      const bob = calm ? 0 : Math.sin(s.t * 1.7) * 5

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
      const pdx = s.px - s.cx
      const pdy = s.py - s.cy
      const pdist = Math.hypot(pdx, pdy)
      const grabbed = s.hover && !isOpen && pdist < HOLD
      const reaching = s.hover && !s.shy && !isOpen && !calm && pdist >= HOLD * 0.5 && pdist < REACH * 1.6
      const want = isOpen || (home && tucked) ? 0.75 : grabbed ? 1.4 : 1
      coreRef.current?.classList.toggle('is-tucked', home && tucked)
      s.spread += (want - s.spread) * Math.min(dt * 6, 1)

      for (let i = 0; i < BOTS; i++) {
        const phase = i * 2.399
        const spin = i % 2 === 0 ? 0.7 : -0.55
        const angle = calm ? phase : phase + s.t * spin
        const breathe = calm ? 1 : 1 + 0.18 * Math.sin(s.t * 2.1 + i * 1.3)
        const r = (12 + (i % 6) * 4.2) * breathe * s.spread
        const ox0 = Math.cos(angle) * r
        const oy0 = Math.sin(angle) * r * 0.82
        const pull = reaching && i % 3 === 0 ? Math.min(0.3 + (i / 18) * 0.75, REACH / Math.max(pdist, 1)) : 0
        const ox = ox0 + (pdx - ox0) * pull
        const oy = oy0 + (pdy - oy0) * pull

        if (calm) {
          s.bx[i] = s.cx + ox0
          s.by[i] = s.cy + oy0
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

    const onScroll = () => measure(s)
    resize()
    // Fonts and images can move links after load; measure again once things settle.
    const settle = window.setTimeout(() => measure(s), 1200)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('mouseout', onLeave)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(settle)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('mouseout', onLeave)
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
