import React from 'react'
import { cn } from '@/lib/utils'

interface MacWindowProps {
  title: string
  matSrc?: string
  matAlt?: string
  matGradient?: string
  headerRight?: React.ReactNode
  children: React.ReactNode
  className?: string
  contentClassName?: string
}

/**
 * Framed macOS-inspired application window seated inside an atmospheric
 * editorial mat (translucent chrome, specular top hairline, concentric radii).
 */
export function MacWindow({
  title,
  matSrc,
  matGradient,
  headerRight,
  children,
  className,
  contentClassName,
}: MacWindowProps) {
  return (
    <div className={cn('macos-mat', className)}>
      {/* Atmospheric painterly backdrop */}
      {matSrc ? (
        <img
          src={matSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              matGradient ||
              'linear-gradient(135deg, #6d5ba3 0%, #8f98ad 55%, #c7bfe6 100%)',
          }}
        />
      )}

      {/* Subtle scrim so window chrome reads cleanly in both light & dark mode */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-black/5 dark:bg-black/25"
      />

      {/* Inner frosted macOS window */}
      <div className="macos-window">
        <div className="macos-titlebar">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-foreground/15 dark:bg-white/20" />
            </div>
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              {title}
            </span>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
        <div className={cn('relative', contentClassName)}>{children}</div>
      </div>
    </div>
  )
}
