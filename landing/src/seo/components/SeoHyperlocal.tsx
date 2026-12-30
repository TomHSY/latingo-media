import React from 'react'

void React.createElement

import type { CatalogClass } from '../../types/catalog'
import type { DetectedSeries } from '../series'
import type { VenueStat } from '../venues'
import { recurringNightsFromSeries, schoolSummaries, WEEKDAY_SHORT } from '../hyperlocal'
import { partnerForSchool } from '../../partners'

type Props = {
  cityName: string
  venueStats: VenueStat[]
  classes: CatalogClass[]
  citySeries: DetectedSeries[]
}

function PlusInfosButton({ label }: { label: string }) {
  return (
    <a
      href="#"
      data-download
      className="inline-flex items-center gap-1 text-hot text-sm font-semibold hover:underline shrink-0 min-h-[44px] px-2"
      aria-label={`Plus d'infos sur ${label}`}
    >
      Plus d&apos;infos <span aria-hidden>→</span>
    </a>
  )
}

export function SeoHyperlocalBlocks({ cityName, venueStats, classes, citySeries }: Props) {
  const nights = recurringNightsFromSeries(citySeries)
  const schools = schoolSummaries(classes)
  const activeDays = new Set(nights.map((n) => n.weekdayIndex))

  return (
    <div className="mt-10 space-y-8 text-sm md:text-base">
      {nights.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Soirées récurrentes autour de {cityName}</h2>
          <div className="flex justify-between gap-1 max-w-xs mb-4 text-xs font-bold text-muted">
            {WEEKDAY_SHORT.map((label, i) => (
              <span
                key={`${label}-${i}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  activeDays.has(i) ? 'bg-butter text-background' : 'bg-white/5'
                }`}
              >
                {label}
              </span>
            ))}
          </div>
          <ul className="space-y-2">
            {nights.map((n) => (
              <li
                key={n.seriesPath}
                className="rounded-xl border border-border bg-[#1f1a1d]/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-butter text-sm font-semibold">
                    {n.occurrenceCount} date{n.occurrenceCount > 1 ? 's référencées' : ' référencée'}
                    {n.timeLabel ? ` · ${n.timeLabel}` : ''}
                  </p>
                  <a href={n.seriesPath} className="font-medium text-primary-text hover:text-hot line-clamp-2">
                    {n.title}
                  </a>
                  <p className="text-secondary-text text-sm">
                    {n.place}
                    {n.lastDateLabel ? ` · dernière date : ${n.lastDateLabel}` : ''}
                  </p>
                </div>
                <PlusInfosButton label={n.title} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {venueStats.length >= 2 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Lieux où danser autour de {cityName}</h2>
          <ul className="space-y-2">
            {venueStats.map((v) => (
              <li
                key={`${v.label}:${v.town}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-[#1f1a1d]/80 px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="font-medium">{v.label}</span>
                  <span className="text-secondary-text"> · {v.town}</span>
                </span>
                <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-white/10">
                  {v.count} soirée{v.count > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {schools.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Écoles et salles ({cityName})</h2>
          <ul className="space-y-2">
            {schools.map((s) => {
              const initial = s.name.trim().charAt(0).toUpperCase()
              const partner = partnerForSchool(s.name)
              return (
                <li
                  key={s.name}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-[#1f1a1d]/80 px-4 py-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-butter/20 text-butter font-bold">
                      {initial}
                    </span>
                    <div>
                      {partner ? (
                        <a
                          href={partner.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold hover:text-hot hover:underline"
                        >
                          {s.name}
                        </a>
                      ) : (
                        <p className="font-semibold">{s.name}</p>
                      )}
                      <p className="text-secondary-text text-sm">
                        {[s.address, s.city].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <PlusInfosButton label={s.name} />
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
    </div>
  )
}