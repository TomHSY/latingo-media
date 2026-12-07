import type { CatalogClass, CatalogData, CatalogEvent, SeoManifest } from '../types/catalog'
import { soireesBucketHasStages } from '../utils/event-types'
import {
  AROUND_KM,
  assignCity,
  cityBySlug,
  CLASS_PREVIEW_CAP,
  DANCE_STYLES,
  distanceKm,
  eventPagePath,
  SOIREE_PREVIEW_CAP,
  styleHubPath,
  styleSlicePath,
  styleSlugFromDance,
  type CityAssignment,
  type DanceStyle,
  type SeoSlice,
} from './config'

export type AssignedEvent = CatalogEvent & {
  assignment: CityAssignment
  styles: DanceStyle[]
  wwwPath: string
}

export type SlicePageModel = {
  kind: SeoSlice
  style: DanceStyle
  citySlug: string
  cityName: string
  path: string
  siblingPath: string | null
  classes: CatalogClass[]
  classTotal: number
  soirees: AssignedEvent[]
  soireeTotal: number
  /** True when any event in the city/style bucket is typed stage, combo, or festival */
  soireeSliceHasStages: boolean
  otherStyles: { style: DanceStyle; path: string }[]
}

export type HubPageModel = {
  style: DanceStyle
  citySlug: string
  cityName: string
  path: string
  coursPath: string | null
  soireesPath: string | null
  classTotal: number
  soireeTotal: number
}

export type SeoModel = {
  assignedEvents: AssignedEvent[]
  slicePages: SlicePageModel[]
  hubPages: HubPageModel[]
  manifest: SeoManifest
}

/** One class per school, up to `limit`. `seed` shuffles the order (use the Paris date for a daily rotation). */
export function pickDiverseSchools(
  classes: CatalogClass[],
  limit: number,
  seed = '',
): CatalogClass[] {
  const shuffled = [...classes]
  if (seed) {
    let state = 2166136261
    for (let i = 0; i < seed.length; i++) {
      state ^= seed.charCodeAt(i)
      state = Math.imul(state, 16777619)
    }
    const next = () => {
      state = (state + 0x6d2b79f5) | 0
      let t = Math.imul(state ^ (state >>> 15), 1 | state)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1))
      const swap = shuffled[i]
      shuffled[i] = shuffled[j]
      shuffled[j] = swap
    }
  }

  const picked: CatalogClass[] = []
  const seen = new Set<string>()
  for (const cls of shuffled) {
    const school = cls.schoolName?.trim().toLowerCase()
    const key = school || `solo:${cls.id}`
    if (seen.has(key)) continue
    seen.add(key)
    picked.push(cls)
    if (picked.length >= limit) break
  }
  return picked
}

function assignEvent(event: CatalogEvent): AssignedEvent | null {
  const assignment = assignCity(event.city, event.latitude, event.longitude)
  if (!assignment) return null

  const styles = new Set<DanceStyle>()
  for (let i = 0; i < event.styleSlugs.length; i++) {
    const slug = styleSlugFromDance(event.styleSlugs[i], event.styleLabels[i])
    if (slug) styles.add(slug)
  }
  const wwwPath = eventPagePath(event.startDatetime, assignment.listedCity.slug, event.id)
  return { ...event, assignment, styles: [...styles], wwwPath }
}

function assignClass(cls: CatalogClass): { cls: CatalogClass; citySlug: string; style: DanceStyle } | null {
  const assignment = assignCity(cls.city, cls.latitude, cls.longitude)
  if (!assignment) return null
  const style = styleSlugFromDance(cls.styleSlug, cls.styleSlug)
  if (!style) return null
  return { cls, citySlug: assignment.listedCity.slug, style }
}

