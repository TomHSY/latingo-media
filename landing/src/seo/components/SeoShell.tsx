import React from 'react'

void React.createElement

import { SITE_ORIGIN, STYLE_HERO, type DanceStyle } from '../config'

const OG_IMAGE = `${SITE_ORIGIN}/images/og-image.png`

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
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={`${title} — LatinGo`} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:locale" content="fr_FR" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${title} — LatinGo`} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE} />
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
  intro,
  stats,
  updatedAt,
}: {
  cityName: string
  title: string
  /** Answer-first copy for crawlers and readers */
  intro?: string
  /** Short count line */
  stats?: string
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
        {intro ? (
          <p className="text-secondary-text text-base md:text-lg mb-2 leading-relaxed">{intro}</p>
        ) : null}
        {stats ? <p className="text-primary-text text-sm md:text-base mb-1 font-medium">{stats}</p> : null}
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
