'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react'
import { KasaFaceCanvas } from './kasa-face-canvas'
import {
  extractWordPoses,
  type KasaCallState,
  type KasaMood,
  type MouthPoseId,
  type VisemeWeights,
} from './kasa-motion'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  isFinal: boolean
  0: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: {
    length: number
    [index: number]: SpeechRecognitionResultLike
  }
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: ((e: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

const QUICK_PROMPTS = [
  'What does KiruLabs do?',
  '600 Cedis Website Promo',
  'GES Teacher Recruitment',
]

const GREETING =
  "Hi, I'm Kasa, KiruLabs' AI assistant. Ask me anything about KiruLabs."

/**
 * Authentic minimalist Kasa brand mark (from BearForOdin/kasa):
 * Rounded vessel enclosing mirrored dialogue arcs and focal point.
 */
export function KasaEmblem({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3.25"
        y="3.25"
        width="25.5"
        height="25.5"
        rx="8.5"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.35"
      />
      <path
        d="M11 9.5C14.8 11.5 14.8 20.5 11 22.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M21 9.5C17.2 11.5 17.2 20.5 21 22.5"
        stroke="#9333ea"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2" fill="#9333ea" />
    </svg>
  )
}

export function KasaAssistant() {
  const [open, setOpen] = useState(false)
  const [callState, setCallState] = useState<KasaCallState>('idle')
  const [mood, setMood] = useState<KasaMood>('warm')
  const [muted, setMuted] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', content: GREETING },
  ])
  const [speechSupported, setSpeechSupported] = useState(false)

  const messagesRef = useRef<ChatMessage[]>(messages)
  messagesRef.current = messages
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const openRef = useRef(open)
  openRef.current = open

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const micActiveRef = useRef(false)
  const speakingRef = useRef(false)
  const speakStartRef = useRef(0)
  const activeWordPosesRef = useRef<MouthPoseId[]>([1, 2, 1])
  const wordStartMsRef = useRef(0)
  const hasGreetedRef = useRef(false)
  const listEndRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition))
  }, [])

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, interimText, open])

  const stopSpeaking = useCallback(() => {
    speakingRef.current = false
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }, [])

  const stopMic = useCallback(() => {
    micActiveRef.current = false
    setMicActive(false)
    setInterimText('')
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }
  }, [])

  const speakText = useCallback(
    (text: string) => {
      if (
        mutedRef.current ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        setCallState('idle')
        return
      }

      stopSpeaking()
      const clean = text.trim()
      if (!clean) {
        setCallState('idle')
        return
      }

      const utt = new SpeechSynthesisUtterance(clean)
      utt.rate = 1.02
      utt.pitch = 1.02

      const voices = window.speechSynthesis.getVoices()
      const preferred = voices.find((v) =>
        /ava|emma|samantha|aria|jenny|sonia|natural|google us english/i.test(
          v.name
        )
      )
      if (preferred) utt.voice = preferred

      utt.onstart = () => {
        speakingRef.current = true
        speakStartRef.current = performance.now()
        wordStartMsRef.current = performance.now()
        activeWordPosesRef.current = [1, 2, 1]
        setCallState('speaking')
      }

      utt.onboundary = (event) => {
        if (event.name === 'word') {
          const rest = clean.slice(event.charIndex)
          const wordMatch = rest.match(/^[A-Za-z0-9']+/)
          if (wordMatch?.[0]) {
            activeWordPosesRef.current = extractWordPoses(wordMatch[0])
            wordStartMsRef.current = performance.now()
          }
        }
      }

      const finish = () => {
        speakingRef.current = false
        if (openRef.current && !micActiveRef.current) {
          setCallState('idle')
        }
      }

      utt.onend = finish
      utt.onerror = finish

      window.speechSynthesis.speak(utt)
    },
    [stopSpeaking]
  )

  const sendMessage = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim()
      if (!clean) return

      stopSpeaking()
      stopMic()

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: clean,
      }
      const nextHistory = [...messagesRef.current, userMsg]
      setMessages(nextHistory)
      setCallState('thinking')
      setMood('thinking')

      try {
        const res = await fetch('/api/kasa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextHistory
              .filter((m) => m.id !== 'welcome')
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        })
        const data = (await res.json().catch(() => ({}))) as {
          reply?: string
          mood?: KasaMood
        }
        const reply =
          data.reply ||
          "I'm Kasa, KiruLabs' assistant. Ask me about our projects, services, promos, or careers."
        const nextMood = data.mood || 'warm'

        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', content: reply },
        ])
        setMood(nextMood)
        speakText(reply)
      } catch {
        const fallback =
          "I'm Kasa, KiruLabs' assistant. Please try asking again about KiruLabs' services, projects, or careers."
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', content: fallback },
        ])
        setMood('warm')
        speakText(fallback)
      }
    },
    [speakText, stopMic, stopSpeaking]
  )

  const sendMessageRef = useRef(sendMessage)
  sendMessageRef.current = sendMessage

  const startMic = useCallback(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SpeechRec) return

    stopSpeaking()
    stopMic()

    const rec = new SpeechRec()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = 'en-US'

    rec.onresult = (event) => {
      let interim = ''
      let finalChunk = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i]
        const text = res[0]?.transcript || ''
        if (res.isFinal) finalChunk += text + ' '
        else interim += text
      }
      setInterimText(interim.trim())
      const cleanFinal = finalChunk.trim()
      if (cleanFinal) {
        setInterimText('')
        stopMic()
        void sendMessageRef.current(cleanFinal)
      }
    }

    rec.onerror = () => {
      stopMic()
      setCallState('idle')
    }

    rec.onend = () => {
      if (micActiveRef.current) {
        micActiveRef.current = false
        setMicActive(false)
        setInterimText('')
        if (!speakingRef.current) setCallState('idle')
      }
    }

    recognitionRef.current = rec
    micActiveRef.current = true
    setMicActive(true)
    setCallState('listening')
    setMood('curious')

    try {
      rec.start()
    } catch {
      stopMic()
      setCallState('idle')
    }
  }, [stopMic, stopSpeaking])

  const closePopup = useCallback(() => {
    stopSpeaking()
    stopMic()
    setCallState('idle')
    setOpen(false)
  }, [stopMic, stopSpeaking])

  const togglePopup = useCallback(() => {
    if (open) {
      closePopup()
      return
    }
    setOpen(true)
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true
      setTimeout(() => {
        if (openRef.current && !mutedRef.current) {
          speakText(GREETING)
        }
      }, 220)
    }
  }, [closePopup, open, speakText])

  // Close cleanly on Escape key
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePopup()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closePopup, open])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking()
      stopMic()
    }
  }, [stopMic, stopSpeaking])

  // Real-time speech level + syllable viseme driver for KasaFaceCanvas
  const getSpeechLevel = useCallback(() => {
    if (!speakingRef.current) return 0
    const t = (performance.now() - speakStartRef.current) / 1000
    return Math.max(
      0,
      Math.min(1, 0.45 + 0.4 * Math.sin(t * 9.2) * Math.cos(t * 3.1))
    )
  }, [])

  const getViseme = useCallback((): VisemeWeights => {
    if (!speakingRef.current) return { pose: 0, intensity: 0 }
    const level = getSpeechLevel()
    if (level < 0.08) return { pose: 0, intensity: 0 }
    const poses = activeWordPosesRef.current
    const elapsedMs = performance.now() - wordStartMsRef.current
    const idx = Math.floor(elapsedMs / 115) % Math.max(1, poses.length)
    return { pose: poses[idx] || 1, intensity: level }
  }, [getSpeechLevel])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim() || callState === 'thinking') return
    const text = draft
    setDraft('')
    void sendMessage(text)
  }

  const statusLabel =
    callState === 'listening'
      ? 'Listening'
      : callState === 'thinking'
        ? 'Thinking'
        : callState === 'speaking'
          ? 'Speaking'
          : 'Ready'

  return (
    <div className="relative">
      {/* Multi-Color Glowing Kasa Button (Top-Right Corner, replaces Dark Mode Icon) */}
      <button
        type="button"
        onClick={togglePopup}
        aria-label={open ? 'Close Kasa AI Assistant' : 'Talk to Kasa AI Assistant'}
        title="Talk to Kasa — KiruLabs AI"
        className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full cursor-pointer focus:outline-none"
      >
        {/* Outer Soft Animated Multi-Color Glow */}
        <span
          aria-hidden="true"
          className="kasa-glow-ring pointer-events-none absolute -inset-1 rounded-full opacity-80 blur-md transition-opacity duration-300 group-hover:opacity-100"
        />
        {/* Crisp Multi-Color Spinning Border Ring */}
        <span
          aria-hidden="true"
          className="kasa-glow-ring pointer-events-none absolute inset-0 rounded-full p-[1.5px]"
        >
          <span className="block h-full w-full rounded-full bg-background" />
        </span>
        {/* Authentic Kasa Brand Emblem */}
        <span className="relative z-10 flex items-center justify-center text-foreground transition-transform duration-300 group-hover:scale-105">
          <KasaEmblem className="h-5 w-5" />
        </span>
      </button>

      {/* Floating Minimal Kasa Popup (Matches KiruLabs Theme) */}
      {open && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label="Kasa — KiruLabs AI Assistant"
          className="fixed top-[4.75rem] right-4 sm:right-6 lg:right-10 z-50 w-[calc(100vw-2rem)] sm:w-[360px] rounded-2xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-reveal-up"
        >
          {/* Minimal Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2 min-w-0">
              <KasaEmblem className="h-5 w-5 text-foreground shrink-0" />
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-sm font-semibold tracking-tight text-foreground">
                  Kasa
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground truncate">
                  KiruLabs AI
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-[10px] font-mono text-muted-foreground">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    callState === 'listening'
                      ? 'bg-emerald-500 animate-pulse'
                      : callState === 'speaking'
                        ? 'bg-purple-500 animate-pulse'
                        : callState === 'thinking'
                          ? 'bg-amber-500 animate-pulse'
                          : 'bg-muted-foreground/60'
                  }`}
                />
                {statusLabel}
              </span>

              <button
                type="button"
                onClick={() => {
                  const next = !muted
                  setMuted(next)
                  if (next) {
                    stopSpeaking()
                    setCallState('idle')
                  }
                }}
                aria-label={muted ? 'Unmute Kasa voice' : 'Mute Kasa voice'}
                className="p-1.5 rounded-full text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <button
                type="button"
                onClick={closePopup}
                aria-label="Close Kasa"
                className="p-1.5 rounded-full text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Live Kasa WebGL2 Portrait Stage */}
          <div className="relative h-40 sm:h-44 w-full border-b border-border overflow-hidden bg-secondary/30">
            <KasaFaceCanvas
              callState={callState}
              mood={mood}
              getViseme={getViseme}
              getSpeechLevel={getSpeechLevel}
            />
          </div>

          {/* Compact Conversation Feed */}
          <div className="max-h-44 overflow-y-auto px-4 py-3 space-y-2.5 text-xs sm:text-[13px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-foreground text-background'
                      : 'border border-border bg-secondary/40 text-foreground'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {interimText && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl px-3.5 py-2 border border-border text-muted-foreground italic">
                  {interimText}...
                </div>
              </div>
            )}

            {callState === 'thinking' && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3.5 py-2 border border-border bg-secondary/40 text-muted-foreground font-mono text-[11px]">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Quick Starter Chips (Only before user asks first question) */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:border-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Talk (Mic) + Type Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3 py-3 border-t border-border bg-background"
          >
            {speechSupported && (
              <button
                type="button"
                onClick={() => {
                  if (micActive) {
                    stopMic()
                    setCallState('idle')
                  } else {
                    startMic()
                  }
                }}
                aria-label={micActive ? 'Stop listening' : 'Speak to Kasa'}
                title={micActive ? 'Stop listening' : 'Press to speak'}
                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                  micActive
                    ? 'border-purple-500 bg-purple-600 text-white shadow-[0_0_16px_rgba(147,51,234,0.5)]'
                    : 'border-border bg-secondary/40 text-foreground hover:border-foreground'
                }`}
              >
                {micActive ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={micActive ? 'Listening...' : 'Ask about KiruLabs...'}
              className="flex-1 min-w-0 h-9 px-3 rounded-full bg-secondary/40 border border-border text-xs sm:text-sm text-foreground placeholder-muted-foreground focus:border-foreground focus:outline-none"
            />

            <button
              type="submit"
              disabled={!draft.trim() || callState === 'thinking'}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background hover:bg-foreground/90 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ArrowUp size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
