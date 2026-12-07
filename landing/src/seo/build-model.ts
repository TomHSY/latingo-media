import type { CatalogClass, CatalogData, CatalogEvent, SeoManifest } from '../types/catalog'
import { eventInWeekendRange, upcomingWeekendRangeParis } from '../utils/event-dates'
import {
  eventTypeBucket,
  hasComboEvents,
  isFestival,
  isPureStage,
  isSoireeListing,
} from '../utils/event-types'
import {
  AROUND_KM,
  assignCity,
  cityBySlug,
  cityWeekendPath,
  CLASS_DISPLAY_CAP,
  CLASS_PREVIEW_CAP,
  DANCE_STYLES,
  distanceKm,
  eventPagePath,
  LISTED_CITIES,
  neighborCities,
  regionalStagesPath,
  regionalWeekendPath,
  SOIREE_PREVIEW_CAP,
  STAGE_CITY_MIN,
  STAGE_PREVIEW_CAP,
  styleHubPath,
  styleSlicePath,
  styleSlugFromDance,
  type CityAssignment,
  type DanceStyle,
  type SeoSlice,
} from './config'
import { detectEventSeries, seriesPathByEventId, type DetectedSeries } from './series'

export type AssignedEvent = CatalogEvent & {
  assignment: CityAssignment
  styles: DanceStyle[]
  wwwPath: string
  isPast: boolean
  seriesWwwPath: string | null
}

export type NearbyCityLink = {
  name: string
  slug: string
  soireesPath: string | null
}

export type SeoNavModel = {
  showRegionalStages: boolean
  showRegionalWeekend: boolean
  soireesLinksByStyle: Record<DanceStyle, { slug: string; name: string; path: string }[]>
}

