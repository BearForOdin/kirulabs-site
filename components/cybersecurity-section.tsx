'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Radar,
  ShieldCheck,
} from 'lucide-react'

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
    stage: 'TLS & Headers',
    status: 'CHECKING',
    findings: [
      { key: 'TLS 1.3', val: 'Verified', ok: true },
      { key: 'CSP Policy', val: 'Missing', ok: false },
      { key: 'Clickjacking', val: 'Protected', ok: true },
    ],
  },
  {
    target: 'api.yourbusiness.com',
    stage: 'API & Auth Guard',
    status: 'ANALYZING',
    findings: [
      { key: 'Rate Limit', val: 'Active', ok: true },
      { key: 'CORS Scope', val: 'Too Broad', ok: false },
      { key: 'Token Expiry', val: 'Enforced', ok: true },
    ],
  },
  {
    target: 'portal.yourbusiness.com',
    stage: 'Cloud Exposure',
    status: 'HARDENED',
    findings: [
      { key: 'Public Ports', val: '443 Only', ok: true },
      { key: 'HSTS Strict', val: 'Enabled', ok: true },
      { key: 'MIME Guard', val: 'nosniff', ok: true },
    ],
  },
]

const SERVICES = [
  'Penetration Testing',
  'Cloud & API Hardening',
  '24/7 Threat Monitoring',
]

