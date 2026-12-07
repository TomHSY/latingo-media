import React from 'react'

void React.createElement

import type { AssignedEvent } from '../build-model'
import type { CatalogClass } from '../../types/catalog'
import { formatParisDateTime } from '../text'
import { styleChipClass } from '../../utils/style-chips'
import { eventTypeChipClass, eventTypeChipLabel } from '../../utils/event-types'

type MysteryProps = {
  count: number
  label: string
  className?: string
}

export function MysteryDownloadCard({ count, label, className = '' }: MysteryProps) {
  if (count <= 0) return null
  const text = `+${count} ${label} dans l'app`
  return (
    <a
      href="#"
      data-download
      className={`flex h-full min-h-[16rem] flex-col items-center justify-center rounded-2xl border border-white/10 bg-background/95 px-4 text-center shadow-lg hover:border-hot/70 transition-colors ${className}`}
    >
      <span className="text-5xl font-bold text-hot leading-none">+{count}</span>
      <span className="mt-3 text-sm font-semibold text-primary-text">{text}</span>
    </a>
  )
}

export function SeoEventCard({ event, town }: { event: AssignedEvent; town: string }) {
  return (
    <a
      href={event.wwwPath}
      className="block rounded-2xl border border-border bg-surface/95 overflow-hidden hover:border-hot/50 transition-colors h-full"
    >
      <div className="aspect-[4/3] bg-raised relative overflow-hidden">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted text-sm">
            LatinGo
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-butter text-sm font-semibold">{formatParisDateTime(event.startDatetime)}</p>
        <h3 className="font-bold mt-1 leading-snug line-clamp-2">{event.title.trim()}</h3>
        <p className="text-secondary-text text-sm mt-1">{town}</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {eventTypeChipLabel(event.eventType) ? (
            <span
              className={`text-xs px-2.5 py-1 rounded-full ${eventTypeChipClass(event.eventType)}`}
            >
              {eventTypeChipLabel(event.eventType)}
            </span>
          ) : null}
          {event.styleLabels.map((label) => (
            <span key={label} className={`text-xs px-2.5 py-1 rounded-full ${styleChipClass(label)}`}>
              {label}
            </span>
          ))}
        </div>
      </div>
    </a>
  )
}

export function SeoClassCard({ cls }: { cls: CatalogClass }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/95 overflow-hidden h-full">
      <div className="aspect-[4/3] bg-raised flex items-center justify-center">
        <span className="text-butter font-bold text-lg">Cours</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold leading-snug">{cls.title}</h3>
        {cls.schoolName ? <p className="text-secondary-text text-sm">{cls.schoolName}</p> : null}
        {cls.scheduleLabel ? (
          <p className="text-butter text-sm mt-1">{cls.scheduleLabel}</p>
        ) : null}
        {cls.city ? <p className="text-secondary-text text-sm mt-1">{cls.city}</p> : null}
        {cls.address ? <p className="text-muted text-sm mt-0.5">{cls.address}</p> : null}
      </div>
    </div>
  )
}