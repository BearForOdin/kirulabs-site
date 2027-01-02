'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle2, Loader2, Radar } from 'lucide-react'

interface SecurityCheckItem {
  id: string
  label: string
  passed: boolean
  detail: string
}

interface SecurityCheckResult {
  target: string
  latencyMs: number
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  summary: string
  checks: SecurityCheckItem[]
}

const AMBIENT_SCENES = [
  {
    target: 'app.yourbusiness.com',
    stage: 'TLS and headers',
    status: 'CHECKING',
    findings: [
      { key: 'TLS 1.3', val: 'Verified', ok: true },
      { key: 'CSP policy', val: 'Missing', ok: false },
      { key: 'Clickjacking', val: 'Protected', ok: true },
    ],
  },
  {
    target: 'api.yourbusiness.com',
    stage: 'API and auth guard',
    status: 'ANALYZING',
    findings: [
      { key: 'Rate limit', val: 'Active', ok: true },
      { key: 'CORS scope', val: 'Too broad', ok: false },
      { key: 'Token expiry', val: 'Enforced', ok: true },
    ],
  },
  {
    target: 'portal.yourbusiness.com',
    stage: 'Cloud exposure',
    status: 'HARDENED',
    findings: [
      { key: 'Public ports', val: '443 only', ok: true },
      { key: 'HSTS strict', val: 'Enabled', ok: true },
      { key: 'MIME guard', val: 'nosniff', ok: true },
    ],
  },
]

const SERVICES = [
  'Penetration testing',
  'Cloud and API hardening',
  '24/7 threat monitoring',
]

/**
 * Undulating 3D wireframe mesh canvas inspired by CY·FOCUS,
 * in the KiruLabs night palette with a cyan scan band.
 */