/**
 * Undulating 3D wireframe mesh canvas inspired by CY·FOCUS,
 * rendered in KiruLabs' monochrome + subtle purple accent palette.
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
    let running = true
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

    const onVisibility = () => {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(rafId)
      } else if (!running) {
        running = true
        rafId = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const cols = 16
    const rows = 11

    const draw = () => {
      if (!running) return
      const parent = canvas.parentElement
      if (!parent) return
      const w = parent.clientWidth
      const h = parent.clientHeight

      ctx.clearRect(0, 0, w, h)

      const isDark = document.documentElement.classList.contains('dark')
      const speed = scanningRef.current ? 0.055 : 0.018
      phase += speed

      const gridColor = isDark
        ? 'rgba(250, 250, 250, 0.13)'
        : 'rgba(9, 9, 11, 0.12)'
      const waveAccent = isDark
        ? 'rgba(192, 132, 252, 0.42)'
        : 'rgba(147, 51, 234, 0.34)'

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
        ctx.strokeStyle = isDark
          ? 'rgba(192, 132, 252, 0.35)'
          : 'rgba(147, 51, 234, 0.32)'
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(focusPt.x, focusPt.y, 4, 0, Math.PI * 2)
        ctx.fillStyle = isDark ? '#c084fc' : '#9333ea'
        ctx.fill()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(rafId)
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

  return (
    <div className="glass-card p-5 sm:p-8 md:p-10">
      {/* Top Header Bar — matches Promo & AI Automation cards */}
      <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-border">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-widest">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
          CYBERSECURITY
        </span>
        <span className="text-xs font-mono font-semibold text-foreground">
          VULNERABILITY CHECK
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Left: Animated 3D Warped Wireframe Mesh + Floating Diagnostic Terminal */}
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="relative h-64 sm:h-72 rounded-xl border border-border overflow-hidden flex items-center justify-center p-4">
            <WireframeMeshCanvas scanning={scanning} />

            {/* Corner Telemetry Marks (inspired by CY·FOCUS) */}
            <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Radar
                  size={12}
                  className={
                    scanning
                      ? 'text-purple-600 dark:text-purple-400 animate-spin'
                      : 'text-purple-600 dark:text-purple-400'
                  }
                />
                {scanning
                  ? 'ACTIVE SCAN'
                  : result
                    ? 'CHECK COMPLETE'
                    : ambient.stage}
              </span>
              <span>
                {scanning
                  ? 'PROBING...'
                  : result
                    ? `${result.latencyMs}ms`
                    : ambient.status}
              </span>
            </div>

            {/* Floating Diagnostic Terminal Card */}
            <div className="relative z-10 w-full max-w-xs rounded-xl border border-border/90 bg-background/90 backdrop-blur-md shadow-lg p-3.5 sm:p-4 space-y-2.5 transition-all duration-300">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-purple-600 dark:bg-purple-400 shrink-0 animate-pulse" />
                  <span className="text-[11px] font-mono font-semibold text-foreground truncate">
                    {scanning
                      ? domainInput.trim()
                      : result
                        ? result.target
                        : ambient.target}
                  </span>
                </div>

                {result ? (
                  <span className="shrink-0 rounded-full bg-foreground text-background px-2 py-0.5 text-[10px] font-mono font-bold">
                    GRADE {result.grade}
                  </span>
                ) : (
                  <span className="shrink-0 text-[10px] font-mono text-purple-600 dark:text-purple-400 font-semibold">
                    {scanning ? 'SCAN' : 'LIVE'}
                  </span>
                )}
              </div>

              {scanning ? (
                <div className="py-3 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                    <Loader2 size={13} className="animate-spin text-purple-600 dark:text-purple-400" />
                    <span>Inspecting TLS &amp; security headers...</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-border overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-purple-600 dark:bg-purple-400 animate-pulse" />
                  </div>
                </div>
              ) : result ? (
                <div className="space-y-1.5">
                  {result.checks.map((check) => (
                    <div
                      key={check.id}
                      className="flex items-center justify-between gap-2 text-[11px] font-mono"
                    >
                      <span className="text-muted-foreground truncate">
                        {check.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 shrink-0 font-semibold ${
                          check.passed
                            ? 'text-foreground'
                            : 'text-purple-600 dark:text-purple-400'
                        }`}
                      >
                        {check.passed ? (
                          <CheckCircle2 size={11} />
                        ) : (
                          <AlertTriangle size={11} />
                        )}
                        {check.passed ? 'PASS' : 'GAP'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {ambient.findings.map((row) => (
                    <div
                      key={row.key}
                      className="flex items-center justify-between gap-2 text-[11px] font-mono"
                    >
                      <span className="text-muted-foreground">{row.key}</span>
                      <span
                        className={
                          row.ok
                            ? 'text-foreground font-medium'
                            : 'text-purple-600 dark:text-purple-400 font-semibold'
                        }
                      >
                        {row.val}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Clean Copy, Services & Interactive Vulnerability Check Input */}
        <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
            Cybersecurity Services
          </h2>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Expose vulnerabilities before they become breaches. Run an instant security check on your site or book a full audit.
          </p>

          {/* Compact Service Pills */}
          <div className="flex flex-wrap gap-1.5">
            {SERVICES.map((svc) => (
              <span
                key={svc}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground"
              >
                <ShieldCheck
                  size={12}
                  className="text-purple-600 dark:text-purple-400 shrink-0"
                />
                {svc}
              </span>
            ))}
          </div>

          {/* Intelligent Vulnerability Check Bar */}
          <form onSubmit={handleRunCheck} className="space-y-2 pt-1">
            <label
              htmlFor="vuln-domain"
              className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground"
            >
              Intelligent Vulnerability Check
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="vuln-domain"
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="yourdomain.com"
                className="flex-1 min-w-0 h-10 px-3.5 rounded-full bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-xs sm:text-sm font-mono"
              />
              <Button
                type="submit"
                disabled={scanning}
                className="w-full sm:w-auto rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium px-5 h-10 gap-1.5 shrink-0"
              >
                {scanning ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Scanning</span>
                  </>
                ) : (
                  <>
                    <span>Run Check</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </Button>
            </div>

            {scanError && (
              <p className="text-xs text-red-500 pl-2">{scanError}</p>
            )}

            {result && (
              <div className="rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">
                  <strong className="text-foreground">
                    Score {result.score}/100:
                  </strong>{' '}
                  {result.summary}
                </span>
                <Link
                  href={`/get-started?idea=${encodeURIComponent(`Cybersecurity Audit (${result.target})`)}`}
                  className="font-semibold text-purple-600 dark:text-purple-400 hover:underline underline-offset-4 shrink-0"
                >
                  Fix Gaps →
                </Link>
              </div>
            )}
          </form>

          {/* Primary & Secondary Actions */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href="/get-started?idea=Cybersecurity%20%26%20Vulnerability%20Audit"
              className="w-full sm:w-auto"
            >
              <Button
                variant="glass"
                className="w-full sm:w-auto group rounded-full font-medium px-6 h-10 gap-2"
              >
                <span>Book Security Audit</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </Link>
            <Link
              href="/security"
              className="text-xs font-mono text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              Security Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
