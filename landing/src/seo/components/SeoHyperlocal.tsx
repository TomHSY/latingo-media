import React from 'react'

void React.createElement

import type { AssignedEvent } from '../build-model'
import type { CatalogClass } from '../../types/catalog'
import type { DetectedSeries } from '../series'
import { recurringNightsFromSeries, schoolSummaries, venueStats } from '../hyperlocal'

type Props = {
  cityName: string
  hyperlocalPool: AssignedEvent[]
  classes: CatalogClass[]
  citySeries: DetectedSeries[]
}

function PlusInfosLink({ label }: { label: string }) {
  return (
    <a
      href="#"
      data-download
      className="text-hot text-sm font-semibold hover:underline shrink-0"
      aria-label={`Plus d'infos sur ${label}`}
    >
      Plus d&apos;infos
    </a>
  )
}

export function SeoHyperlocalBlocks({ cityName, hyperlocalPool, classes, citySeries }: Props) {
  const nights = recurringNightsFromSeries(citySeries)
  const venues = venueStats(hyperlocalPool, cityName)
  const schools = schoolSummaries(classes)

  return (
    <div className="mt-10 space-y-8 text-sm md:text-base">
      {nights.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Soirées récurrentes autour de {cityName}</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {nights.map((n) => (
              <li
                key={n.seriesPath}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
              >
                <div className="flex flex-wrap gap-x-3 gap-y-1 min-w-0">
                  <span className="text-butter font-semibold min-w-[5rem]">{n.weekday}</span>
                  <a href={n.seriesPath} className="font-medium text-primary-text hover:text-hot">
                    {n.title}
                  </a>
                  <span className="text-secondary-text">
                    {n.place} · {n.cadence}
                  </span>
                </div>
                <PlusInfosLink label={n.title} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {venues.length >= 2 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Lieux où danser à {cityName}</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {venues.map((v) => (
              <li key={`${v.label}:${v.town}`} className="px-4 py-3 flex justify-between gap-4">
                <span>
                  <span className="font-medium">{v.label}</span>
                  <span className="text-secondary-text"> — {v.town}</span>
                  <span className="text-muted text-sm"> · {v.count} soirée{v.count > 1 ? 's' : ''}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {schools.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Écoles et salles ({cityName})</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {schools.map((s) => (
              <li
                key={s.name}
                className="px-4 py-3 flex flex-wrap items-start justify-between gap-2"
              >
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-secondary-text text-sm">
                    {[s.address, s.city].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <PlusInfosLink label={s.name} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}