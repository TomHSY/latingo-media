import React from 'react'

void React.createElement

import type { AssignedEvent } from '../build-model'
import type { CatalogClass } from '../../types/catalog'
import { FESTIVAL_COPY, recurringNights, schoolSummaries, venueLabels } from '../hyperlocal'

type Props = {
  cityName: string
  futureSoirees: AssignedEvent[]
  classes: CatalogClass[]
}

export function SeoHyperlocalBlocks({ cityName, futureSoirees, classes }: Props) {
  const nights = recurringNights(futureSoirees, cityName)
  const venues = venueLabels(futureSoirees, cityName)
  const schools = schoolSummaries(classes)

  return (
    <div className="mt-10 space-y-8 text-sm md:text-base">
      {nights.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Soirées récurrentes autour de {cityName}</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {nights.map((n) => (
              <li key={`${n.weekday}:${n.title}`} className="px-4 py-3 flex flex-wrap gap-x-3 gap-y-1">
                <span className="text-butter font-semibold min-w-[5rem]">{n.weekday}</span>
                <span className="font-medium">{n.title}</span>
                <span className="text-secondary-text">{n.place}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {venues.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Lieux où danser à {cityName}</h2>
          <ul className="list-disc list-inside text-secondary-text space-y-1">
            {venues.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {schools.length > 0 ? (
        <section>
          <h2 className="text-lg font-bold mb-3">Écoles et salles ({cityName})</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {schools.map((s) => (
              <li key={s.name} className="px-4 py-3">
                <p className="font-semibold">{s.name}</p>
                <p className="text-secondary-text text-sm">
                  {[s.address, s.city].filter(Boolean).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="text-lg font-bold mb-2">Festivals et séjours</h2>
        <p className="text-secondary-text leading-relaxed">{FESTIVAL_COPY}</p>
      </section>
    </div>
  )
}