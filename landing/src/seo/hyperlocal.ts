import type { AssignedEvent } from './build-model'
import type { CatalogClass } from '../types/catalog'
import type { DetectedSeries } from './series'
import { venueNameFromAddress } from './place'

const WEEKDAY_FR = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const

export type RecurringNight = {
  weekday: string
  title: string
  place: string
  cadence: string
  seriesPath: string
}

export type VenueStat = {
  label: string
  town: string
  count: number
}

export type SchoolSummary = {
  name: string
  city: string
  address: string | null
}

export function recurringNightsFromSeries(series: DetectedSeries[], reference = new Date()): RecurringNight[] {
  const out: RecurringNight[] = []
  for (const s of series) {
    const hasUpcoming = s.events.some((e) => {
      if (e.status === 'cancelled') return false
      const end = e.endDatetime ? new Date(e.endDatetime) : new Date(e.startDatetime)
      return end.getTime() >= reference.getTime()
    })
    if (!hasUpcoming) continue
    const wd = WEEKDAY_FR[s.weekday] ?? 'jour'
    const cadence = s.cadence === 'weekly' ? 'chaque semaine' : 'chaque mois'
    out.push({
      weekday: wd.charAt(0).toUpperCase() + wd.slice(1),
      title: s.title,
      place: s.placeLabel,
      cadence,
      seriesPath: s.path,
    })
    if (out.length >= 8) break
  }
  return out
}

export function venueStats(events: AssignedEvent[], cityName: string, limit = 10): VenueStat[] {
  const counts = new Map<string, { label: string; town: string; n: number }>()
  for (const e of events) {
    const venue = venueNameFromAddress(e.address, cityName)
    if (!venue) continue
    const town = e.assignment.actualTown ?? e.assignment.listedCity.name
    const key = `${venue.toLowerCase()}|${town.toLowerCase()}`
    const prev = counts.get(key)
    if (prev) prev.n += 1
    else counts.set(key, { label: venue, town, n: 1 })
  }
  return [...counts.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map((v) => ({ label: v.label, town: v.town, count: v.n }))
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