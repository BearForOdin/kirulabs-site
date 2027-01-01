'use client'

import React from 'react'
import Link from 'next/link'
import { KasaAssistant } from '@/components/kasa/kasa-assistant'

// Same header as the Blood home page (blood/kiru/home/page.blood): logo on the left, the menu
// button on the right. /kl-space.js opens the full-screen menu for any [data-kl-menu] button.
export function SiteNavbar() {
  return (
    <header className="kl-page" style={{ zIndex: 50 }}>
      <div className="kl-top">
        <Link href="/" aria-label="KiruLabs home" className="kl-brand">
          <img src="/kiru-logo.png" alt="" width={28} height={28} decoding="async" className="kl-mark" />
          <span translate="no" className="kl-wordmark">
            KIRULABS
          </span>
        </Link>

        <div className="kl-nav">
          <Link href="/get-started" className="kl-btn kl-btn--small">
            Start a project
          </Link>
          <button type="button" className="kl-menu-btn" data-kl-menu="" aria-label="Open menu" aria-haspopup="dialog">
            <span className="kl-menu-btn__icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Kasa lives in the floating liquid-metal drop; this only mounts it. */}
      <KasaAssistant />
    </header>
  )
}
