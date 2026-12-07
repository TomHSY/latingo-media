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
import { buildVenueStats, type VenueStat } from './venues'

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
  soireeCount: number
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
  venueStats: VenueStat[]
  regionClasses: CatalogClass[]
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
  /** Pure stages only (preview). */
  stageEvents: AssignedEvent[]
  stageTotal: number
  comboEvents: AssignedEvent[]
  comboTotal: number
  festivalEvents: AssignedEvent[]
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

  function styleTier(e: AssignedEvent, style: DanceStyle): number {
    if (e.styles.length === 1 && e.styles[0] === style) return 0
    if (e.styles.length === 2) return 1
    return 2
  }

  function compareSoireeOrder(a: AssignedEvent, b: AssignedEvent, citySlug: string, style: DanceStyle): number {
    const t = styleTier(a, style) - styleTier(b, style)
    if (t !== 0) return t
    const oa = a.assignment.listedCity.slug === citySlug ? 0 : 1
    const ob = b.assignment.listedCity.slug === citySlug ? 0 : 1
    if (oa !== ob) return oa - ob
    return a.startDatetime.localeCompare(b.startDatetime)
  }

  function eventsInHubArea(
    citySlug: string,
    style: DanceStyle,
    pool: AssignedEvent[],
    predicate: (e: AssignedEvent) => boolean,
    sort: 'soiree' | 'date' = 'date',
  ): AssignedEvent[] {
    const hub = cityBySlug(citySlug)
    const byDate = (a: AssignedEvent, b: AssignedEvent) => a.startDatetime.localeCompare(b.startDatetime)
    const match = (e: AssignedEvent) => e.styles.includes(style) && predicate(e)
    const local = pool.filter((e) => e.assignment.listedCity.slug === citySlug && match(e))
    if (!hub) {
      local.sort(sort === 'soiree' ? (a, b) => compareSoireeOrder(a, b, citySlug, style) : byDate)
      return local
    }
    const around = pool.filter((e) => {
      if (!match(e)) return false
      if (e.assignment.listedCity.slug === citySlug) return false
      if (e.latitude == null || e.longitude == null) return false
      return distanceKm(e.latitude, e.longitude, hub.lat, hub.lng) <= AROUND_KM
    })
    const combined = [...local, ...around]
    combined.sort(sort === 'soiree' ? (a, b) => compareSoireeOrder(a, b, citySlug, style) : byDate)
    return combined
  }

  function ownSoireesForHub(citySlug: string, style: DanceStyle, pool = futureListed): AssignedEvent[] {
    return pool
      .filter(
        (e) =>
          e.assignment.listedCity.slug === citySlug &&
          e.styles.includes(style) &&
          isSoireeListing(e),
      )
      .sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))
  }

  function ownPureStagesForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return futureListed
      .filter(
        (e) =>
          e.assignment.listedCity.slug === citySlug &&
          e.styles.includes(style) &&
          isPureStage(e),
      )
      .sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))
  }

  function soireesForHub(citySlug: string, style: DanceStyle, pool = futureListed): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, pool, (e) => isSoireeListing(e), 'soiree')
  }

  function stagesForHub(citySlug: string, style: DanceStyle): AssignedEvent[] {
    return eventsInHubArea(citySlug, style, futureListed, (e) => isPureStage(e), 'soiree')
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

  function ownSoireeCount(citySlug: string, style: DanceStyle): number {
    return ownSoireesForHub(citySlug, style).length
  }

  function bucketHas(style: DanceStyle, city: string, slice: SeoSlice): boolean {
    if (slice === 'soirees') return ownSoireeCount(city, style) >= 1
    if (slice === 'stages') return ownPureStagesForHub(city, style).length >= STAGE_CITY_MIN
    return (classesByBucket.get(`${style}:${city}`) ?? []).length > 0
  }

  function regionClassesNear(citySlug: string): CatalogClass[] {
    const hub = cityBySlug(citySlug)
    if (!hub) return catalog.classes
    return catalog.classes.filter((c) => {
      if (c.latitude != null && c.longitude != null) {
        return distanceKm(c.latitude, c.longitude, hub.lat, hub.lng) <= AROUND_KM + 5
      }
      const row = assignClass(c)
      return row?.citySlug === citySlug
    })
  }

  for (const city of citySlugs) {
    for (const style of DANCE_STYLES) {
      const key = `${style}:${city}`
      const soireeMatches = soireesForHub(city, style)
      const stageMatches = stagesForHub(city, style)
      const festivalMatches = festivalsForHub(city, style)
      const allClasses = classesByBucket.get(key) ?? []
      const soireeTotal = soireeMatches.length
      const ownSoirees = ownSoireeCount(city, style)
      const ownStages = ownPureStagesForHub(city, style)
      const classTotal = allClasses.length
      const hasHub =
        classTotal > 0 || ownSoirees >= 1 || ownStages.length >= STAGE_CITY_MIN || festivalMatches.some((e) => e.assignment.listedCity.slug === city)
      if (!hasHub && soireeTotal === 0 && classTotal === 0) continue

      const listed = cityBySlug(city)
      const cityName = listed?.name ?? city
      const coursPath = classTotal > 0 ? styleSlicePath(style, city, 'cours') : null
      const soireesPath = ownSoirees >= 1 ? styleSlicePath(style, city, 'soirees') : null

      const nearbyCities: NearbyCityLink[] = neighborCities(city).map((c) => {
        const n = ownSoireeCount(c.slug, style)
        return {
          name: c.name,
          slug: c.slug,
          soireesPath: n >= 1 ? styleSlicePath(style, c.slug, 'soirees') : null,
          soireeCount: n,
        }
      })

      const stagesSlicePathValue =
        ownStages.length >= STAGE_CITY_MIN ? styleSlicePath(style, city, 'stages') : null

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
        venueStats: [] as VenueStat[],
        regionClasses: [] as CatalogClass[],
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
        const hyperlocal = hyperlocalPoolForHub(city, style)
        const regionCls = regionClassesNear(city)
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
          hyperlocalPool: hyperlocal,
          soireeTotal,
          stageEvents: stageMatches.slice(0, SOIREE_PREVIEW_CAP),
          stageTotal: stageMatches.length,
          festivalEvents: festivalMatches.slice(0, 3),
          pastSoirees: pastSoireesForHub(city, style),
          hasCombo: hasComboEvents(soireeMatches),
          citySeries: seriesForCity(city, style),
          venueStats: buildVenueStats(hyperlocal, regionCls),
          regionClasses: regionCls,
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'soirees')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'soirees') }),
          ),
          nearbyCities,
          stagesSlicePath: stagesSlicePathValue,
        })
      }

      if (stagesSlicePathValue && ownStages.length >= STAGE_CITY_MIN) {
        slicePages.push({
          kind: 'stages',
          style,
          citySlug: city,
          cityName,
          path: stagesSlicePathValue,
          siblingPath: soireesPath,
          classes: [],
          allClasses: [],
          classTotal: 0,
          ...emptySliceFields,
          soireeTotal: stageMatches.length,
          stageEvents: stageMatches.slice(0, STAGE_PREVIEW_CAP),
          stageTotal: stageMatches.length,
          festivalEvents: festivalMatches.slice(0, 3),
          otherStyles: DANCE_STYLES.filter((s) => s !== style && bucketHas(s, city, 'stages')).map(
            (s) => ({ style: s, path: styleSlicePath(s, city, 'stages') }),
          ),
          nearbyCities,
          stagesSlicePath: stagesSlicePathValue,
        })
      }

      if (classTotal > 0 || ownSoirees >= 1) {
        hubPages.push({
          style,
          citySlug: city,
          cityName,
          path: styleHubPath(style, city),
          coursPath,
          soireesPath,
          classTotal,
          soireeTotal: ownSoirees,
        })
      }
    }
  }

  const byDate = (a: AssignedEvent, b: AssignedEvent) =>
    a.startDatetime.localeCompare(b.startDatetime)
  const hubPureStages = futureListed.filter((e) => isPureStage(e)).sort(byDate)
  const hubComboStages = futureListed
    .filter((e) => eventTypeBucket(e.eventType) === 'combo')
    .sort(byDate)
  const hubFestivalEvents = futureListed.filter((e) => isFestival(e)).sort(byDate)

  const regionalStages: RegionalStagesModel | null =
    hubPureStages.length > 0 || hubComboStages.length > 0 || hubFestivalEvents.length > 0
      ? {
          path: regionalStagesPath(),
          stageEvents: hubPureStages.slice(0, STAGE_PREVIEW_CAP),
          stageTotal: hubPureStages.length,
          comboEvents: hubComboStages.slice(0, STAGE_PREVIEW_CAP),
          comboTotal: hubComboStages.length,
          festivalEvents: hubFestivalEvents.slice(0, STAGE_PREVIEW_CAP),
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