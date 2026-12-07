import type { AssignedEvent } from './build-model'
import { distanceKm, seriesPagePath } from './config'
import { normalizeAddressKey, venueNameFromAddress } from './place'

const STOP_WORDS = new Set([
  'de',
  'du',
  'des',
  'la',
  'le',
  'les',
  'au',
  'aux',
  'a',
  'à',
  'y',
  'et',
  'avec',
  'en',
  'el',
  'los',
  'las',
  'the',
  'une',
  'un',
])

const VENUE_RADIUS_KM = 0.15
const TITLE_SIM_THRESHOLD = 0.6
const MIN_OCCURRENCES = 3
const WEEKDAY_RATIO = 0.6
const MAX_MEDIAN_DAYS = 35

export type SeriesCadence = 'weekly' | 'monthly'

export type DetectedSeries = {
  key: string
  path: string
  title: string
  cityName: string
  citySlug: string
  weekday: number
  cadence: SeriesCadence
  placeLabel: string
  events: AssignedEvent[]
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\d+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .join(' ')
    .trim()
}

function trigrams(s: string): Set<string> {
  const out = new Set<string>()
  const t = `  ${s}  `
  for (let i = 0; i < t.length - 2; i++) out.add(t.slice(i, i + 3))
  return out
}

function diceCoefficient(a: string, b: string): number {
  if (!a || !b) return 0
  if (a === b) return 1
  const ta = trigrams(a)
  const tb = trigrams(b)
  let inter = 0
  for (const x of ta) if (tb.has(x)) inter++
  return (2 * inter) / (ta.size + tb.size)
}

function jaccardTokens(a: string, b: string): number {
  const sa = new Set(a.split(/\s+/).filter(Boolean))
  const sb = new Set(b.split(/\s+/).filter(Boolean))
  if (sa.size === 0 || sb.size === 0) return 0
  let inter = 0
  for (const x of sa) if (sb.has(x)) inter++
  return inter / (sa.size + sb.size - inter)
}

export function titleSimilarity(a: string, b: string): number {
  const na = normalizeTitle(a)
  const nb = normalizeTitle(b)
  if (!na || !nb) return 0
  return Math.max(diceCoefficient(na, nb), jaccardTokens(na, nb))
}

type VenueCluster = {
  id: number
  events: AssignedEvent[]
}

function clusterByVenue(events: AssignedEvent[]): VenueCluster[] {
  const clusters: VenueCluster[] = []
  let nextId = 0

  for (const e of events) {
    let placed = false
    for (const c of clusters) {
      const ref = c.events[0]
      if (
        e.latitude != null &&
        e.longitude != null &&
        ref.latitude != null &&
        ref.longitude != null &&
        distanceKm(e.latitude, e.longitude, ref.latitude, ref.longitude) <= VENUE_RADIUS_KM
      ) {
        c.events.push(e)
        placed = true
        break
      }
      const ek = normalizeAddressKey(e.address)
      const rk = normalizeAddressKey(ref.address)
      if (ek && rk && ek === rk) {
        c.events.push(e)
        placed = true
        break
      }
    }
    if (!placed) {
      clusters.push({ id: nextId++, events: [e] })
    }
  }
  return clusters
}

function unionFindGroups(events: AssignedEvent[]): AssignedEvent[][] {
  const n = events.length
  const parent = events.map((_, i) => i)
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]]
      i = parent[i]
    }
    return i
  }
  const unite = (a: number, b: number) => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent[rb] = ra
  }

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const wi = new Date(events[i].startDatetime).getUTCDay()
      const wj = new Date(events[j].startDatetime).getUTCDay()
      if (wi !== wj) continue
      if (titleSimilarity(events[i].title, events[j].title) >= TITLE_SIM_THRESHOLD) {
        unite(i, j)
      } else if (
        events[i].imageUrl &&
        events[j].imageUrl &&
        events[i].imageUrl === events[j].imageUrl &&
        titleSimilarity(events[i].title, events[j].title) >= 0.45
      ) {
        unite(i, j)
      }
    }
  }

  const buckets = new Map<number, AssignedEvent[]>()
  for (let i = 0; i < n; i++) {
    const r = find(i)
    const list = buckets.get(r) ?? []
    list.push(events[i])
    buckets.set(r, list)
  }
  return [...buckets.values()]
}

