import React from 'react'
import Link from 'next/link'

// Same footer as the Blood home page (blood/kiru/home/page.blood).
export function SiteFooter() {
  return (
    <footer className="kl-page">
      <div className="kl-foot">
        <div className="kl-foot__brand">
          <Link href="/" aria-label="KiruLabs home" className="kl-brand">
            <img src="/kiru-mark.png" alt="" width={28} height={28} decoding="async" className="kl-mark" />
            <span translate="no" className="kl-wordmark">
              KIRULABS
            </span>
          </Link>
          <p>We scope, build, and hand over software that runs.</p>
        </div>
        <nav aria-label="Footer" className="kl-foot__links">
          <Link href="/ideas">Work</Link>
          <Link href="/about">About</Link>
          <Link href="/security">Security</Link>
          <Link href="/get-started">Get started</Link>
          <a href="mailto:team@kirulabs.com">team@kirulabs.com</a>
          <a href="https://www.instagram.com/kirulabsofficial" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </nav>
        <p className="kl-foot__fine">Dekiru Company Limited, Accra.</p>
      </div>
    </footer>
  )
}