function WireframeMeshCanvas({ scanning }: { scanning: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scanningRef = useRef(scanning)

  useEffect(() => {
    scanningRef.current = scanning
  }, [scanning])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let running = !reduceMotion
    let phase = 0

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = parent.clientWidth
      const h = parent.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Animate only while the tab is open and the mesh is on screen.
    let onScreen = true
    const sync = () => {
      const want = !reduceMotion && !document.hidden && onScreen
      if (!want && running) {
        running = false
        cancelAnimationFrame(rafId)
      } else if (want && !running) {
        running = true
        rafId = requestAnimationFrame(draw)
      }
    }
    const onVisibility = () => sync()
    document.addEventListener('visibilitychange', onVisibility)
    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver((es) => {
            onScreen = es.some((e) => e.isIntersecting)
            sync()
          })
        : null
    io?.observe(canvas)

    const cols = 16
    const rows = 11

    const draw = () => {
      if (!running) return
      const parent = canvas.parentElement
      if (!parent) return
      const w = parent.clientWidth
      const h = parent.clientHeight

      ctx.clearRect(0, 0, w, h)

      const speed = scanningRef.current ? 0.055 : 0.018
      phase += speed

      const gridColor = 'rgba(163, 170, 219, 0.14)'
      const waveAccent = 'rgba(91, 231, 212, 0.34)'

      const padX = w * 0.08
      const padY = h * 0.12
      const spanW = w - padX * 2
      const spanH = h - padY * 2

      const pts: { x: number; y: number; lift: number }[][] = []

      for (let r = 0; r <= rows; r++) {
        const rowPts: { x: number; y: number; lift: number }[] = []
        const v = r / rows
        for (let c = 0; c <= cols; c++) {
          const u = c / cols
          const dx = u - 0.5
          const dy = v - 0.5
          const dist = Math.sqrt(dx * dx + dy * dy)

          // Smooth warped topographic wave + radial radar ripple
          const ripple = Math.sin(dist * 9.5 - phase * 2.2) * Math.exp(-dist * 1.4)
          const undulate =
            Math.sin(u * 4.2 + phase) * Math.cos(v * 3.6 - phase * 0.7) * 0.55
          const lift = (ripple * 0.85 + undulate) * (scanningRef.current ? 1.4 : 1)

          const perspectiveScale = 0.86 + v * 0.28
          const x =
            w * 0.5 + (u - 0.5) * spanW * perspectiveScale + lift * 6
          const y = padY + v * spanH - lift * 16

          rowPts.push({ x, y, lift })
        }
        pts.push(rowPts)
      }

      // Draw horizontal wireframe lines
      ctx.lineWidth = 1
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath()
        for (let c = 0; c <= cols; c++) {
          const p = pts[r][c]
          if (c === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        const isCenterBand = Math.abs(r - rows / 2) <= 1.5
        ctx.strokeStyle = isCenterBand ? waveAccent : gridColor
        ctx.stroke()
      }

      // Draw vertical wireframe lines
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath()
        for (let r = 0; r <= rows; r++) {
          const p = pts[r][c]
          if (r === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        const isCenterBand = Math.abs(c - cols / 2) <= 1.5
        ctx.strokeStyle = isCenterBand ? waveAccent : gridColor
        ctx.stroke()
      }

      // Highlight focal pulsing reticle node near center
      const focusPt = pts[Math.floor(rows * 0.48)][Math.floor(cols * 0.5)]
      if (focusPt) {
        const pulse = 1 + Math.sin(phase * 3) * 0.25

        ctx.beginPath()
        ctx.arc(focusPt.x, focusPt.y, 16 * pulse, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(91, 231, 212, 0.32)'
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(focusPt.x, focusPt.y, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#5be7d4'
        ctx.fill()
      }

      if (!reduceMotion && running) {
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      running = false
      cancelAnimationFrame(rafId)
      io?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full pointer-events-none"
    />
  )
}

export function CybersecuritySection() {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [domainInput, setDomainInput] = useState('')
  const [scanning, setScanning] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [result, setResult] = useState<SecurityCheckResult | null>(null)

  useEffect(() => {
    if (result || scanning) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % AMBIENT_SCENES.length)
    }, 3400)
    return () => clearInterval(timer)
  }, [result, scanning])

  const handleRunCheck = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const target = domainInput.trim()
    if (!target) {
      setScanError('Enter a domain to check (e.g. kirulabs.com)')
      return
    }

    setScanError(null)
    setScanning(true)
    setResult(null)

    try {
      const [res] = await Promise.all([
        fetch('/api/security-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target }),
        }),
        new Promise((r) => setTimeout(r, 900)), // let the wireframe scan wave animate cleanly
      ])

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setScanError(data.error || 'Could not scan that domain.')
        return
      }

      setResult(data as SecurityCheckResult)
    } catch {
      setScanError('Network error while checking domain.')
    } finally {
      setScanning(false)
    }
  }

  const ambient = AMBIENT_SCENES[sceneIdx]
  const rows = result
    ? result.checks.map((c) => ({ key: c.label, val: c.passed ? 'Pass' : 'Gap', ok: c.passed, icon: true }))
    : ambient.findings.map((f) => ({ ...f, icon: false }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* Left: the wireframe scan with a small readout */}
      <div className="lg:col-span-6 order-2 lg:order-1">
        <div className="kl-frame h-64 sm:h-72 flex items-center justify-center p-4" style={{ background: 'rgba(14, 18, 56, 0.7)' }}>
          <WireframeMeshCanvas scanning={scanning} />

          <div className="kl-card__top pointer-events-none absolute top-3 left-3.5 right-3.5">
            <span className="inline-flex items-center gap-1.5">
              <Radar size={12} aria-hidden="true" className={scanning ? 'text-[var(--bot)] animate-spin' : 'text-[var(--bot)]'} />
              {scanning ? 'Active scan' : result ? 'Check complete' : ambient.stage}
            </span>
            <span>{scanning ? 'Probing…' : result ? `${result.latencyMs}ms` : ambient.status.toLowerCase()}</span>
          </div>

          <div
            className="relative z-10 w-full max-w-xs p-4 space-y-2.5"
            style={{ background: 'rgba(14, 18, 56, 0.9)', border: '1px solid var(--line)', borderRadius: 6 }}
          >
            <div className="kl-card__top pb-2" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="text-foreground truncate">
                {scanning ? domainInput.trim() : result ? result.target : ambient.target}
              </span>
              <span className={result ? 'kl-card__num' : 'kl-card__status'}>
                {result ? `Grade ${result.grade}` : scanning ? 'scan' : 'live'}
              </span>
            </div>

            {scanning ? (
              <div className="py-2 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <Loader2 size={13} className="animate-spin text-[var(--bot)]" aria-hidden="true" />
                  <span>Inspecting TLS and security headers…</span>
                </div>
                <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
                  <div className="h-full w-2/3 rounded-full" style={{ background: 'var(--bot)' }} />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {rows.map((row) => (
                  <div key={row.key} className="flex items-center justify-between gap-2 text-[12px] font-mono">
                    <span className="text-muted-foreground truncate">{row.key}</span>
                    <span
                      className="inline-flex items-center gap-1 shrink-0"
                      style={{ color: row.ok ? 'var(--bot)' : 'var(--sun)' }}
                    >
                      {row.icon && (row.ok ? <CheckCircle2 size={11} aria-hidden="true" /> : <AlertTriangle size={11} aria-hidden="true" />)}
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: copy and the domain check */}
      <div className="lg:col-span-6 order-1 lg:order-2">
        <h2 className="kl-h2">Check your site now</h2>
        <p className="kl-text">
          Expose weak spots before they become breaches. Enter a public domain for an instant check, or book a full audit.
        </p>

        <ul className="kl-list mt-6">
          {SERVICES.map((svc) => (
            <li key={svc}>{svc}</li>
          ))}
        </ul>

        <form onSubmit={handleRunCheck} className="mt-6 space-y-3">
          <label htmlFor="vuln-domain" className="kl-label">
            Quick vulnerability check
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="vuln-domain"
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="yourdomain.com"
              className="kl-input flex-1 min-w-0 font-mono"
            />
            <button type="submit" disabled={scanning} className="kl-btn shrink-0">
              {scanning ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  Scanning…
                </>
              ) : (
                'Run check'
              )}
            </button>
          </div>

          {scanError && (
            <p role="alert" className="kl-error">
              {scanError}
            </p>
          )}

          {result && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-3 p-4 text-[15px]"
              style={{ border: '1px solid var(--line)', borderRadius: 6, background: 'rgba(14, 18, 56, 0.6)' }}
            >
              <span className="text-muted-foreground">
                <strong className="text-foreground">Score {result.score}/100.</strong> {result.summary}
              </span>
              <Link
                href={`/get-started?idea=${encodeURIComponent(`Cybersecurity Audit (${result.target})`)}`}
                className="kl-card__cta"
              >
                Fix the gaps
              </Link>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
