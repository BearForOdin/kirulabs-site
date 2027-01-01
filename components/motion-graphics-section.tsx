'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Play } from 'lucide-react'

const SAMPLE_VIDEO_ID = 'rEAqr6EQtX8'

const DELIVERABLES = [
  'Social media ads',
  'Product and launch videos',
  'Logo and brand animation',
  'Voice-over and sound design',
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
      className="kl-frame p-3.5 sm:p-4 flex gap-3 text-[11px] font-mono text-muted-foreground"
      style={{ background: 'rgba(14, 18, 56, 0.7)' }}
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
              className="absolute inset-y-0 rounded"
              style={{ left: `${track.left}%`, width: `${track.width}%`, background: 'rgba(91, 231, 212, 0.16)' }}
            />
            {track.keys.map((key) => (
              <span
                key={key}
                className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45"
                style={{ left: `${key}%`, background: 'var(--sun-2)' }}
              />
            ))}
          </div>
        ))}
        {/* Clipped so the sliding wrapper never widens the page */}
        <div className="absolute -inset-y-1 inset-x-0 overflow-hidden pointer-events-none">
          <div className="motion-playhead h-full w-full">
            <div className="h-full w-0.5 rounded-full bg-[var(--sun)]" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Motion graphics service, with a sample ad. */
export function MotionGraphicsSection() {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        <h2 className="kl-h2">Video ads that stop the scroll.</h2>
        <p className="kl-text">
          We script, animate, and deliver motion graphics that show people what your business does in seconds.
        </p>
        <ul className="kl-list sm:grid-cols-2 mt-6 mb-6">
          {DELIVERABLES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <EditTimeline />
        <div className="kl-cta">
          <Link href={`/get-started?idea=${encodeURIComponent('Motion Graphics & Video Ads')}`} className="kl-btn">
            Request a video
          </Link>
        </div>
      </div>

      {/* Sample ad. The YouTube player only loads once the visitor presses play. */}
      <div className="lg:col-span-5">
        <div className="kl-frame aspect-square w-full bg-black">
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
                decoding="async"
                loading="lazy"
                className="absolute inset-0 block h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label="Play the siesie.app ad"
                className="absolute inset-0 z-10 h-full w-full bg-gradient-to-t from-black/45 via-transparent to-transparent cursor-pointer"
              >
                <span className="kl-btn absolute bottom-4 left-4">
                  <Play size={14} className="fill-current" aria-hidden="true" />
                  Play ad
                </span>
              </button>
            </>
          )}
        </div>
        <div className="kl-card__top mt-3">
          <span>Sample work</span>
          <a href="https://siesie.app" target="_blank" rel="noopener noreferrer" className="kl-link">
            Ad for siesie.app
          </a>
        </div>
      </div>
    </div>
  )
}
