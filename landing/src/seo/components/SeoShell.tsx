import React from 'react'

void React.createElement

import { SITE_ORIGIN, STYLE_HERO, type DanceStyle } from '../config'

const OG_IMAGE = `${SITE_ORIGIN}/images/og-image.png`
const QUESTRIAL =
  'https://fonts.googleapis.com/css2?family=Questrial&display=swap'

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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={QUESTRIAL} rel="stylesheet" />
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
      <body className="relative min-h-screen bg-[#171214] text-primary-text font-sans antialiased">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 sm:h-72 -z-10 overflow-hidden" aria-hidden>
          <img src={hero.image} alt="" className="h-full w-full object-cover object-top opacity-70" />
          <div className={`absolute inset-0 ${hero.overlayClass}`} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#171214]/40 to-[#171214]" />
        </div>
        <SeoTopBar />
        {children}
        <script src="/js/seo-download.js" defer />
      </body>
    </html>
  )
}

export function SeoTopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#171214]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <a href="/" className="flex items-center gap-2 min-w-0 min-h-[44px]">
          <img src="/images/pin.png" alt="" className="h-9 w-auto shrink-0" aria-hidden />
          <img
            src="/images/brand/wordmark-gradient.png"
            alt="LatinGo"
            className="h-7 sm:h-8 w-auto max-w-[9rem] object-contain object-left"
          />
        </a>
        <a
          href="#"
          data-download
          className="inline-flex items-center justify-center min-h-[44px] bg-hot text-white font-bold px-5 py-2 rounded-full hover:bg-peach transition-colors text-sm shadow-lg shadow-hot/20 shrink-0"
        >
          Télécharger
        </a>
      </div>
    </header>
  )
}

export function SeoPageHero({
  cityName,
  title,
  intro,
  statPills,
}: {
  cityName: string
  title: string
  intro?: string
  statPills?: string[]
}) {
  return (
    <header className="mb-8 pt-6">
      <p className="text-xs text-muted mb-3">
        <a className="text-hot hover:underline" href="/">
          LatinGo
        </a>
        <span className="text-secondary-text"> / {cityName}</span>
      </p>
      <h1 className="text-2xl md:text-4xl font-bold mb-3 text-balance leading-tight">{title}</h1>
      {intro ? (
        <p className="text-secondary-text text-base md:text-lg mb-4 leading-relaxed max-w-3xl">{intro}</p>
      ) : null}
      {statPills && statPills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {statPills.map((pill) => (
            <span
              key={pill}
              className="text-xs md:text-sm font-semibold px-3 py-1.5 rounded-full bg-white/10 text-primary-text border border-white/10"
            >
              {pill}
            </span>
          ))}
        </div>
      ) : null}
    </header>
  )
}

export function SeoUpdatedFootnote({ updatedAt }: { updatedAt: string }) {
  return (
    <p className="mt-10 text-muted text-xs text-center">Mis à jour le {updatedAt}</p>
  )
}

/** @deprecated Use SeoPageHero — kept for gradual migration */
export function SeoHeader({
  cityName,
  title,
  intro,
  stats,
  updatedAt: _updatedAt,
}: {
  cityName: string
  title: string
  intro?: string
  stats?: string
  updatedAt: string
}) {
  const pills = stats
    ? stats
        .split('·')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined
  return <SeoPageHero cityName={cityName} title={title} intro={intro} statPills={pills} />
}