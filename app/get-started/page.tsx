'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import { CheckCircle2, ChevronDown, Loader2 } from 'lucide-react'

const BASE_SERVICE_OPTIONS = [
  'AI Automated Solutions (Free Demo)',
  'Cybersecurity & Vulnerability Audit',
  'Web & Mobile Development',
  'MenuView 3D (Interactive 3D Restaurant Menu & POS)',
  'Motion Graphics & Video Ads',
  '600 Cedis Business Website Promo',
  'Custom NFC Systems',
  'Enterprise Security Suite',
  'Other',
]

export default function GetStartedPage() {
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    service: '',
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const idea = params.get('idea') || ''
    if (idea) {
      setFormData((prev) => ({ ...prev, service: idea }))
    }
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const serviceOptions =
    formData.service && !BASE_SERVICE_OPTIONS.includes(formData.service)
      ? [formData.service, ...BASE_SERVICE_OPTIONS]
      : BASE_SERVICE_OPTIONS

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMsg(null)

    try {
      const formSubmitPromise = fetch(
        'https://formsubmit.co/ajax/team@kirulabs.com',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `New KiruLabs Request: ${formData.service} (${formData.companyName})`,
            _template: 'table',
            _captcha: 'false',
            _autoresponse: `Hi ${formData.contactPerson}, thank you for contacting KiruLabs regarding ${formData.service}. Our engineering team has received your request and will contact you shortly.`,
            companyName: formData.companyName,
            contactPerson: formData.contactPerson,
            email: formData.email,
            phone: formData.phone,
            service: formData.service,
            description: formData.description || 'N/A',
          }),
        }
      ).catch(() => null)

      const apiPromise = fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      }).catch(() => null)

      await Promise.all([formSubmitPromise, apiPromise])
      setSubmitted(true)
    } catch {
      setErrorMsg('Could not send your request. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="agency-shell agency-ledger-rails relative min-h-screen bg-background text-foreground">
      <SlxInteractiveCanvas />
      <SiteNavbar />

      <main
        id="main"
        className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <section className="pt-28 sm:pt-36 pb-20 sm:pb-24">
          <div className="max-w-xl mx-auto">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="macos-card p-8 sm:p-10 text-center space-y-5 animate-reveal-up"
              >
                <div className="mx-auto w-11 h-11 rounded-full bg-foreground text-background flex items-center justify-center">
                  <CheckCircle2 size={20} aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
                    Request sent, {formData.contactPerson}.
                  </h1>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                    We sent a confirmation to{' '}
                    <strong className="text-foreground">{formData.email}</strong>. Our team will follow up shortly.
                  </p>
                </div>
                <div className="pt-2 flex justify-center">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center min-h-[44px] px-7 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90"
                  >
                    Back to home
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="text-center space-y-2.5">
                  <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground">
                    Schedule a call
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Share what you want to build or automate and we will reply with clear next steps.
                  </p>
                </div>

                <div className="macos-card overflow-hidden">
                  <div className="macos-titlebar">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        kirulabs — project-inquiry
                      </span>
                    </div>
                  </div>

                  <form
                    action="https://formsubmit.co/team@kirulabs.com"
                    method="POST"
                    onSubmit={handleSubmit}
                    className="p-6 sm:p-8 space-y-5"
                  >
                    <input type="hidden" name="_subject" value="New KiruLabs Request" />
                    <input type="hidden" name="_captcha" value="false" />
                    <input type="hidden" name="_template" value="table" />

                    <div>
                      <label
                        htmlFor="companyName"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Company name
                      </label>
                      <input
                        type="text"
                        id="companyName"
                        name="companyName"
                        autoComplete="organization"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-foreground text-sm"
                        placeholder="Acme Ltd…"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contactPerson"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Your name
                      </label>
                      <input
                        type="text"
                        id="contactPerson"
                        name="contactPerson"
                        autoComplete="name"
                        value={formData.contactPerson}
                        onChange={handleChange}
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-foreground text-sm"
                        placeholder="Full name…"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Email address
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          autoComplete="email"
                          spellCheck={false}
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-foreground text-sm"
                          placeholder="you@company.com…"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Phone number
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-foreground text-sm"
                          placeholder="+233 55 123 4567…"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="service"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        What do you need?
                      </label>
                      <div className="relative">
                        <select
                          id="service"
                          name="service"
                          value={formData.service}
                          onChange={handleChange}
                          required
                          style={{ backgroundColor: 'color-mix(in srgb, var(--secondary) 55%, var(--card))' }}
                          className="w-full min-h-[44px] appearance-none pl-3.5 pr-10 py-2.5 rounded-xl border border-border text-foreground focus:border-foreground text-sm"
                        >
                          <option value="">Select a service…</option>
                          {serviceOptions.map((service) => (
                            <option key={service} value={service}>
                              {service}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="description"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Project details (optional)
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-foreground text-sm resize-none"
                        placeholder="Describe the workflow, platform, or problem…"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs text-destructive text-center">
                        {errorMsg}
                      </p>
                    )}

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-foreground text-background hover:opacity-90 font-medium gap-2 min-h-[48px]"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span>Sending request…</span>
                        </>
                      ) : (
                        <span>Send request</span>
                      )}
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
