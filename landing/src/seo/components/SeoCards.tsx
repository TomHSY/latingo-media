import React from 'react'

void React.createElement

import type { AssignedEvent } from '../build-model'
import type { CatalogClass } from '../../types/catalog'
import { DANCE_STYLES, STYLE_LABELS, type DanceStyle } from '../config'
import { displayTitle, formatEventWhenLabel, formatParisDayMonth } from '../text'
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
      className={`flex h-full min-h-[11rem] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#1f1a1d]/95 px-4 text-center shadow-lg hover:border-hot/70 transition-colors ${className}`}
    >
      <span className="text-4xl font-bold text-hot leading-none">+{count}</span>
      <span className="mt-3 text-sm font-semibold text-primary-text">{text}</span>
    </a>
  )
}

const STYLE_DOT: Record<string, string> = {
  salsa: 'bg-coral',
  bachata: 'bg-[#FFB830]',
  kizomba: 'bg-purple-400',
}

/** SBK only when all three styles; otherwise list style names (e.g. Salsa · Bachata). */
export function styleLineForEvent(styles: DanceStyle[]): string {
  const ordered = DANCE_STYLES.filter((s) => styles.includes(s))
  if (ordered.length === 0) return 'Soirée'
  if (ordered.length >= 3) return 'SBK'
  return ordered.map((s) => STYLE_LABELS[s]).join(' · ')
}

export function SeoEventCard({
  event,
  town,
  pageStyle,
}: {
  event: AssignedEvent
  town: string
  pageStyle?: (typeof DANCE_STYLES)[number]
}) {
  const { day, month } = formatParisDayMonth(event.startDatetime)
  const when = formatEventWhenLabel(event.startDatetime)
  const title = displayTitle(event.title)
  const primaryStyle = pageStyle && event.styles.includes(pageStyle) ? pageStyle : event.styles[0]
  const dotClass = primaryStyle ? STYLE_DOT[primaryStyle] ?? 'bg-hot' : 'bg-hot'

  return (
    <a
      href={event.wwwPath}
      className="block rounded-2xl border border-border bg-[#1f1a1d]/95 overflow-hidden hover:border-hot/50 transition-colors h-full"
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
          <div className="absolute inset-0 flex items-center justify-center text-muted text-sm">LatinGo</div>
        )}
        <div className="absolute top-2 left-2 rounded-lg bg-background/90 border border-white/10 px-2 py-1 text-center leading-tight shadow">
          <span className="block text-lg font-bold text-primary-text">{day}</span>
          <span className="block text-[10px] uppercase tracking-wide text-butter">{month}</span>
        </div>
      </div>
      <div className="p-3 md:p-4">
        <p className="text-butter text-xs md:text-sm font-semibold">{when}</p>
        <h3 className="font-bold mt-1 text-sm md:text-base leading-snug line-clamp-2">{title}</h3>
        <p className="text-secondary-text text-xs md:text-sm mt-1 line-clamp-1">{town}</p>
        <div className="flex items-center gap-1.5 mt-2">
          <span className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`} aria-hidden />
          <span className="text-xs text-muted">{styleLineForEvent(event.styles)}</span>
        </div>
      </div>
    </a>
  )
}

export function SeoClassCard({ cls }: { cls: CatalogClass }) {
  return (
    <div className="rounded-2xl border border-border bg-[#1f1a1d]/95 overflow-hidden h-full">
      <div className="aspect-[4/3] bg-raised flex items-center justify-center">
        <span className="text-butter font-bold text-lg">Cours</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold leading-snug">{cls.title}</h3>
        {cls.schoolName ? <p className="text-secondary-text text-sm">{cls.schoolName}</p> : null}
        {cls.scheduleLabel ? <p className="text-butter text-sm mt-1">{cls.scheduleLabel}</p> : null}
        {cls.city ? <p className="text-secondary-text text-sm mt-1">{cls.city}</p> : null}
      </div>
    </div>
  )
}