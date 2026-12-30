import React from 'react'

void React.createElement

import type { CatalogClass } from '../../types/catalog'
import { partnerForSchool } from '../../partners'
import { levelLabelFr } from '../intro-copy'

function timeRange(c: CatalogClass): string {
  const start = c.startTime?.slice(0, 5)
  const end = c.endTime?.slice(0, 5)
  if (start && end) return `${start} – ${end}`
  if (start) return start
  return c.scheduleLabel ?? ''
}

const DAY_ORDER = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

function dayKey(c: CatalogClass): string {
  if (c.scheduleLabel) return c.scheduleLabel.toLowerCase()
  if (c.dayOfWeek != null && c.dayOfWeek >= 0 && c.dayOfWeek <= 6) return DAY_ORDER[c.dayOfWeek]
  return 'zzz'
}

type Props = {
  classes: CatalogClass[]
  classTotal: number
}

export function ClassTimetable({ classes, classTotal }: Props) {
  const grouped = new Map<string, CatalogClass[]>()
  for (const c of classes) {
    const key = dayKey(c)
    const list = grouped.get(key) ?? []
    list.push(c)
    grouped.set(key, list)
  }

  const days = [...grouped.keys()].sort((a, b) => {
    const ia = DAY_ORDER.indexOf(a as (typeof DAY_ORDER)[number])
    const ib = DAY_ORDER.indexOf(b as (typeof DAY_ORDER)[number])
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  const remainder = classTotal - classes.length

  return (
    <div className="space-y-6">
      {days.map((day) => (
        <section key={day}>
          <h2 className="text-base font-bold text-butter mb-2 capitalize">{day}</h2>
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {(grouped.get(day) ?? []).map((c) => {
              const schoolPartner = partnerForSchool(c.schoolName)
              return (
              <li key={c.id} className="px-4 py-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{c.title}</p>
                  {c.schoolName ? (
                    <p className="text-butter text-sm mt-0.5">
                      {schoolPartner ? (
                        <a
                          href={schoolPartner.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {c.schoolName}
                        </a>
                      ) : (
                        c.schoolName
                      )}
                    </p>
                  ) : null}
                  <p className="text-secondary-text text-sm mt-1">
                    {[timeRange(c), levelLabelFr(c.level), c.teacher ? `avec ${c.teacher}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p className="text-secondary-text text-sm">
                    {[c.locationLabel, c.address, c.city].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <a
                  href="#"
                  data-download
                  className="text-hot text-sm font-semibold hover:underline shrink-0"
                  aria-label={`Plus d'infos sur ${c.title}`}
                >
                  Plus d&apos;infos
                </a>
              </li>
              )
            })}
          </ul>
        </section>
      ))}
      {remainder > 0 ? (
        <a href="#" data-download className="block text-center font-bold text-hot hover:underline">
          +{remainder} cours dans l&apos;app
        </a>
      ) : null}
    </div>
  )
}