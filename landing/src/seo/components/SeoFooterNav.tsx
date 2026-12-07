import React from 'react'

void React.createElement

import type { SeoNavModel } from '../build-model'
import { DANCE_STYLES, STYLE_LABELS, regionalWeekendPath, type DanceStyle } from '../config'

type Props = {
  style: DanceStyle
  citySlug: string
  cityName: string
  nav: SeoNavModel
}

export function SeoFooterNav({ style, citySlug, cityName, nav }: Props) {
  const otherCities = nav.soireesLinksByStyle[style].filter((c) => c.slug !== citySlug)
  const otherStyles = DANCE_STYLES.filter((s) => s !== style)
  const siblingStyleLinks = otherStyles
    .map((s) => {
      const path = nav.soireesLinksByStyle[s].find((c) => c.slug === citySlug)?.path
      return path ? { style: s, path } : null
    })
    .filter((x): x is { style: DanceStyle; path: string } => x != null)

  if (
    otherCities.length === 0 &&
    siblingStyleLinks.length === 0 &&
    !nav.showRegionalStages &&
    !nav.showRegionalWeekend
  ) {
    return null
  }

  return (
    <footer className="mt-12 pt-8 border-t border-border/60 text-sm">
      {otherCities.length > 0 ? (
        <details className="mb-6 group">
          <summary className="cursor-pointer font-bold text-secondary-text list-none flex items-center gap-2 min-h-[44px]">
            Autres villes ({otherCities.length})
            <span className="text-muted text-xs group-open:hidden">▸</span>
            <span className="text-muted text-xs hidden group-open:inline">▾</span>
          </summary>
          <div className="flex flex-wrap gap-2 mt-2">
            {otherCities.map((c) => (
              <a
                key={c.slug}
                href={c.path}
                className="px-3 py-2 rounded-full border border-border text-secondary-text hover:border-hot hover:text-primary-text min-h-[44px] inline-flex items-center"
              >
                {c.name}
              </a>
            ))}
          </div>
        </details>
      ) : null}

      {siblingStyleLinks.length > 0 ? (
        <p className="text-secondary-text mb-4">
          Aussi :{' '}
          {siblingStyleLinks.map((l, i) => (
            <React.Fragment key={l.style}>
              {i > 0 ? ' · ' : ''}
              <a href={l.path} className="text-hot hover:underline">
                {STYLE_LABELS[l.style]} à {cityName}
              </a>
            </React.Fragment>
          ))}
        </p>
      ) : null}

      <p className="text-muted text-xs">
        {nav.showRegionalStages ? (
          <>
            <a href="/stages/" className="hover:text-hot">
              Stages SBK
            </a>
            {' · '}
          </>
        ) : null}
        {nav.showRegionalWeekend ? (
          <>
            <a href={regionalWeekendPath()} className="hover:text-hot">
              Ce week-end
            </a>
            {' · '}
          </>
        ) : null}
        <a href="/" className="hover:text-hot">
          Accueil LatinGo
        </a>
      </p>
    </footer>
  )
}