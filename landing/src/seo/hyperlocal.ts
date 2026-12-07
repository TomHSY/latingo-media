import type { CatalogClass } from '../types/catalog'
import type { DetectedSeries } from './series'
import { displayTitle, formatParisTime } from './text'

const WEEKDAY_FR = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const

export const WEEKDAY_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'] as const

export type RecurringNight = {
  weekday: string
  weekdayIndex: number
  occurrenceCount: number
  title: string
  place: string
  timeLabel: string
  lastDateLabel: string
  seriesPath: string
}

export type SchoolSummary = {
  name: string
  city: string
  address: string | null
}

export function schoolSummaries(classes: CatalogClass[], limit = 12): SchoolSummary[] {
  const bySchool = new Map<string, SchoolSummary>()
  for (const c of classes) {
    const name = c.schoolName?.trim()
    if (!name) continue
    const key = name.toLowerCase()
    if (!bySchool.has(key)) {
      bySchool.set(key, { name, city: c.city, address: c.address })
    }
  }
  return [...bySchool.values()].slice(0, limit)
}

function median(nums: number[]): number {
  if (nums.length === 0) return 7
  const s = [...nums].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2
}

function isSeriesActive(s: DetectedSeries, reference: Date): boolean {
  const live = s.events.filter((e) => e.status !== 'cancelled')
  if (live.length === 0) return false
  const hasUpcoming = live.some((e) => {
    const end = e.endDatetime ? new Date(e.endDatetime) : new Date(e.startDatetime)
    return end.getTime() >= reference.getTime()
  })
  if (hasUpcoming) return true

  const times = live.map((e) => new Date(e.startDatetime).getTime()).sort((a, b) => a - b)
  const intervals: number[] = []
  for (let i = 1; i < times.length; i++) {
    intervals.push((times[i]! - times[i - 1]!) / 86400000)
  }
  const med = median(intervals)
  const windowDays = Math.max(21, med * 1.5)
  const last = times[times.length - 1]!
  return reference.getTime() - last <= windowDays * 86400000
}

function formatLastDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'short',
  })
    .format(new Date(iso))
    .replace('.', '')
}

export function recurringNightsFromSeries(series: DetectedSeries[], reference = new Date()): RecurringNight[] {
  const out: RecurringNight[] = []
  for (const s of series) {
    if (!isSeriesActive(s, reference)) continue
    const live = s.events.filter((e) => e.status !== 'cancelled')
    const wd = WEEKDAY_FR[s.weekday] ?? 'jour'
    const times = live.map((e) => formatParisTime(e.startDatetime))
    const timeLabel = times[Math.floor(times.length / 2)] ?? ''
    const lastIso = [...live].sort((a, b) => b.startDatetime.localeCompare(a.startDatetime))[0]!.startDatetime
    out.push({
      weekday: wd.charAt(0).toUpperCase() + wd.slice(1),
      weekdayIndex: s.weekday,
      occurrenceCount: live.length,
      title: displayTitle(s.title),
      place: s.placeLabel,
      timeLabel,
      lastDateLabel: formatLastDate(lastIso),
      seriesPath: s.path,
    })
    if (out.length >= 8) break
  }
  return out
}