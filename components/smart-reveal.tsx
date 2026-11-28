'use client'

import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface SmartRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'right' | 'scale'
}

/**
 * Scroll-triggered choreographed reveal with blur-to-sharp + spring physics.
 */
export function SmartReveal({
  children,
  className,
  delay = 0,
  direction = 'up',
}: SmartRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.08 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const hiddenTransform =
    direction === 'up'
      ? 'translate3d(0, 26px, 0) scale(0.985)'
      : direction === 'left'
      ? 'translate3d(-26px, 0, 0) scale(0.985)'
      : direction === 'right'
      ? 'translate3d(26px, 0, 0) scale(0.985)'
      : 'translate3d(0, 12px, 0) scale(0.94)'

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        opacity: visible ? 1 : 0,
        filter: visible ? 'blur(0px)' : 'blur(6px)',
        transitionProperty: 'transform, opacity, filter',
        transitionDuration: '750ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'transform, opacity, filter',
      }}
      className={cn(className)}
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
  const [mounted, setMounted] = useState(false)
  const [index, setIndex] = useState(0)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    const interval = setInterval(() => {
      setAnimating(true)
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % phrases.length)
        setAnimating(false)
      }, 240)
    }, 3200)
    return () => {
      cancelAnimationFrame(timer)
      clearInterval(interval)
    }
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
              transitionDelay: `${120 + i * 60}ms`,
              transform: mounted
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 12px, 0)',
              opacity: mounted ? 1 : 0,
              filter: mounted ? 'blur(0px)' : 'blur(4px)',
              transitionProperty: 'transform, opacity, filter',
              transitionDuration: '600ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="inline-block mr-1.5 last:mr-0"
          >
            {word}
          </span>
        ))}
      </p>

      {/* Row 2: Dedicated centered pill row so it never pushes "hardware" to the left on narrow screens */}
      <div
        style={{
          transitionDelay: '480ms',
          transform: mounted
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(0, 12px, 0)',
          opacity: mounted ? 1 : 0,
          transitionProperty: 'transform, opacity',
          transitionDuration: '600ms',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="inline-flex items-center justify-center overflow-hidden px-4 py-1 rounded-full border border-border"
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