export function buildSeoModel(catalog: CatalogData, reference = new Date()): SeoModel {
  const assignedEvents = catalog.events
    .map(assignEvent)
    .filter((e): e is AssignedEvent => e !== null)
    .filter((e) => new Date(e.startDatetime).getTime() >= reference.getTime())

  const classesByBucket = new Map<string, CatalogClass[]>()
  for (const raw of catalog.classes) {
    const row = assignClass(raw)
    if (!row) continue
    const key = `${row.style}:${row.citySlug}`
    const list = classesByBucket.get(key) ?? []
    list.push(row.cls)
    classesByBucket.set(key, list)
  }

  const slicePages: SlicePageModel[] = []
  const hubPages: HubPageModel[] = []
  const citySlugsFromClasses = new Set<string>()
  for (const raw of catalog.classes) {
    const row = assignClass(raw)
    if (row) citySlugsFromClasses.add(row.citySlug)
  }

  const citySlugs = new Set([
    ...assignedEvents.map((e) => e.assignment.listedCity.slug),
    ...citySlugsFromClasses,
  ])

  function soireesForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    const hub = cityBySlug(citySlug)
    const byDate = (a: AssignedEvent, b: AssignedEvent) => a.startDatetime.localeCompare(b.startDatetime)
    const local = assignedEvents
      .filter((e) => e.assignment.listedCity.slug === citySlug && e.styles.includes(style))
      .sort(byDate)
    if (!hub) return local
    const around = assignedEvents
      .filter((e) => {
        if (!e.styles.includes(style)) return false
        if (e.assignment.listedCity.slug === citySlug) return false
        if (e.latitude == null || e.longitude == null) return false
        return distanceKm(e.latitude, e.longitude, hub.lat, hub.lng) <= AROUND_KM
      })
      .sort(byDate)
    return [...local, ...around]
  }

  function bucketHas(style: DanceStyle, city: string, slice: SeoSlice): boolean {
    if (slice === 'soirees') return soireesForHub(city, style).length > 0
    return (classesByBucket.get(`${style}:${city}`) ?? []).length > 0
  }

  for (const city of citySlugs) {
    for (const style of DANCE_STYLES) {
      const key = `${style}:${city}`
      const soireeMatches = soireesForHub(city, style)
      const allClasses = classesByBucket.get(key) ?? []
      const soireeTotal = soireeMatches.length
      const classTotal = allClasses.length
      if (soireeTotal === 0 && classTotal === 0) continue

      const listed = cityBySlug(city)
      const cityName = listed?.name ?? city
      const coursPath = classTotal > 0 ? styleSlicePath(style, city, 'cours') : null
      const soireesPath = soireeTotal > 0 ? styleSlicePath(style, city, 'soirees') : null

      if (coursPath) {
        slicePages.push({
          kind: 'cours',
          style,
          citySlug: city,
          cityName,
          path: coursPath,
          siblingPath: soireesPath,
          classes: pickDiverseSchools(allClasses, CLASS_PREVIEW_CAP),
          classTotal,
          soirees: [],
          soireeTotal: 0,
          soireeSliceHasStages: false,
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'cours')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'cours') }),
          ),
        })
      }

      if (soireesPath) {
        slicePages.push({
          kind: 'soirees',
          style,
          citySlug: city,
          cityName,
          path: soireesPath,
          siblingPath: coursPath,
          classes: [],
          classTotal: 0,
          soirees: soireeMatches.slice(0, SOIREE_PREVIEW_CAP),
          soireeTotal,
          soireeSliceHasStages: soireesBucketHasStages(soireeMatches),
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'soirees')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'soirees') }),
          ),
        })
      }

      hubPages.push({
        style,
        citySlug: city,
        cityName,
        path: styleHubPath(style, city),
        coursPath,
        soireesPath,
        classTotal,
        soireeTotal,
      })
    }
  }

  const cityDefaultPath: Record<string, string> = {}
  for (const citySlug of new Set(hubPages.map((p) => p.citySlug))) {
    const preference: DanceStyle[] = ['salsa', 'bachata', 'kizomba']
    const hub =
      preference.map((s) => hubPages.find((p) => p.citySlug === citySlug && p.style === s)).find(Boolean) ??
      hubPages.find((p) => p.citySlug === citySlug)
    if (hub) cityDefaultPath[citySlug] = hub.path
  }

  const eventPaths: Record<string, string> = {}
  for (const e of assignedEvents) {
    eventPaths[e.id] = e.wwwPath
  }

  const manifest: SeoManifest = {
    fetchedAt: catalog.fetchedAt,
    stylePages: [
      ...hubPages.map((p) => ({ style: p.style, citySlug: p.citySlug, path: p.path })),
      ...slicePages.map((p) => ({ style: p.style, citySlug: p.citySlug, path: p.path })),
    ],
    cityDefaultPath,
    eventPaths,
  }

  return { assignedEvents, slicePages, hubPages, manifest }
}