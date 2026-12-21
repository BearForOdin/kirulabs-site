'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Check, Play } from 'lucide-react'

const SAMPLE_VIDEO_ID = 'rEAqr6EQtX8'

const DELIVERABLES = [
  'Social Media Ads',
  'Product & Launch Videos',
  'Logo & Brand Animation',
  'Voice-Over & Sound Design',
]

// Decorative edit timeline: clip position/width and keyframe offsets, in %.
const TRACKS = [
  { label: 'Type', left: 4, width: 46, keys: [4, 22, 50] },
  { label: 'Shapes', left: 26, width: 52, keys: [26, 58, 78] },
  { label: 'Audio', left: 0, width: 96, keys: [40, 96] },
]

function EditTimeline() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-border p-3.5 sm:p-4 flex gap-3 text-[10px] font-mono text-muted-foreground"
    >
      <div className="flex flex-col gap-2 shrink-0">
        {TRACKS.map((track) => (
          <span key={track.label} className="h-4 leading-4">
            {track.label}
          </span>
        ))}
      </div>
      <div className="relative flex-1 flex flex-col gap-2">
        {TRACKS.map((track) => (
          <div key={track.label} className="relative h-4">
            <div
              className="absolute inset-y-0 rounded bg-foreground/10"
              style={{ left: `${track.left}%`, width: `${track.width}%` }}
            />
            {track.keys.map((key) => (
              <span
                key={key}
                className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-foreground"
                style={{ left: `${key}%` }}
              />
            ))}
          </div>
        ))}
        {/* Clipped so the sliding wrapper never widens the page */}
        <div className="absolute -inset-y-1 inset-x-0 overflow-hidden pointer-events-none">
          <div className="motion-playhead h-full w-full">
            <div className="h-full w-0.5 rounded-full bg-[var(--brand-accent)]" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Homepage advertisement for the Motion Graphics service, with a sample ad. */
export function MotionGraphicsSection() {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="macos-card p-5 sm:p-8 md:p-10">
      <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-border">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary border border-border px-3 py-1 text-xs font-mono text-foreground">
          Motion graphics
        </span>
        <span className="text-xs font-mono text-muted-foreground">
          Video ads
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground leading-tight">
            Video ads that stop the scroll.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            We script, animate, and deliver motion graphics that show people what
            your business does in seconds.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-foreground">
            {DELIVERABLES.map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <EditTimeline />

          <div className="pt-1">
            <Link
              href={`/get-started?idea=${encodeURIComponent('Motion Graphics & Video Ads')}`}
              className="block sm:inline-block"
            >
              <Button className="w-full sm:w-auto rounded-full bg-foreground text-background hover:opacity-90 font-medium px-6 min-h-[44px] transition-opacity duration-200">
                Request a video
              </Button>
            </Link>
          </div>
        </div>

        {/* Sample ad. The YouTube player only loads once the visitor presses play. */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative w-full aspect-square overflow-hidden rounded-xl border border-border bg-black">
            {playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${SAMPLE_VIDEO_ID}?autoplay=1&playsinline=1&rel=0`}
                title="siesie.app ad by KiruLabs"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            ) : (
              <>
                <img
                  src="/siesie-promo-short.jpg"
                  alt="siesie.app motion graphics ad thumbnail"
                  width={1080}
                  height={1080}
                  decoding="sync"
                  className="absolute inset-0 block h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label="Play the siesie.app ad"
                  className="group/play absolute inset-0 z-10 h-full w-full bg-gradient-to-t from-black/35 via-transparent to-transparent cursor-pointer"
                >
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white text-black px-4 min-h-[44px] text-sm font-medium shadow-md transition-transform duration-300 group-hover/play:-translate-y-0.5">
                    <Play size={14} className="fill-current" aria-hidden="true" />
                    Play ad
                  </span>
                </button>
              </>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 text-xs font-mono text-muted-foreground">
            <span>Sample work</span>
            <a
              href="https://siesie.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4 hover:opacity-75"
            >
              Ad for siesie.app
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
