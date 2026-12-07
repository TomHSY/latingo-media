import type { AssignedEvent } from './build-model'
import type { CatalogClass } from '../types/catalog'
import { placeNameFromAddress } from './place'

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
}

export type SchoolSummary = {
  name: string
  city: string
  address: string | null
}

/** Recurring-looking nights from upcoming events (same title on a weekday). */
export function recurringNights(events: AssignedEvent[], _cityName: string, limit = 8): RecurringNight[] {
  const seen = new Set<string>()
  const out: RecurringNight[] = []
  for (const e of events) {
    const d = new Date(e.startDatetime)
    const wd = WEEKDAY_FR[d.getDay()]
    const key = `${wd}:${e.title.trim().toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    const place = placeNameFromAddress(e.address, e.assignment.listedCity.name)
    out.push({ weekday: wd.charAt(0).toUpperCase() + wd.slice(1), title: e.title.trim(), place })
    if (out.length >= limit) break
  }
  return out
}

export function venueLabels(events: AssignedEvent[], cityName: string, limit = 10): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const e of events) {
    const label = placeNameFromAddress(e.address, cityName)
    const key = label.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(label)
    if (out.length >= limit) break
  }
  return out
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

export const FESTIVAL_COPY =
  'Festivals et séjours SBK du Sud-Ouest : consulte l’app LatinGo pour les dates à venir (Landes, Pays Basque, Béarn).'