'use client'

import React, { useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { Floating3DEasterEggs } from '@/components/floating-3d-easter-eggs'
import { SlxInteractiveCanvas } from '@/components/slx-interactive-canvas'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
  X,
} from 'lucide-react'

const QUALIFICATIONS = [
  'Diploma in Basic Education (DBE)',
  'Bachelor of Education (B.Ed)',
  "Bachelor's Degree + PGDE",
  "Bachelor's Degree (Non-Education)",
  "Master's Degree (M.Ed / MPhil / MSc)",
  'HND / Other Teaching Qualification',
]

const TEACHING_LEVELS = [
  'Kindergarten / Early Childhood',
  'Primary School',
  'Junior High School (JHS)',
  'Senior High School (SHS) / TVET',
]

const EXPERIENCE_OPTIONS = [
  'Fresh Graduate / NSS',
  '1 – 2 years',
  '3 – 5 years',
  '5+ years',
]

const GHANA_REGIONS = [
  'Open to Any Region',
  'Greater Accra',
  'Ashanti',
  'Central',
  'Eastern',
  'Western',
  'Western North',
  'Volta',
  'Oti',
  'Northern',
  'Savannah',
  'North East',
  'Upper East',
  'Upper West',
  'Bono',
  'Bono East',
  'Ahafo',
]

