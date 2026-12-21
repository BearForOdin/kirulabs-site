'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUp, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react'
import { KasaFaceCanvas } from './kasa-face-canvas'
import {
  buildVisemeTimeline,
  extractWordPoses,
  sampleVisemeAt,
  type KasaCallState,
  type KasaMood,
  type MouthPoseId,
  type VisemeKeyframe,
  type VisemeWeights,
  type WordBoundary,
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

const KASA_VOICE = 'en-US-AvaNeural'

const QUICK_PROMPTS = [
  'What does KiruLabs do?',
  'AI Automated Solutions',
  '600 Cedis Website Promo',
]

const GREETING =
  "Hi, I'm Kasa, KiruLabs' AI assistant. Ask me anything about KiruLabs."

/**
 * Picks a strictly female browser voice as fallback if Neural TTS is unavailable.
 */
function pickFemaleBrowserVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  const femalePriority =
    /ava|emma|aria|jenny|sonia|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|libby|maisie|female|google us english|google uk english female/i
  const maleExclude =
    /\b(david|mark|george|daniel|alex|fred|james|richard|ryan|guy|eric|christopher|andrew|brian|male)\b/i

  const preferred = voices.find(
    (v) =>
      /^en/i.test(v.lang) &&
      femalePriority.test(v.name) &&
      !maleExclude.test(v.name)
  )
  if (preferred) return preferred

  const anyNonMaleEn = voices.find(
    (v) => /^en/i.test(v.lang) && !maleExclude.test(v.name)
  )
  return anyNonMaleEn || null
}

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
  const [mounted, setMounted] = useState(false)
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

  // Web Audio + Edge Neural TTS (en-US-AvaNeural) playback & viseme refs
  const audioCtxRef = useRef<AudioContext | null>(null)
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const ttsAnalyserRef = useRef<AnalyserNode | null>(null)
  const ttsTimeDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const ttsFreqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const ttsStartCtxTimeRef = useRef<number>(0)
  const visemeTimelineRef = useRef<VisemeKeyframe[]>([])
  const speakRunIdRef = useRef<number>(0)

  // Browser speechSynthesis fallback refs
  const fallbackSpeakingRef = useRef(false)
  const fallbackSpeakStartRef = useRef(0)
  const fallbackWordPosesRef = useRef<MouthPoseId[]>([1, 2, 1])
  const fallbackWordStartMsRef = useRef(0)
  const cachedVoicesRef = useRef<SpeechSynthesisVoice[]>([])

  // Mic STT refs
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const micActiveRef = useRef(false)
  const hasGreetedRef = useRef(false)
  const listEndRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition))

    // Preload browser voices list so female fallback is always ready
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        cachedVoicesRef.current = window.speechSynthesis.getVoices()
      }
      loadVoices()
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices)
      }
    }
  }, [])

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, interimText, open])

  const ensureAudioContext = useCallback(async () => {
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      audioCtxRef.current = new Ctx()
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {})
    }
    return audioCtxRef.current
  }, [])

  const stopSpeaking = useCallback(() => {
    speakRunIdRef.current += 1
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null
        activeSourceRef.current.stop()
        activeSourceRef.current.disconnect()
      } catch {
        // already stopped
      }
      activeSourceRef.current = null
    }
    visemeTimelineRef.current = []
    fallbackSpeakingRef.current = false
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

  /**
   * Speaks text using Kasa's exact Microsoft Edge Neural female voice (en-US-AvaNeural)
   * with millisecond word-boundary lip-sync, falling back to a strictly female browser voice.
   */
  const speakText = useCallback(
    async (text: string) => {
      const clean = text.trim()
      if (mutedRef.current || !clean) {
        setCallState('idle')
        return
      }

      stopSpeaking()
      const runId = speakRunIdRef.current

      try {
        const ctx = await ensureAudioContext()
        const res = await fetch('/api/kasa/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: clean, voice: KASA_VOICE }),
        })

        if (speakRunIdRef.current !== runId || mutedRef.current || !openRef.current) {
          return
        }
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`)

        const data = (await res.json()) as {
          ok?: boolean
          audioBase64?: string
          boundaries?: WordBoundary[]
        }
        if (!data.ok || !data.audioBase64) {
          throw new Error('Empty TTS audio')
        }

        const binaryStr = atob(data.audioBase64)
        const bytes = new Uint8Array(binaryStr.length)
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i)
        }
        const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0))

        if (speakRunIdRef.current !== runId || mutedRef.current || !openRef.current) {
          return
        }

        const source = ctx.createBufferSource()
        source.buffer = audioBuffer

        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        analyser.smoothingTimeConstant = 0.78

        source.connect(analyser)
        analyser.connect(ctx.destination)

        ttsAnalyserRef.current = analyser
        ttsTimeDataRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize))
        ttsFreqDataRef.current = new Uint8Array(
          new ArrayBuffer(analyser.frequencyBinCount)
        )
        visemeTimelineRef.current = buildVisemeTimeline(data.boundaries || [])
        ttsStartCtxTimeRef.current = ctx.currentTime
        activeSourceRef.current = source

        setCallState('speaking')

        await new Promise<void>((resolve) => {
          source.onended = () => {
            if (activeSourceRef.current === source) {
              activeSourceRef.current = null
              visemeTimelineRef.current = []
            }
            if (speakRunIdRef.current === runId && openRef.current && !micActiveRef.current) {
              setCallState('idle')
            }
            resolve()
          }
          source.start(0)
        })
        return
      } catch {
        // Fallback to strictly-female browser speechSynthesis if Neural TTS fails
        if (
          speakRunIdRef.current !== runId ||
          mutedRef.current ||
          !openRef.current ||
          typeof window === 'undefined' ||
          !('speechSynthesis' in window)
        ) {
          setCallState('idle')
          return
        }

        const utt = new SpeechSynthesisUtterance(clean)
        utt.rate = 1.0
        utt.pitch = 1.08

        const voices =
          cachedVoicesRef.current.length > 0
            ? cachedVoicesRef.current
            : window.speechSynthesis.getVoices()
        const femaleVoice = pickFemaleBrowserVoice(voices)
        if (femaleVoice) utt.voice = femaleVoice

        utt.onstart = () => {
          if (speakRunIdRef.current !== runId) return
          fallbackSpeakingRef.current = true
          fallbackSpeakStartRef.current = performance.now()
          fallbackWordStartMsRef.current = performance.now()
          fallbackWordPosesRef.current = [1, 2, 1]
          setCallState('speaking')
        }

        utt.onboundary = (event) => {
          if (event.name === 'word') {
            const rest = clean.slice(event.charIndex)
            const wordMatch = rest.match(/^[A-Za-z0-9']+/)
            if (wordMatch?.[0]) {
              fallbackWordPosesRef.current = extractWordPoses(wordMatch[0])
              fallbackWordStartMsRef.current = performance.now()
            }
          }
        }

        const finish = () => {
          fallbackSpeakingRef.current = false
          if (speakRunIdRef.current === runId && openRef.current && !micActiveRef.current) {
            setCallState('idle')
          }
        }
        utt.onend = finish
        utt.onerror = finish

        window.speechSynthesis.speak(utt)
      }
    },
    [ensureAudioContext, stopSpeaking]
  )

  const sendMessage = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim()
      if (!clean) return

      await ensureAudioContext().catch(() => {})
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
          "I'm Kasa, KiruLabs' assistant. Ask me about our projects, services, or promos."
        const nextMood = data.mood || 'warm'

        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', content: reply },
        ])
        setMood(nextMood)
        void speakText(reply)
      } catch {
        const fallback =
          "I'm Kasa, KiruLabs' assistant. Please try asking again about KiruLabs' services or projects."
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', content: fallback },
        ])
        setMood('warm')
        void speakText(fallback)
      }
    },
    [ensureAudioContext, speakText, stopMic, stopSpeaking]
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

    void ensureAudioContext().catch(() => {})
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
        if (!activeSourceRef.current && !fallbackSpeakingRef.current) {
          setCallState('idle')
        }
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
  }, [ensureAudioContext, stopMic, stopSpeaking])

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
    // Unlock AudioContext directly inside the user click gesture!
    void ensureAudioContext().catch(() => {})
    setOpen(true)
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true
      setTimeout(() => {
        if (openRef.current && !mutedRef.current) {
          void speakText(GREETING)
        }
      }, 150)
    }
  }, [closePopup, ensureAudioContext, open, speakText])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePopup()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closePopup, open])

  useEffect(() => {
    return () => {
      stopSpeaking()
      stopMic()
      audioCtxRef.current?.close().catch(() => {})
    }
  }, [stopMic, stopSpeaking])

  // Real-time RMS speech metrics from Web Audio AnalyserNode (exact Kasa pipeline)
  const getSpeechMetrics = useCallback(() => {
    if (fallbackSpeakingRef.current) {
      const t = (performance.now() - fallbackSpeakStartRef.current) / 1000
      const level = Math.max(
        0,
        Math.min(1, 0.45 + 0.4 * Math.sin(t * 9.5) * Math.cos(t * 3.1))
      )
      return { level, highFreqRatio: 0.35 + 0.2 * Math.sin(t * 5) }
    }

    const analyser = ttsAnalyserRef.current
    const timeBuf = ttsTimeDataRef.current
    const freq = ttsFreqDataRef.current
    if (!analyser || !timeBuf || !freq || !activeSourceRef.current) {
      return { level: 0, highFreqRatio: 0 }
    }

    analyser.getByteTimeDomainData(timeBuf)
    let sumSq = 0
    for (let i = 0; i < timeBuf.length; i++) {
      const v = (timeBuf[i] - 128) / 128
      sumSq += v * v
    }
    const rms = Math.sqrt(sumSq / timeBuf.length)
    const level = Math.min(1, Math.max(0, (rms - 0.012) * 7.2))

    analyser.getByteFrequencyData(freq)
    let lowMid = 0
    let high = 0
    const midEnd = Math.min(36, freq.length)
    const highEnd = Math.min(96, freq.length)
    for (let i = 2; i < midEnd; i++) lowMid += freq[i]
    for (let i = midEnd; i < highEnd; i++) high += freq[i]
    const highFreqRatio = high / Math.max(1, lowMid + high)

    return { level, highFreqRatio }
  }, [])

  const getSpeechLevel = useCallback(
    () => getSpeechMetrics().level,
    [getSpeechMetrics]
  )

  const getViseme = useCallback((): VisemeWeights => {
    const { level, highFreqRatio } = getSpeechMetrics()
    if (fallbackSpeakingRef.current) {
      if (level < 0.08) return { pose: 0, intensity: 0 }
      const poses = fallbackWordPosesRef.current
      const elapsedMs = performance.now() - fallbackWordStartMsRef.current
      const idx = Math.floor(elapsedMs / 115) % Math.max(1, poses.length)
      return { pose: poses[idx] || 1, intensity: level }
    }

    const ctx = audioCtxRef.current
    const timeMs =
      ctx && activeSourceRef.current
        ? Math.max(0, (ctx.currentTime - ttsStartCtxTimeRef.current) * 1000)
        : 0
    return sampleVisemeAt(visemeTimelineRef.current, timeMs, level, highFreqRatio)
  }, [getSpeechMetrics])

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
        <span
          aria-hidden="true"
          className="kasa-glow-ring pointer-events-none absolute -inset-1 rounded-full opacity-80 blur-md transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="kasa-glow-ring pointer-events-none absolute inset-0 rounded-full p-[1.5px]"
        >
          <span className="block h-full w-full rounded-full bg-background" />
        </span>
        <span className="relative z-10 flex items-center justify-center text-foreground transition-transform duration-300 group-hover:scale-105">
          <KasaEmblem className="h-5 w-5" />
        </span>
      </button>

      {/* Floating Clean Kasa Window — Portaled to document.body so header backdrop-filter never clips mobile */}
      {mounted &&
        open &&
        createPortal(
          <>
            {/* Tap-outside backdrop on smaller screens */}
            <div
              aria-hidden="true"
              onClick={closePopup}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] sm:hidden"
            />

            <div
              ref={popupRef}
              role="dialog"
              aria-label="Kasa — KiruLabs AI Assistant"
              className="fixed inset-x-2 sm:inset-x-auto top-[4.75rem] bottom-2 sm:bottom-auto sm:top-[5.25rem] sm:right-6 lg:right-10 z-[70] flex flex-col sm:w-[400px] md:w-[430px] sm:h-[min(640px,calc(100dvh-6.25rem))] rounded-3xl border border-border/80 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-reveal-up"
            >
              {/* Clean Portrait Stage with Floating Minimal Controls */}
              <div className="relative shrink-0 h-[38%] min-h-[160px] max-h-[260px] sm:max-h-none sm:h-[265px] md:h-[290px] w-full overflow-hidden bg-secondary/25">
                <KasaFaceCanvas
                  callState={callState}
                  mood={mood}
                  getViseme={getViseme}
                  getSpeechLevel={getSpeechLevel}
                />

                {/* Top Floating Overlay Controls (Cleaner, zero heavy header bar) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3.5 pt-3.5">
                  <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-background/80 backdrop-blur-md border border-border/70 px-3 py-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        callState === 'listening'
                          ? 'bg-emerald-500 animate-pulse'
                          : callState === 'speaking'
                            ? 'bg-purple-500 animate-pulse'
                            : callState === 'thinking'
                              ? 'bg-amber-500 animate-pulse'
                              : 'bg-foreground/40'
                      }`}
                    />
                    <span className="text-xs font-semibold tracking-tight text-foreground">
                      Kasa
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {statusLabel}
                    </span>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-1.5">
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
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background/80 backdrop-blur-md border border-border/70 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={closePopup}
                      aria-label="Close Kasa"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background/80 backdrop-blur-md border border-border/70 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* Soft Bottom Blend into Workspace */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent" />
              </div>

              {/* Clean Scrollbar-Free Conversation Workspace */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden no-scrollbar px-4 sm:px-5 pt-2 pb-3 space-y-2.5 text-sm">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-foreground text-background'
                          : 'bg-secondary/55 text-foreground'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {interimText && (
                  <div className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl px-3.5 py-2 bg-secondary/40 text-muted-foreground italic">
                      {interimText}…
                    </div>
                  </div>
                )}

                {callState === 'thinking' && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-3.5 py-2 bg-secondary/55 text-muted-foreground font-mono text-xs">
                      Thinking…
                    </div>
                  </div>
                )}

                <div ref={listEndRef} />
              </div>

              {/* Minimal Starter Chips (Only before user's first question) */}
              {messages.length <= 1 && (
                <div className="shrink-0 px-4 sm:px-5 pb-2.5 flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-full bg-secondary/55 px-3 py-1.5 text-xs text-muted-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Clean Minimal Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="shrink-0 flex items-center gap-2 px-3.5 sm:px-4 pb-3.5 pt-2 bg-background"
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
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all cursor-pointer ${
                      micActive
                        ? 'bg-purple-600 text-white shadow-[0_0_16px_rgba(147,51,234,0.5)]'
                        : 'bg-secondary/70 text-foreground hover:bg-secondary'
                    }`}
                  >
                    {micActive ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                )}

                <input
                  id="kasa-message-input"
                  name="kasaMessage"
                  type="text"
                  autoComplete="off"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={micActive ? 'Listening…' : 'Ask about KiruLabs…'}
                  className="flex-1 min-w-0 h-10 px-4 rounded-full bg-secondary/55 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground/30"
                />

                <button
                  type="submit"
                  disabled={!draft.trim() || callState === 'thinking'}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background hover:bg-foreground/90 disabled:opacity-35 transition-all cursor-pointer"
                >
                  <ArrowUp size={16} />
                </button>
              </form>
            </div>
          </>,
          document.body
        )}
    </div>
  )
}
