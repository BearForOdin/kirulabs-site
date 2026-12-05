import { NextResponse } from 'next/server'
import dns from 'node:dns/promises'
import net from 'node:net'

interface SecurityCheckItem {
  id: string
  label: string
  passed: boolean
  detail: string
}

const HOSTNAME_RE =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.toLowerCase()
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(normalized.slice(7))
  }

  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number)
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true
    const [a, b] = parts
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true
    if (a >= 224) return true
    return false
  }

  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true
    if (
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe8') ||
      normalized.startsWith('fe9') ||
      normalized.startsWith('fea') ||
      normalized.startsWith('feb') ||
      normalized.startsWith('ff')
    ) {
      return true
    }
    return false
  }

  return true
}

function normalizeHostname(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase()
  if (!trimmed || trimmed.length > 253) return null

  let candidate = trimmed
  if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
    try {
      candidate = new URL(candidate).hostname.toLowerCase()
    } catch {
      return null
    }
  } else {
    candidate = candidate.split('/')[0].split('?')[0].split('#')[0].split(':')[0]
  }

  candidate = candidate.replace(/\.$/, '')

  if (!HOSTNAME_RE.test(candidate)) return null
  if (net.isIP(candidate) !== 0) return null
  if (
    candidate === 'localhost' ||
    candidate.endsWith('.local') ||
    candidate.endsWith('.internal') ||
    candidate.endsWith('.localhost') ||
    candidate.endsWith('.arpa')
  ) {
    return null
  }

  return candidate
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { target?: string }
    const hostname = normalizeHostname(String(body.target || ''))

    if (!hostname) {
      return NextResponse.json(
        { ok: false, error: 'Enter a valid public domain (e.g. yourdomain.com).' },
        { status: 400 }
      )
    }

    // Resolve DNS first to block private/loopback/metadata IPs (SSRF protection)
    let resolvedIps: string[] = []
    try {
      const records = await dns.lookup(hostname, { all: true })
      resolvedIps = records.map((r) => r.address)
    } catch {
      return NextResponse.json(
        { ok: false, error: `Could not resolve ${hostname}. Check the domain and try again.` },
        { status: 400 }
      )
    }

    if (
      resolvedIps.length === 0 ||
      resolvedIps.some((ip) => isPrivateOrReservedIp(ip))
    ) {
      return NextResponse.json(
        { ok: false, error: 'Only public internet domains can be scanned.' },
        { status: 400 }
      )
    }

    const start = Date.now()
    let response: Response | null = null
    let httpsReachable = false

    try {
      response = await fetch(`https://${hostname}`, {
        method: 'HEAD',
        redirect: 'manual',
        headers: {
          'User-Agent': 'KiruLabs-SecurityCheck/1.0',
        },
        signal: AbortSignal.timeout(4500),
      })
      if (response.status === 405 || response.status === 501) {
        response = await fetch(`https://${hostname}`, {
          method: 'GET',
          redirect: 'manual',
          headers: {
            'User-Agent': 'KiruLabs-SecurityCheck/1.0',
          },
          signal: AbortSignal.timeout(4500),
        })
      }
      httpsReachable = true
    } catch {
      httpsReachable = false
    }

    const latencyMs = Date.now() - start

    if (!httpsReachable || !response) {
      return NextResponse.json({
        ok: true,
        target: hostname,
        latencyMs,
        score: 20,
        grade: 'D',
        summary: 'HTTPS unreachable or timed out — TLS configuration needs attention.',
        checks: [
          {
            id: 'https',
            label: 'HTTPS / TLS',
            passed: false,
            detail: 'Could not establish encrypted HTTPS connection',
          },
          {
            id: 'hsts',
            label: 'HSTS',
            passed: false,
            detail: 'Unavailable without HTTPS',
          },
          {
            id: 'csp',
            label: 'Content Security',
            passed: false,
            detail: 'Header not verified',
          },
          {
            id: 'frame',
            label: 'Clickjacking Guard',
            passed: false,
            detail: 'Header not verified',
          },
          {
            id: 'mime',
            label: 'MIME Guard',
            passed: false,
            detail: 'Header not verified',
          },
        ] satisfies SecurityCheckItem[],
      })
    }

    const headers = response.headers
    const hsts = headers.get('strict-transport-security')
    const csp = headers.get('content-security-policy')
    const xfo = headers.get('x-frame-options')
    const xcto = headers.get('x-content-type-options')
    const hasFrameGuard =
      Boolean(xfo) || Boolean(csp && csp.toLowerCase().includes('frame-ancestors'))
    const hasMimeGuard = Boolean(xcto && xcto.toLowerCase().includes('nosniff'))

    const checks: SecurityCheckItem[] = [
      {
        id: 'https',
        label: 'HTTPS / TLS',
        passed: true,
        detail: `Encrypted (${response.status})`,
      },
      {
        id: 'hsts',
        label: 'HSTS',
        passed: Boolean(hsts),
        detail: hsts ? 'Strict transport active' : 'Missing HSTS header',
      },
      {
        id: 'csp',
        label: 'Content Security',
        passed: Boolean(csp),
        detail: csp ? 'CSP policy detected' : 'No CSP header found',
      },
      {
        id: 'frame',
        label: 'Clickjacking Guard',
        passed: hasFrameGuard,
        detail: hasFrameGuard ? 'Framing restricted' : 'Missing frame protection',
      },
      {
        id: 'mime',
        label: 'MIME Guard',
        passed: hasMimeGuard,
        detail: hasMimeGuard ? 'nosniff enabled' : 'Missing nosniff header',
      },
    ]

    const passedCount = checks.filter((c) => c.passed).length
    const score = Math.round((passedCount / checks.length) * 100)
    const grade =
      score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 50 ? 'C' : 'D'

    const missingCount = checks.length - passedCount
    const summary =
      missingCount === 0
        ? 'All 5 baseline web security headers are active.'
        : `${missingCount} security hardening gap${missingCount > 1 ? 's' : ''} detected on ${hostname}.`

    return NextResponse.json({
      ok: true,
      target: hostname,
      latencyMs,
      score,
      grade,
      summary,
      checks,
    })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Security check failed. Please try again.' },
      { status: 500 }
    )
  }
}