function medianIntervalDays(events: AssignedEvent[]): number {
  const sorted = [...events].sort(
    (a, b) => new Date(a.startDatetime).getTime() - new Date(b.startDatetime).getTime(),
  )
  const gaps: number[] = []
  for (let i = 1; i < sorted.length; i++) {
    const d =
      (new Date(sorted[i].startDatetime).getTime() -
        new Date(sorted[i - 1].startDatetime).getTime()) /
      86400000
    if (d > 0 && d < 120) gaps.push(d)
  }
  if (gaps.length === 0) return 999
  gaps.sort((a, b) => a - b)
  const mid = Math.floor(gaps.length / 2)
  return gaps.length % 2 === 0 ? (gaps[mid - 1] + gaps[mid]) / 2 : gaps[mid]
}

function dominantWeekday(events: AssignedEvent[]): { day: number; ratio: number } {
  const counts = [0, 0, 0, 0, 0, 0, 0]
  for (const e of events) counts[new Date(e.startDatetime).getUTCDay()]++
  let best = 0
  let bestN = 0
  for (let d = 0; d < 7; d++) {
    if (counts[d] > bestN) {
      bestN = counts[d]
      best = d
    }
  }
  return { day: best, ratio: bestN / events.length }
}

function validateSeriesGroup(events: AssignedEvent[]): boolean {
  if (events.length < MIN_OCCURRENCES) return false
  const { ratio } = dominantWeekday(events)
  if (ratio < WEEKDAY_RATIO) return false
  const med = medianIntervalDays(events)
  if (med > MAX_MEDIAN_DAYS) return false
  return true
}

function cadenceFromMedian(med: number): SeriesCadence {
  return med <= 10 ? 'weekly' : 'monthly'
}

function slugPart(s: string, maxLen = 40): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
}

function hash4(input: string): string {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).slice(0, 4)
}

function buildSeriesMeta(events: AssignedEvent[]): Omit<DetectedSeries, 'events'> {
  const sorted = [...events].sort((a, b) => a.startDatetime.localeCompare(b.startDatetime))
  const recent = sorted[sorted.length - 1]
  const { day } = dominantWeekday(events)
  const med = medianIntervalDays(events)
  const cadence = cadenceFromMedian(med)
  const cityName = recent.assignment.listedCity.name
  const citySlug = recent.assignment.listedCity.slug
  const place =
    venueNameFromAddress(recent.address, cityName) ?? recent.assignment.actualTown ?? cityName
  const title = recent.title.trim()
  const normTitles = events.map((e) => normalizeTitle(e.title))
  const freq = new Map<string, number>()
  for (const t of normTitles) freq.set(t, (freq.get(t) ?? 0) + 1)
  let bestNorm = ''
  let bestCount = 0
  for (const [t, c] of freq) {
    if (c > bestCount) {
      bestCount = c
      bestNorm = t
    }
  }
  const key = `${citySlug}|${place}|${day}|${bestNorm}`
  const titleSlug = slugPart(title)
  const path = seriesPagePath(citySlug, titleSlug, hash4(key))
  return {
    key,
    path,
    title,
    cityName,
    citySlug,
    weekday: day,
    cadence,
    placeLabel: place,
  }
}

/** Detect recurring series from API series_id or title+venue clustering. */
export function detectEventSeries(events: AssignedEvent[]): DetectedSeries[] {
  const out: DetectedSeries[] = []
  const assignedToDetected = new Set<string>()

  const byApiSeries = new Map<string, AssignedEvent[]>()
  for (const e of events) {
    if (!e.seriesId) continue
    const list = byApiSeries.get(e.seriesId) ?? []
    list.push(e)
    byApiSeries.set(e.seriesId, list)
  }
  for (const [apiId, group] of byApiSeries) {
    if (group.length < 2) continue
    const meta = buildSeriesMeta(group)
    const path = seriesPagePath(meta.citySlug, slugPart(meta.title), hash4(`api:${apiId}`))
    for (const e of group) assignedToDetected.add(e.id)
    out.push({ ...meta, path, key: `api:${apiId}`, events: [...group].sort((a, b) => a.startDatetime.localeCompare(b.startDatetime)) })
  }

  const remaining = events.filter((e) => !assignedToDetected.has(e.id))
  for (const cluster of clusterByVenue(remaining)) {
    if (cluster.events.length < MIN_OCCURRENCES) continue
    for (const group of unionFindGroups(cluster.events)) {
      if (!validateSeriesGroup(group)) continue
      const meta = buildSeriesMeta(group)
      const duplicate = out.some((s) => s.path === meta.path)
      if (duplicate) continue
      out.push({
        ...meta,
        events: [...group].sort((a, b) => a.startDatetime.localeCompare(b.startDatetime)),
      })
      for (const e of group) assignedToDetected.add(e.id)
    }
  }

  return out
}

export function seriesPathByEventId(series: DetectedSeries[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const s of series) {
    for (const e of s.events) map.set(e.id, s.path)
  }
  return map
}