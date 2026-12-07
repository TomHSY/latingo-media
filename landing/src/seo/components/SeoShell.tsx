import React from 'react'

void React.createElement

import { STYLE_HERO, type DanceStyle } from '../config'

type Props = {
  style: DanceStyle
  cssHref: string
  title: string
  description: string
  canonical: string
  jsonLd: unknown
  children: React.ReactNode
}

export function SeoShell({
  style,
  cssHref,
  title,
  description,
  canonical,
  jsonLd,
  children,
}: Props) {
  const hero = STYLE_HERO[style]

  return (
    <html lang="fr">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" href="/images/favicon-48.png" sizes="48x48" />
        <title>{`${title} — LatinGo`}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <link rel="stylesheet" href={cssHref} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="relative min-h-screen text-primary-text font-sans antialiased">
        <div className="fixed inset-0 -z-10" aria-hidden="true">
          <img src={hero.image} alt="" className="h-full w-full scale-105 object-cover blur-sm" />
          <div className="absolute inset-0 bg-background/40" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-transparent to-background/25" />
        </div>
        {children}
        <script src="/js/seo-download.js" defer />
      </body>
    </html>
  )
}

export function SeoHeader({
  cityName,
  title,
  summary,
  updatedAt,
}: {
  cityName: string
  title: string
  summary?: string
  updatedAt: string
}) {
  return (
    <header className="flex items-start justify-between gap-4 mb-8">
      <div className="min-w-0">
        <p className="text-sm text-secondary-text mb-3">
          <a className="text-hot hover:underline" href="/">
            LatinGo
          </a>
          {' / '}
          <span>{cityName}</span>
        </p>
        <h1 className="text-2xl md:text-4xl font-bold mb-2 text-balance">{title}</h1>
        {summary ? <p className="text-secondary-text text-base md:text-lg mb-1">{summary}</p> : null}
        <p className="text-muted text-sm">Mis à jour le {updatedAt}</p>
      </div>
      <img
        src="/images/brand/logo-couple.png"
        alt="LatinGo"
        className="h-20 sm:h-28 md:h-32 w-auto shrink-0 drop-shadow-md"
      />
    </header>
  )
}
