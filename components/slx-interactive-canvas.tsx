'use client'

import React, { useEffect, useRef } from 'react'

/**
 * Subtle purple floating line constellations canvas — restrained opacity so
 * modern macOS cards remain crisp, legible, and uncluttered.
 */
export function SlxInteractiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let animationFrameId = 0
    let isRunning = !prefersReduced
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const isMobile = width < 768
    const particleCount = isMobile ? 16 : 28
    const maxDist = isMobile ? 120 : 145
    const maxDistSq = maxDist * maxDist

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.3 + 0.7,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
    }))

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')
      const dotColor = isDark
        ? 'rgba(167, 139, 250, 0.28)'
        : 'rgba(109, 40, 217, 0.22)'
      const baseAlpha = isDark ? 0.14 : 0.11

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        if (isRunning) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 0) p.x = width
          else if (p.x > width) p.x = 0
          if (p.y < 0) p.y = height
          else if (p.y > height) p.y = 0
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = dotColor
        ctx.fill()

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / maxDist) * baseAlpha
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = isDark
              ? `rgba(167, 139, 250, ${alpha.toFixed(3)})`
              : `rgba(109, 40, 217, ${alpha.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }
      }
    }

    const render = () => {
      if (!isRunning) return
      drawFrame()
      animationFrameId = requestAnimationFrame(render)
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
      drawFrame()
    }

    const handleVisibilityChange = () => {
      if (prefersReduced) return
      if (document.hidden) {
        isRunning = false
        cancelAnimationFrame(animationFrameId)
      } else if (!isRunning) {
        isRunning = true
        animationFrameId = requestAnimationFrame(render)
      }
    }

    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    drawFrame()
    if (isRunning) {
      animationFrameId = requestAnimationFrame(render)
    }

    return () => {
      isRunning = false
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