export type SlicePageModel = {
  kind: SeoSlice
  style: DanceStyle
  citySlug: string
  cityName: string
  path: string
  siblingPath: string | null
  classes: CatalogClass[]
  allClasses: CatalogClass[]
  classTotal: number
  soirees: AssignedEvent[]
  soireePool: AssignedEvent[]
  hyperlocalPool: AssignedEvent[]
  soireeTotal: number
  stageEvents: AssignedEvent[]
  stageTotal: number
  festivalEvents: AssignedEvent[]
  pastSoirees: AssignedEvent[]
  hasCombo: boolean
  citySeries: DetectedSeries[]
  otherStyles: { style: DanceStyle; path: string }[]
  nearbyCities: NearbyCityLink[]
  stagesSlicePath: string | null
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

export type RegionalStagesModel = {
  path: string
  stageEvents: AssignedEvent[]
  festivalEvents: AssignedEvent[]
  stageTotal: number
  festivalTotal: number
}

export type WeekendPageModel = {
  path: string
  cityName: string | null
  citySlug: string | null
  events: AssignedEvent[]
}

export type SeriesPageModel = DetectedSeries & {
  seriesId: string
}

export type SeoModel = {
  assignedEvents: AssignedEvent[]
  slicePages: SlicePageModel[]
  hubPages: HubPageModel[]
  regionalStages: RegionalStagesModel | null
  weekendPages: WeekendPageModel[]
  seriesPages: SeriesPageModel[]
  nav: SeoNavModel
  sitemapLastMod: Record<string, string>
  manifest: SeoManifest
}

const PAST_SOIREE_DAYS = 90
const PAST_SOIREE_CAP = 10
const HYPERLOCAL_POOL_CAP = 80

export function isEventPast(event: CatalogEvent, reference: Date): boolean {
  const endMs = event.endDatetime
    ? new Date(event.endDatetime).getTime()
    : new Date(event.startDatetime).getTime()
  return endMs < reference.getTime()
}

function isUpcomingListing(e: AssignedEvent): boolean {
  return !e.isPast && e.status !== 'cancelled'
}

function sortClasses(a: CatalogClass, b: CatalogClass): number {
  const da = a.dayOfWeek ?? 7
  const db = b.dayOfWeek ?? 7
  if (da !== db) return da - db
  return (a.startTime ?? '').localeCompare(b.startTime ?? '')
}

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

function assignEvent(event: CatalogEvent, reference: Date): AssignedEvent | null {
  const assignment = assignCity(event.city, event.latitude, event.longitude)
  if (!assignment) return null

  const styles = new Set<DanceStyle>()
  for (let i = 0; i < event.styleSlugs.length; i++) {
    const slug = styleSlugFromDance(event.styleSlugs[i], event.styleLabels[i])
    if (slug) styles.add(slug)
  }
  const wwwPath = eventPagePath(event.startDatetime, assignment.listedCity.slug, event.id)
  return {
    ...event,
    assignment,
    styles: [...styles],
    wwwPath,
    isPast: isEventPast(event, reference),
    seriesWwwPath: null,
  }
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
    .map((e) => assignEvent(e, reference))
    .filter((e): e is AssignedEvent => e !== null)

  const detectedSeries = detectEventSeries(assignedEvents)
  const pathByEvent = seriesPathByEventId(detectedSeries)
  for (const e of assignedEvents) {
    const p = pathByEvent.get(e.id)
    if (p) e.seriesWwwPath = p
  }

  const seriesPages: SeriesPageModel[] = detectedSeries.map((s) => ({
    ...s,
    seriesId: s.key,
  }))

  const futureListed = assignedEvents.filter(isUpcomingListing)
  const pastCutoff = reference.getTime() - PAST_SOIREE_DAYS * 86400000

  const classesByBucket = new Map<string, CatalogClass[]>()
  for (const raw of catalog.classes) {
    const row = assignClass(raw)
    if (!row) continue
    const key = `${row.style}:${row.citySlug}`
    const list = classesByBucket.get(key) ?? []
    list.push(row.cls)
    classesByBucket.set(key, list)
  }
  for (const list of classesByBucket.values()) {
    list.sort(sortClasses)
  }

  const slicePages: SlicePageModel[] = []
  const hubPages: HubPageModel[] = []
  const citySlugsFromClasses = new Set<string>()
  for (const raw of catalog.classes) {
    const row = assignClass(raw)
    if (row) citySlugsFromClasses.add(row.citySlug)
  }

  const citySlugs = new Set([
    ...futureListed.map((e) => e.assignment.listedCity.slug),
    ...assignedEvents.map((e) => e.assignment.listedCity.slug),
    ...citySlugsFromClasses,
  ])

  function eventsInHubArea(
    citySlug: string,
    style: DanceStyle,
    pool: AssignedEvent[],
    predicate: (e: AssignedEvent) => boolean,
  ): AssignedEvent[] {
    const hub = cityBySlug(citySlug)
    const byDate = (a: AssignedEvent, b: AssignedEvent) => a.startDatetime.localeCompare(b.startDatetime)
    const match = (e: AssignedEvent) => e.styles.includes(style) && predicate(e)
    const local = pool.filter((e) => e.assignment.listedCity.slug === citySlug && match(e)).sort(byDate)
    if (!hub) return local
    const around = pool
      .filter((e) => {
        if (!match(e)) return false
        if (e.assignment.listedCity.slug === citySlug) return false
        if (e.latitude == null || e.longitude == null) return false
        return distanceKm(e.latitude, e.longitude, hub.lat, hub.lng) <= AROUND_KM
      })
      .sort(byDate)
    return [...local, ...around]
  }

  function soireesForHub(citySlug: string, style: DanceStyle, pool = futureListed): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, pool, (e) => isSoireeListing(e))
  }

  function stagesForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, futureListed, (e) => isPureStage(e))
  }

  function festivalsForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, futureListed, (e) => isFestival(e))
  }

  function pastSoireesForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, assignedEvents, (e) => {
      if (!isSoireeListing(e)) return false
      if (e.status === 'cancelled') return false
      if (!e.isPast) return false
      const t = new Date(e.startDatetime).getTime()
      return t >= pastCutoff
    })
      .sort((a, b) => b.startDatetime.localeCompare(a.startDatetime))
      .slice(0, PAST_SOIREE_CAP)
  }

  function hyperlocalPoolForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, assignedEvents, (e) => {
      if (e.status === 'cancelled') return false
      return isSoireeListing(e)
    }).slice(0, HYPERLOCAL_POOL_CAP)
  }

  function seriesForCity(citySlug: string, style: DanceStyle): DetectedSeries[] {
    return detectedSeries.filter((s) => {
      const hasStyle = s.events.some((e) => e.styles.includes(style))
      if (!hasStyle) return false
      const hub = cityBySlug(citySlug)
      return s.events.some((e) => {
        if (e.assignment.listedCity.slug === citySlug) return true
        if (!hub || e.latitude == null || e.longitude == null) return false
        return distanceKm(e.latitude, e.longitude, hub.lat, hub.lng) <= AROUND_KM
      })
    })
  }

  function bucketHas(style: DanceStyle, city: string, slice: SeoSlice): boolean {
    if (slice === 'soirees') return soireesForHub(city, style).length > 0
    if (slice === 'stages') return stagesForHub(city, style).length >= STAGE_CITY_MIN
    return (classesByBucket.get(`${style}:${city}`) ?? []).length > 0
  }

  for (const city of citySlugs) {
    for (const style of DANCE_STYLES) {
      const key = `${style}:${city}`
      const soireeMatches = soireesForHub(city, style)
      const stageMatches = stagesForHub(city, style)
      const festivalMatches = festivalsForHub(city, style)
      const allClasses = classesByBucket.get(key) ?? []
      const soireeTotal = soireeMatches.length
      const classTotal = allClasses.length
      if (
        soireeTotal === 0 &&
        classTotal === 0 &&
        stageMatches.length < STAGE_CITY_MIN &&
        festivalMatches.length === 0
      ) {
        continue
      }

      const listed = cityBySlug(city)
      const cityName = listed?.name ?? city
      const coursPath = classTotal > 0 ? styleSlicePath(style, city, 'cours') : null
      const soireesPath = soireeTotal > 0 ? styleSlicePath(style, city, 'soirees') : null

      const nearbyCities: NearbyCityLink[] = neighborCities(city).map((c) => ({
        name: c.name,
        slug: c.slug,
        soireesPath:
          soireesForHub(c.slug, style).length > 0 ? styleSlicePath(style, c.slug, 'soirees') : null,
      }))

      const stagesSlicePathValue =
        stageMatches.length >= STAGE_CITY_MIN ? styleSlicePath(style, city, 'stages') : null

      const emptySliceFields = {
        soirees: [] as AssignedEvent[],
        soireePool: [] as AssignedEvent[],
        hyperlocalPool: [] as AssignedEvent[],
        soireeTotal: 0,
        stageEvents: [] as AssignedEvent[],
        stageTotal: 0,
        festivalEvents: [] as AssignedEvent[],
        pastSoirees: [] as AssignedEvent[],
        hasCombo: false,
        citySeries: [] as DetectedSeries[],
        stagesSlicePath: null as string | null,
      }

      if (coursPath) {
        slicePages.push({
          kind: 'cours',
          style,
          citySlug: city,
          cityName,
          path: coursPath,
          siblingPath: soireesPath,
          classes: pickDiverseSchools(allClasses, CLASS_PREVIEW_CAP),
          allClasses: allClasses.slice(0, CLASS_DISPLAY_CAP),
          classTotal,
          ...emptySliceFields,
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'cours')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'cours') }),
          ),
          nearbyCities,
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
          allClasses: [],
          classTotal: 0,
          soirees: soireeMatches.slice(0, SOIREE_PREVIEW_CAP),
          soireePool: soireeMatches.slice(0, 40),
          hyperlocalPool: hyperlocalPoolForHub(city, style),
          soireeTotal,
          stageEvents: stageMatches.slice(0, SOIREE_PREVIEW_CAP),
          stageTotal: stageMatches.length,
          festivalEvents: festivalMatches.slice(0, 3),
          pastSoirees: pastSoireesForHub(city, style),
          hasCombo: hasComboEvents(soireeMatches),
          citySeries: seriesForCity(city, style),
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'soirees')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'soirees') }),
          ),
          nearbyCities,
          stagesSlicePath: stagesSlicePathValue,
        })
      }

      if (stageMatches.length >= STAGE_CITY_MIN) {
        slicePages.push({
          kind: 'stages',
          style,
          citySlug: city,
          cityName,
          path: stagesSlicePathValue!,
          siblingPath: soireesPath,
          classes: [],
          allClasses: [],
          classTotal: 0,
          soirees: [],
          soireePool: [],
          hyperlocalPool: [],
          soireeTotal: stageMatches.length,
          stageEvents: stageMatches.slice(0, STAGE_PREVIEW_CAP),
          stageTotal: stageMatches.length,
          festivalEvents: festivalMatches.slice(0, 3),
          pastSoirees: [],
          hasCombo: false,
          citySeries: [],
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'stages')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'stages') }),
          ),
          nearbyCities,
          stagesSlicePath: stagesSlicePathValue,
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

  const hubStageEvents = futureListed
    .filter((e) => {
      const b = eventTypeBucket(e.eventType)
      return b === 'stage' || b === 'combo'
    })
    .sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))
  const hubFestivalEvents = futureListed
    .filter((e) => isFestival(e))
    .sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))

  const regionalStages: RegionalStagesModel | null =
    hubStageEvents.length > 0 || hubFestivalEvents.length > 0
      ? {
          path: regionalStagesPath(),
          stageEvents: hubStageEvents.slice(0, STAGE_PREVIEW_CAP),
          festivalEvents: hubFestivalEvents.slice(0, STAGE_PREVIEW_CAP),
          stageTotal: hubStageEvents.length,
          festivalTotal: hubFestivalEvents.length,
        }
      : null

  const weekendRange = upcomingWeekendRangeParis(reference)
  const weekendEvents = futureListed
    .filter((e) => eventInWeekendRange(e.startDatetime, weekendRange))
    .sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))

  const weekendPages: WeekendPageModel[] = []
  if (weekendEvents.length > 0) {
    weekendPages.push({
      path: regionalWeekendPath(),
      cityName: null,
      citySlug: null,
      events: weekendEvents.slice(0, 24),
    })
    for (const city of LISTED_CITIES) {
      const local = weekendEvents.filter((e) => e.assignment.listedCity.slug === city.slug)
      if (local.length === 0) continue
      weekendPages.push({
        path: cityWeekendPath(city.slug),
        cityName: city.name,
        citySlug: city.slug,
        events: local.slice(0, 16),
      })
    }
  }

  const soireesLinksByStyle: SeoNavModel['soireesLinksByStyle'] = {
    salsa: [],
    bachata: [],
    kizomba: [],
  }
  for (const style of DANCE_STYLES) {
    const seen = new Set<string>()
    for (const p of slicePages) {
      if (p.kind !== 'soirees' || p.style !== style) continue
      if (seen.has(p.citySlug)) continue
      seen.add(p.citySlug)
      soireesLinksByStyle[style].push({
        slug: p.citySlug,
        name: p.cityName,
        path: p.path,
      })
    }
  }

  const nav: SeoNavModel = {
    showRegionalStages: regionalStages != null,
    showRegionalWeekend: weekendPages.length > 0,
    soireesLinksByStyle,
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

  const sitemapLastMod: Record<string, string> = { '/': catalog.fetchedAt.slice(0, 10) }
  for (const e of assignedEvents) {
    sitemapLastMod[e.wwwPath] = e.startDatetime.slice(0, 10)
  }

  return {
    assignedEvents,
    slicePages,
    hubPages,
    regionalStages,
    weekendPages,
    seriesPages,
    nav,
    sitemapLastMod,
    manifest,
  }
}