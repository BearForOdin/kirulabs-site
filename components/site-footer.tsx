'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Check, Copy, Instagram, Mail } from 'lucide-react'

const BUILD_LINKS = [
  { label: 'Workflow automation', href: '/get-started?idea=Workflow%20automation%20(Free%20demo)' },
  { label: 'Voice and chat assistants', href: '/ideas/kasa' },
  { label: 'Web and mobile platforms', href: '/ideas' },
  { label: 'Cybersecurity audits', href: '/security' },
  { label: 'Motion graphics and 3D', href: '/ideas/menuview-3d' },
  { label: 'Smart hardware & NFC', href: '/get-started?idea=Custom%20NFC%20Systems' },
]

const SITE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/ideas' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: 'https://kirulabs.substack.com/', external: true },
  { label: 'Contact', href: '/get-started' },
]

export function SiteFooter() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('team@kirulabs.com')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback: no-op if clipboard unavailable
    }
  }

  return (
    <footer className="relative z-10 border-t border-border bg-transparent transition-colors duration-200">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-border">
          {/* Column 1: Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              aria-label="KiruLabs home"
              className="inline-flex items-center gap-2.5"
            >
              <img
                src="/kiru-logo.png"
                alt=""
                width={28}
                height={28}
                decoding="async"
                className="kl-mark h-7 w-7 object-contain"
              />
              <span
                translate="no"
                className="font-heading text-xs font-medium tracking-[0.3em] text-foreground"
              >
                KIRULABS
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-[28ch] leading-relaxed">
              We scope, build, and hand over software that runs.
            </p>
          </div>

          {/* Column 2: What we build */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-medium text-foreground">
              What we build
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {BUILD_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Site */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-medium text-foreground">Site</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {SITE_LINKS.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-medium text-foreground">Contact</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="mailto:team@kirulabs.com"
                  className="hover:text-foreground transition-colors break-all"
                >
                  team@kirulabs.com
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copied ? 'Email copied' : 'Copy email address'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-border-strong transition-colors"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <div>
                <Link
                  href="/get-started"
                  className="text-foreground font-medium underline underline-offset-4 hover:opacity-75 transition-opacity"
                >
                  Schedule a call
                </Link>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href="mailto:team@kirulabs.com"
                  aria-label="Email team@kirulabs.com"
                  title="Email"
                  className="glass-button-icon h-9 w-9"
                >
                  <Mail size={15} />
                </a>
                <a
                  href="https://www.instagram.com/kirulabsofficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="KiruLabs on Instagram"
                  title="Instagram"
                  className="glass-button-icon h-9 w-9"
                >
                  <Instagram size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} KiruLabs. All rights reserved.</p>
          <p className="font-mono text-[11px]">Accra, Ghana</p>
        </div>
      </div>
    </footer>
  )
}