const MAX_CV_BYTES = 4 * 1024 * 1024
const ALLOWED_CV_EXT = ['.pdf', '.doc', '.docx']

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function GesTeacherApplicationPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    qualification: '',
    level: '',
    subject: '',
    experience: '',
    region: '',
    ntcNumber: '',
    notes: '',
  })
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validateAndSetFile = (file: File | null) => {
    setErrorMsg(null)
    if (!file) {
      setCvFile(null)
      return
    }
    const lower = file.name.toLowerCase()
    const validExt = ALLOWED_CV_EXT.some((ext) => lower.endsWith(ext))
    if (!validExt) {
      setErrorMsg('Please upload your CV as a PDF, DOC, or DOCX file.')
      return
    }
    if (file.size > MAX_CV_BYTES) {
      setErrorMsg('CV file is too large. Maximum size is 4 MB.')
      return
    }
    setCvFile(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    validateAndSetFile(file)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0] || null
    validateAndSetFile(file)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!cvFile) {
      setErrorMsg('Please upload your CV before submitting.')
      return
    }

    setSubmitting(true)

    try {
      const payload = new FormData()
      payload.append('fullName', formData.fullName)
      payload.append('email', formData.email)
      payload.append('phone', formData.phone)
      payload.append('qualification', formData.qualification)
      payload.append('level', formData.level)
      payload.append('subject', formData.subject)
      payload.append('experience', formData.experience)
      payload.append('region', formData.region)
      if (formData.ntcNumber) payload.append('ntcNumber', formData.ntcNumber)
      if (formData.notes) payload.append('notes', formData.notes)
      payload.append('cv', cvFile)

      const res = await fetch('/api/careers/ges', {
        method: 'POST',
        body: payload,
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'Could not submit application. Please try again.'
        )
        return
      }

      setSubmitted(true)
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground transition-colors duration-300">
      <SlxInteractiveCanvas />
      <Floating3DEasterEggs />
      <SiteNavbar />

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        <section className="pt-28 sm:pt-36 pb-20">
          <div className="max-w-2xl mx-auto">
            {submitted ? (
              <div className="glass-card p-7 sm:p-10 text-center space-y-5 animate-reveal-up">
                <div className="mx-auto w-11 h-11 rounded-full bg-foreground text-background flex items-center justify-center">
                  <CheckCircle2 size={20} />
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    Application received, {formData.fullName}.
                  </h1>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                    We received your GES teacher application and CV, and sent a
                    confirmation to{' '}
                    <strong className="text-foreground">
                      {formData.email}
                    </strong>
                    . Our recruitment team will contact you soon.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link href="/company/careers">
                    <Button className="rounded-full bg-foreground text-background hover:bg-foreground/90 px-7">
                      Back to Careers
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="glass" className="rounded-full px-7">
                      Home
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <Link
                    href="/company/careers"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ArrowLeft size={15} />
                    <span>Back to Careers</span>
                  </Link>
                </div>

                <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-widest">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                    KIRU CORE • GES PARTNERSHIP
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    GES Teacher Recruitment
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
                    Apply to teach with the Ghana Education Service (GES).
                    Complete your details and upload your CV below.
                  </p>
                </div>

                <div className="glass-card p-6 sm:p-8">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm"
                        placeholder="e.g. Kwame Mensah"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm"
                          placeholder="you@example.com"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm"
                          placeholder="+233 55 123 4567"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="qualification"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Highest Qualification *
                        </label>
                        <select
                          id="qualification"
                          name="qualification"
                          value={formData.qualification}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground focus:border-foreground focus:outline-none text-sm"
                        >
                          <option value="">Select qualification...</option>
                          {QUALIFICATIONS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="level"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Teaching Level *
                        </label>
                        <select
                          id="level"
                          name="level"
                          value={formData.level}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground focus:border-foreground focus:outline-none text-sm"
                        >
                          <option value="">Select level...</option>
                          {TEACHING_LEVELS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="subject"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Subject Area / Specialization *
                        </label>
                        <input
                          type="text"
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm"
                          placeholder="e.g. Mathematics, Science, English, ICT"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="experience"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Teaching Experience *
                        </label>
                        <select
                          id="experience"
                          name="experience"
                          value={formData.experience}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground focus:border-foreground focus:outline-none text-sm"
                        >
                          <option value="">Select experience...</option>
                          {EXPERIENCE_OPTIONS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="region"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          Preferred Region *
                        </label>
                        <select
                          id="region"
                          name="region"
                          value={formData.region}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground focus:border-foreground focus:outline-none text-sm"
                        >
                          <option value="">Select region...</option>
                          {GHANA_REGIONS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="ntcNumber"
                          className="block text-xs font-medium mb-1.5 text-foreground"
                        >
                          NTC License / NSS Status (optional)
                        </label>
                        <input
                          type="text"
                          id="ntcNumber"
                          name="ntcNumber"
                          value={formData.ntcNumber}
                          onChange={handleChange}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm"
                          placeholder="e.g. NTC License # or NSS Completed"
                        />
                      </div>
                    </div>

                    {/* CV File Upload */}
                    <div>
                      <label
                        htmlFor="cv"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Upload CV / Resume *
                      </label>

                      <input
                        ref={fileInputRef}
                        type="file"
                        id="cv"
                        name="cv"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      {cvFile ? (
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-foreground/40 bg-secondary/40 px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-9 w-9 shrink-0 rounded-lg bg-purple-600/15 border border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
                              <FileText size={16} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {cvFile.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(cvFile.size)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCvFile(null)
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = ''
                                }
                              }}
                              aria-label="Remove CV file"
                              className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => fileInputRef.current?.click()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              fileInputRef.current?.click()
                            }
                          }}
                          onDragOver={(e) => {
                            e.preventDefault()
                            setIsDragging(true)
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={handleDrop}
                          className={`rounded-xl border border-dashed p-6 text-center transition-all cursor-pointer ${
                            isDragging
                              ? 'border-purple-500 bg-purple-600/5'
                              : 'border-border bg-secondary/20 hover:border-foreground/50'
                          }`}
                        >
                          <div className="mx-auto mb-2.5 h-10 w-10 rounded-full border border-border bg-background flex items-center justify-center text-foreground">
                            <Upload size={17} />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            Click to upload or drag and drop your CV
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            PDF, DOC, or DOCX — Max 4 MB
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="notes"
                        className="block text-xs font-medium mb-1.5 text-foreground"
                      >
                        Additional Information (optional)
                      </label>
                      <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-secondary/40 border border-border text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none text-sm resize-none"
                        placeholder="Briefly mention any certifications, availability, or preferred district..."
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs text-red-500 text-center font-medium">
                        {errorMsg}
                      </p>
                    )}

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium gap-2 py-5"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Submitting Application...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Application</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
