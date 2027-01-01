'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { PageShell, PageHero } from '@/components/kl/page'
import { ChevronDown, Loader2 } from 'lucide-react'

const BASE_SERVICE_OPTIONS = [
  'Workflow automation (Free demo)',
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

  const field = (
    id: keyof typeof formData,
    label: string,
    type: string,
    autoComplete: string,
    placeholder: string,
  ) => (
    <div>
      <label htmlFor={id} className="kl-label">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        autoComplete={autoComplete}
        spellCheck={type === 'email' ? false : undefined}
        value={formData[id]}
        onChange={handleChange}
        required
        className="kl-input"
        placeholder={placeholder}
      />
    </div>
  )

  if (submitted) {
    return (
      <PageShell>
        <div role="status" aria-live="polite">
          <PageHero
            kicker="Request sent"
            crumbs={[{ label: '04 Start' }]}
            title={<>Thanks, <span className="kl-glow">{formData.contactPerson}.</span></>}
            lede={
              <>
                We sent a confirmation to <strong className="text-foreground">{formData.email}</strong>. Our team will follow up shortly.
              </>
            }
          >
            <Link href="/" className="kl-btn">
              Back to home
            </Link>
            <Link href="/ideas" className="kl-btn kl-btn--ghost">
              See our work
            </Link>
          </PageHero>
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell>
      <PageHero
        kicker="Start a project"
        crumbs={[{ label: '04 Start' }]}
        title={<>Tell us what to <span className="kl-glow">build.</span></>}
        lede="Share what you want to build or automate and we will reply with clear next steps."
      />

      <section className="kl-section kl-section--first">
        <div className="kl-card kl-card--roomy max-w-2xl">
          <form
            action="https://formsubmit.co/team@kirulabs.com"
            method="POST"
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <input type="hidden" name="_subject" value="New KiruLabs Request" />
            <input type="hidden" name="_captcha" value="false" />
            <input type="hidden" name="_template" value="table" />

            {field('companyName', 'Company name', 'text', 'organization', 'Acme Ltd')}
            {field('contactPerson', 'Your name', 'text', 'name', 'Full name')}
            <div className="grid sm:grid-cols-2 gap-5">
              {field('email', 'Email address', 'email', 'email', 'you@company.com')}
              {field('phone', 'Phone number', 'tel', 'tel', '+233 55 123 4567')}
            </div>

            <div>
              <label htmlFor="service" className="kl-label">
                What do you need?
              </label>
              <div className="relative">
                <select
                  id="service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  required
                  className="kl-input"
                >
                  <option value="">Select a service</option>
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
              <label htmlFor="description" className="kl-label">
                Project details (optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="kl-input"
                placeholder="Describe the workflow, platform, or problem"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="kl-error">
                {errorMsg}
              </p>
            )}

            <button type="submit" disabled={submitting} className="kl-btn w-full">
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  Sending request…
                </>
              ) : (
                'Send request'
              )}
            </button>
          </form>
        </div>
      </section>
    </PageShell>
  )
}
