import React from 'react'
import Link from 'next/link'

interface IdeaCardProps {
  id: string
  num: number
  title: string
  subtitle: string
  description: string
  category: string
  externalUrl?: string
}

/** The product plate, identical to the cards on the home page. */
export function IdeaCard({ id, num, title, subtitle, description, category, externalUrl }: IdeaCardProps) {
  const isVideo = !!externalUrl && /youtu\.?be/.test(externalUrl)
  return (
    <li className="kl-card kl-card--link h-full">
      <div className="kl-card__top">
        <span className="kl-card__num">{String(num).padStart(2, '0')}</span>
        <span className="kl-card__status">{category}</span>
      </div>
      <h3 className="kl-card__name">{title}</h3>
      <p className="kl-card__line">{subtitle}</p>
      <p className="kl-card__body">{description}</p>
      <div className="kl-card__links">
        {externalUrl && (
          <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="kl-card__cta">
            {isVideo ? 'Watch the demo' : `Visit ${title}`}
          </a>
        )}
        <Link href={`/ideas/${id}`} className="kl-card__more">
          Details
        </Link>
      </div>
    </li>
  )
}
