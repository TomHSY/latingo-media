import React from 'react'

void React.createElement

import { DANCE_STYLES, LISTED_CITIES, STYLE_LABELS, styleSlicePath } from '../config'

export function SeoFooterNav() {
  return (
    <footer className="mt-12 pt-8 border-t border-border/60">
      <h2 className="text-lg font-bold mb-4">Où danser dans le Sud-Ouest</h2>
      <div className="space-y-6 text-sm">
        {DANCE_STYLES.map((style) => (
          <div key={style}>
            <p className="text-butter font-semibold mb-2">{STYLE_LABELS[style]}</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-secondary-text">
              {LISTED_CITIES.map((city) => (
                <li key={city.slug}>
                  <a href={styleSlicePath(style, city.slug, 'soirees')} className="hover:text-hot">
                    {city.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="text-muted text-xs">
          <a href="/stages/" className="hover:text-hot">
            Stages SBK
          </a>
          {' · '}
          <a href="/agenda/ce-week-end/" className="hover:text-hot">
            Ce week-end
          </a>
          {' · '}
          <a href="/" className="hover:text-hot">
            Accueil LatinGo
          </a>
        </p>
      </div>
    </footer>
  )
}