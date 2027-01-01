import React from 'react'
import Link from 'next/link'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'

/** Header, main column and footer: the same frame as the Blood home page. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="kl-shell">
      <SiteNavbar />
      <main id="main" className="kl-page">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

type Crumb = { label: string; href?: string }

/** Page intro, laid out like a planet landing: breadcrumb, two-line title, lede, buttons, jump links. */
export function PageHero({
  kicker,
  title,
  lede,
  back,
  crumbs,
  jump,
  children,
}: {
  kicker: string
  title: React.ReactNode
  lede?: React.ReactNode
  back?: { href: string; label: string }
  /** Trail after "Orbit" (home), e.g. [{ label: '01 Work' }]. */
  crumbs?: Crumb[]
  /** Outlined links to sections further down the page. */
  jump?: { href: string; label: string }[]
  children?: React.ReactNode
}) {
  return (
    <section className="kl-hero">
      {crumbs && crumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="kl-crumb">
          <Link href="/">Orbit</Link>
          {crumbs.map((c, i) => (
            <React.Fragment key={c.label}>
              <span className="kl-crumb__sep" aria-hidden="true">/</span>
              {c.href ? (
                <Link href={c.href}>{c.label}</Link>
              ) : (
                <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      ) : (
        back && (
          <Link href={back.href} className="kl-back">
            <span aria-hidden="true">←</span> {back.label}
          </Link>
        )
      )}
      <p className="kl-kicker">{kicker}</p>
      <h1 className="kl-title">{title}</h1>
      {lede && <p className="kl-lede">{lede}</p>}
      {children && <div className="kl-cta">{children}</div>}
      {jump && jump.length > 0 && (
        <ul className="kl-jump" aria-label="On this page">
          {jump.map((j, i) => (
            <li key={j.href} style={{ '--i': i } as React.CSSProperties}>
              <a href={j.href}>{j.label}</a>
            </li>
          ))}
        </ul>
      )}
      <div className="kl-horizon" aria-hidden="true" />
    </section>
  )
}

/** Closing call to action, in the reference layout: "3, 2, 1… Ready?", then the question and buttons. */
export function CtaSection({
  title,
  text,
  primary,
  secondary,
}: {
  title: string
  text: string
  primary: { href: string; label: string; external?: boolean }
  secondary?: { href: string; label: string; external?: boolean }
}) {
  const btn = (b: { href: string; label: string; external?: boolean }, cls: string) =>
    b.external ? (
      <a href={b.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {b.label}
      </a>
    ) : (
      <Link href={b.href} className={cls}>
        {b.label}
      </Link>
    )
  return (
    <section className="kl-section kl-ready">
      <p className="kl-ready__count">
        3, 2, 1… <span className="kl-glow">Ready?</span>
      </p>
      <h2 className="kl-h2">{title}</h2>
      <p className="kl-text">{text}</p>
      <div className="kl-cta">
        {btn(primary, 'kl-btn')}
        {secondary && btn(secondary, 'kl-btn kl-btn--ghost')}
      </div>
    </section>
  )
}
