'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { KasaAssistant } from '@/components/kasa/kasa-assistant'

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/ideas' },
  { label: 'About', href: '/about' },
  { label: 'Security', href: '/security' },
]

export function SiteNavbar() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-background/80 backdrop-blur-xl border-b border-border'
          : 'bg-background/55 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <nav
        aria-label="Primary"
        className="w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4"
      >
        {/* Brand */}
        <Link
          href="/"
          aria-label="KiruLabs home"
          className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 group"
        >
          <img
            src="/kiru-logo.png"
            alt=""
            width={30}
            height={30}
            decoding="async"
            className="kl-mark h-6 w-6 sm:h-7 sm:w-7 object-contain transition-opacity duration-200 group-hover:opacity-75"
          />
          <span
            translate="no"
            className="font-heading text-[11px] min-[380px]:text-xs sm:text-[13px] font-medium tracking-[0.22em] min-[380px]:tracking-[0.3em] text-foreground"
          >
            KIRULABS
          </span>
        </Link>

        {/* Desktop links + Start a project */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isHash = item.href.includes('#')
              const isActive =
                !isHash &&
                (item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href ||
                    pathname?.startsWith(item.href + '/'))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-full text-[14px] transition-colors duration-150 ${
                    isActive
                      ? 'text-foreground font-medium bg-secondary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70 font-normal'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          <Link
            href="/get-started"
            className="hidden lg:inline-flex items-center justify-center h-9 px-4 rounded-full bg-foreground text-background text-[13px] font-medium hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-150 shrink-0"
          >
            Start a project
          </Link>

          {/* Kasa lives in the floating liquid-metal drop (bottom right); no header button. */}
          <KasaAssistant />

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-full text-foreground hover:bg-secondary transition-colors"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-xl px-5 pb-5 pt-2 border-b border-border space-y-1">
          {NAV_ITEMS.map((item) => {
            const isHash = item.href.includes('#')
            const isActive =
              !isHash &&
              (item.href === '/'
                ? pathname === '/'
                : pathname === item.href ||
                  pathname?.startsWith(item.href + '/'))
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center min-h-[44px] px-3 rounded-xl text-[15px] transition-colors ${
                  isActive
                    ? 'text-foreground font-semibold bg-secondary'
                    : 'text-muted-foreground hover:text-foreground font-medium'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
          <div className="pt-2">
            <Link
              href="/get-started"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-center min-h-[44px] w-full rounded-full bg-foreground text-background text-sm font-medium"
            >
              Schedule a call
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
