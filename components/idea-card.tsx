'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

interface IdeaCardProps {
  id: string | number
  title: string
  subtitle?: string
  description: string
  category?: string
  externalUrl?: string
  externalLabel?: string
  icon: React.ReactNode
}

export function IdeaCard({
  id,
  title,
  category,
  description,
  externalUrl,
  externalLabel,
  icon,
}: IdeaCardProps) {
  return (
    <article className="macos-card macos-card-interactive group flex flex-col justify-between h-full p-6 sm:p-7">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center text-foreground">
            {icon}
          </div>
          {category && (
            <span className="text-xs text-muted-foreground font-medium">
              {category}
            </span>
          )}
        </div>

        <h3 className="text-xl font-semibold text-foreground tracking-[-0.02em]">
          {title}
        </h3>

        <p className="text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
      </div>

      <div className="pt-5 mt-6 border-t border-border flex items-center justify-between gap-3">
        <Link
          href={`/ideas/${id}`}
          className="inline-flex items-center min-h-[44px] text-sm font-medium text-foreground hover:opacity-75 transition-opacity"
        >
          <span>View details</span>
        </Link>

        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3.5 min-h-[36px] text-xs font-medium text-foreground hover:bg-foreground hover:text-background transition-colors duration-200"
          >
            <span>
              {externalLabel || externalUrl.replace(/^https?:\/\/(www\.)?/, '')}
            </span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}
