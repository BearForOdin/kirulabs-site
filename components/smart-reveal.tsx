'use client'

import React, { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface SmartRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'right' | 'scale'
}

/**
 * Reliable choreographed entrance reveal that never gets stuck at opacity 0.
 */
export function SmartReveal({
  children,
  className,
  delay = 0,
}: SmartRevealProps) {
  return (
    <div
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: 'both',
      }}
      className={cn('animate-reveal-up', className)}
    >
      {children}
    </div>
  )
}

/**
 * Perfectly centered 2-row value statement for mobile & desktop with word-by-word reveal + rotating pill.
 */
export function AnimatedValueStatement() {
  const phrases = [
    'built for modern businesses.',
    'engineered to launch faster.',
    'designed for error-free scale.',
    'crafted under one studio roof.',
  ]
  const [index, setIndex] = useState(0)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true)
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % phrases.length)
        setAnimating(false)
      }, 240)
    }, 3200)
    return () => clearInterval(interval)
  }, [phrases.length])

  const staticWords = [
    'Software,',
    'web',
    'platforms,',
    'and',
    'smart',
    'hardware',
  ]

  return (
    <div className="max-w-xl mx-auto flex flex-col items-center text-center space-y-2.5 px-2">
      {/* Row 1: Always centered static lead-in */}
      <p className="text-sm sm:text-lg md:text-xl text-muted-foreground leading-relaxed text-center">
        {staticWords.map((word, i) => (
          <span
            key={word}
            style={{
              animationDelay: `${80 + i * 55}ms`,
              animationFillMode: 'both',
            }}
            className="inline-block mr-1.5 last:mr-0 animate-reveal-up"
          >
            {word}
          </span>
        ))}
      </p>

      {/* Row 2: Dedicated centered pill row */}
      <div
        style={{
          animationDelay: '420ms',
          animationFillMode: 'both',
        }}
        className="inline-flex items-center justify-center overflow-hidden px-4 py-1 rounded-full border border-border animate-reveal-up"
      >
        <span
          className={`inline-block text-sm sm:text-base md:text-lg font-semibold text-foreground text-center transition-all duration-250 ${
            animating
              ? 'opacity-0 -translate-y-2 blur-[3px]'
              : 'opacity-100 translate-y-0 blur-0'
          }`}
        >
          {phrases[index]}
        </span>
      </div>
    </div>
  )
}
