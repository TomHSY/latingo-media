import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSeoModel } from '../src/seo/build-model'
import { renderLlmsTxt } from '../src/seo/llms-txt'
import { styleSlugFromDance } from '../src/seo/config'
import { pickDiverseSchools } from '../src/seo/build-model'
import { PREVIEW_FETCH_LIMIT, selectWeekPreview, startOfParisDay, getParisDateLabel } from '../src/utils/event-dates'
import { isFestival } from '../src/utils/event-types'
import type { CatalogClass, CatalogData, CatalogEvent, EventStatus } from '../src/types/catalog'

const __dirname = dirname(fileURLToPath(import.meta.url))
const API_BASE = 'https://api.latingo.fr'
const DATA_DIR = join(__dirname, '../src/data')
const OUTPUT = join(DATA_DIR, 'events.json')
const CATALOG_OUTPUT = join(DATA_DIR, 'catalog.json')
const MANIFEST_OUTPUT = join(DATA_DIR, 'seo-manifest.json')
const CLASSES_PREVIEW_OUTPUT = join(DATA_DIR, 'classes-preview.json')
const LLMS_PUBLIC = join(__dirname, '../public/llms.txt')

const FUTURE_WINDOW_DAYS = 30
/** Festivals are listed farther ahead so annual events get a durable SEO page. */
const FESTIVAL_WINDOW_DAYS = 365
const PAST_MONTH_WINDOWS = 36

const FRENCH_DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'] as const

interface ApiDanceType {
  slug: string
  label_fr: string
}

interface ApiEvent {
  id: string
  title: string
  description?: string | null
  start_datetime: string
  end_datetime?: string | null
  city?: string | null
  latitude?: number | null
  longitude?: number | null
  address?: string | null
  image_url?: string | null
  dance_types?: ApiDanceType[]
  event_type?: string[] | null
  status?: EventStatus
  cancelled_at?: string | null
  cancellation_reason?: string | null
  series_id?: string | null
  organizer_name?: string | null
  metadata?: Record<string, unknown> | null
}

function normalizeEventType(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  const list = raw.map((t) => String(t).trim()).filter(Boolean)
  return list.length > 0 ? list : null
}

function metadataPrice(meta: unknown): string | null {
  if (!meta || typeof meta !== 'object') return null
  const p = (meta as Record<string, unknown>).price
  if (typeof p === 'string' && p.trim()) return p.trim()
  if (typeof p === 'number' && !Number.isNaN(p)) return String(p)
  return null
}

function weekdayLabel(dayOfWeek: number | null | undefined, fallback: string | null): string | null {
  if (typeof dayOfWeek === 'number' && dayOfWeek >= 0 && dayOfWeek <= 6) {
    const base = FRENCH_DAYS[dayOfWeek]
    return base.charAt(0).toUpperCase() + base.slice(1)
  }
  return fallback
}

function loadEnvFromRepoRoot() {
  try {
    const envPath = join(__dirname, '../../.env')
    const content = readFileSync(envPath, 'utf8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) process.env[key] = value
    }
  } catch {
    // .env optional
  }
}

async function getToken(): Promise<string | null> {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return null

  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!res.ok) {
    throw new Error(`Auth failed: ${res.status} ${await res.text()}`)
  }

  const data = (await res.json()) as { access_token: string }
  return data.access_token
}

async function fetchEventsRange(
  dateFrom: string,
  dateTo: string,
  token: string | null,
): Promise<ApiEvent[]> {
  const params = new URLSearchParams({
    date_from: dateFrom,
    date_to: dateTo,
    sort_by: 'date_asc',
    include_past: 'true',
  })

  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}/events?${params}`, { headers })

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${await res.text()}`)
  }

  const data = await res.json()
  return Array.isArray(data) ? data : data.events ?? data.items ?? []
}

async function fetchCatalogEvents(token: string | null, now: Date): Promise<ApiEvent[]> {
  const byId = new Map<string, ApiEvent>()

  const futureFrom = startOfParisDay(now).toISOString()
  const futureTo = new Date(now.getTime() + FUTURE_WINDOW_DAYS * 86400000).toISOString()
  for (const e of await fetchEventsRange(futureFrom, futureTo, token)) {
    byId.set(e.id, e)
  }

  const festivalTo = new Date(now.getTime() + FESTIVAL_WINDOW_DAYS * 86400000).toISOString()
  for (const e of await fetchEventsRange(futureTo, festivalTo, token)) {
    if (isFestival({ eventType: normalizeEventType(e.event_type) })) {
      byId.set(e.id, e)
    }
  }

  let rangeEnd = new Date(now)
  let emptyStreak = 0
  for (let i = 0; i < PAST_MONTH_WINDOWS; i++) {
    const rangeStart = new Date(rangeEnd)
    rangeStart.setUTCMonth(rangeStart.getUTCMonth() - 1)
    const batch = await fetchEventsRange(rangeStart.toISOString(), rangeEnd.toISOString(), token)
    if (batch.length === 0) {
      emptyStreak += 1
      if (emptyStreak >= 4) break
    } else {
      emptyStreak = 0
      for (const e of batch) byId.set(e.id, e)
    }
    rangeEnd = rangeStart
  }

  return [...byId.values()]
}

function classStyleSlugs(item: Record<string, unknown>): string[] {
  const raw = item.dance_type_slug ?? item.dance_type_slugs
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  }
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  }
  const dance = item.dance_type ?? item.dance_types
  if (typeof dance === 'object' && dance && 'slug' in dance) {
    return [String((dance as { slug: string }).slug).toLowerCase()]
  }
  if (Array.isArray(dance) && dance[0] && typeof dance[0] === 'object' && 'slug' in dance[0]) {
    return [String((dance[0] as { slug: string }).slug).toLowerCase()]
  }
  if (typeof item.style === 'string') return [item.style.toLowerCase()]
  return []
}

async function fetchClasses(token: string | null): Promise<{ classes: CatalogClass[]; ok: boolean }> {
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}/classes?limit=500`, { headers })
  if (!res.ok) {
    console.warn(`GET /classes: ${res.status} — skipping class catalog`)
    return { classes: [], ok: false }
  }

  const data = await res.json()
  const items = Array.isArray(data) ? data : data.classes ?? data.items ?? []

  const classes: CatalogClass[] = []
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const baseId = String(item.id ?? item.session_id ?? '')
    const title = String(item.session_name ?? item.title ?? item.name ?? '').trim()
    if (!baseId || !title) continue

    const slugs = classStyleSlugs(item)
    if (slugs.length === 0) continue

    const dayOfWeek = typeof item.day_of_week === 'number' ? item.day_of_week : null
    const scheduleLabel = weekdayLabel(
      dayOfWeek,
      typeof item.weekday_label === 'string'
        ? item.weekday_label
        : typeof item.schedule_label === 'string'
          ? item.schedule_label
          : typeof item.weekday === 'string'
            ? item.weekday
            : typeof item.day_label === 'string'
              ? item.day_label
              : null,
    )

    const schoolName =
      typeof item.school_name === 'string'
        ? item.school_name
        : typeof item.venue_name === 'string'
          ? item.venue_name
          : typeof item.organizer_name === 'string'
            ? item.organizer_name
            : typeof item.actor_name === 'string'
              ? item.actor_name
              : null

    const city = String(item.city ?? '')
    const address = item.address != null ? String(item.address) : null
    const latitude = typeof item.latitude === 'number' ? item.latitude : null
    const longitude = typeof item.longitude === 'number' ? item.longitude : null
    const startTime = typeof item.start_time === 'string' ? item.start_time : null
    const endTime = typeof item.end_time === 'string' ? item.end_time : null
    const durationMinutes = typeof item.duration_minutes === 'number' ? item.duration_minutes : null
    const level = typeof item.level === 'string' ? item.level : null
    const teacher = typeof item.teacher === 'string' ? item.teacher : null
    const locationLabel = typeof item.location_label === 'string' ? item.location_label : null

    for (const styleSlug of slugs) {
      if (!styleSlugFromDance(styleSlug)) continue
      classes.push({
        id: `${baseId}-${styleSlug}`,
        title,
        city,
        address,
        latitude,
        longitude,
        styleSlug,
        scheduleLabel,
        schoolName,
        dayOfWeek,
        startTime,
        endTime,
        durationMinutes,
        level,
        teacher,
        locationLabel,
      })
    }
  }

  return { classes, ok: true }
}

function venueKey(event: ApiEvent): string {
  if (event.latitude != null && event.longitude != null) {
    return `${event.latitude.toFixed(4)},${event.longitude.toFixed(4)}`
  }
  return (event.city ?? 'unknown').toLowerCase()
}

function pickPreviewEvents(events: ApiEvent[], limit = PREVIEW_FETCH_LIMIT): ApiEvent[] {
  return selectWeekPreview(events, (event) => event.start_datetime, {
    hasImage: (event) => Boolean(event.image_url),
    limit,
  })
}

function toCatalogEvent(event: ApiEvent): CatalogEvent {
  const danceTypes = event.dance_types ?? []
  return {
    id: event.id,
    title: event.title,
    description: event.description?.trim() ? event.description.trim() : null,
    startDatetime: event.start_datetime,
    endDatetime: event.end_datetime ?? null,
    city: event.city ?? '',
    address: event.address?.trim() ? event.address.trim() : null,
    latitude: event.latitude ?? null,
    longitude: event.longitude ?? null,
    styleSlugs: danceTypes.map((d) => d.slug),
    styleLabels: danceTypes.map((d) => d.label_fr),
    imageUrl: event.image_url ?? null,
    eventType: normalizeEventType(event.event_type),
    status: event.status === 'cancelled' ? 'cancelled' : 'active',
    cancelledAt: event.cancelled_at ?? null,
    cancellationReason: event.cancellation_reason ?? null,
    price: metadataPrice(event.metadata),
    seriesId: event.series_id ?? null,
    organizerName: event.organizer_name ?? null,
  }
}

async function main() {
  loadEnvFromRepoRoot()

  const now = new Date()
  const fetchedAt = now.toISOString()

  const token = await getToken()
  const allEventsRaw = await fetchCatalogEvents(token, now)
  const catalogEvents = allEventsRaw.map(toCatalogEvent)

  const activeEvents = allEventsRaw.filter((e) => e.status !== 'cancelled')
  const statsHorizon = now.getTime() + FUTURE_WINDOW_DAYS * 86400000
  const futureEvents = activeEvents.filter((e) => {
    const start = new Date(e.start_datetime).getTime()
    const end = new Date(e.end_datetime ?? e.start_datetime).getTime()
    return end >= now.getTime() && start <= statsHorizon
  })

  const venues = new Set(futureEvents.map(venueKey))
  const upcoming = pickPreviewEvents(activeEvents)

  const payload = {
    stats: {
      totalEvents: futureEvents.length,
      totalVenues: venues.size,
    },
    upcoming: upcoming.map((event) => ({
      id: event.id,
      title: event.title,
      startDatetime: event.start_datetime,
      city: event.city ?? '',
      styles: (event.dance_types ?? []).map((d) => d.label_fr),
      imageUrl: event.image_url ?? null,
      eventType: normalizeEventType(event.event_type),
    })),
    fetchedAt,
  }

  const { classes, ok: classesAvailable } = await fetchClasses(token)
  const catalog: CatalogData = {
    fetchedAt,
    events: catalogEvents,
    classes,
    classesAvailable,
  }

  const model = buildSeoModel(catalog, now)

  const diverse = pickDiverseSchools(classes, 3, getParisDateLabel())
  const uniqueSessions = new Set(
    classes.map((c) => c.id.replace(/-(salsa|bachata|kizomba)$/, '')),
  )
  const classesPreview = {
    total: uniqueSessions.size,
    items: diverse.map((c) => ({
      id: c.id,
      title: c.title,
      city: c.city,
      scheduleLabel: c.scheduleLabel,
      schoolName: c.schoolName,
    })),
  }

  mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  writeFileSync(CATALOG_OUTPUT, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8')
  writeFileSync(MANIFEST_OUTPUT, `${JSON.stringify(model.manifest, null, 2)}\n`, 'utf8')
  writeFileSync(CLASSES_PREVIEW_OUTPUT, `${JSON.stringify(classesPreview, null, 2)}\n`, 'utf8')
  writeFileSync(LLMS_PUBLIC, renderLlmsTxt(model.manifest), 'utf8')

  console.log(
    `Wrote ${payload.upcoming.length} preview events (${payload.stats.totalEvents} upcoming in stats), catalog ${catalog.events.length} events (incl. past), ${catalog.classes.length} classes (api classes=${classesAvailable}), ${model.manifest.stylePages.length} style URLs in manifest, public/llms.txt`,
  )
}

main().catch((err) => {
  console.warn('fetch-events skipped:', err.message)
  try {
    readFileSync(OUTPUT, 'utf8')
    console.warn('Using existing events.json')
    process.exit(0)
  } catch {
    console.error('No events.json available')
    process.exit(1)
  }
})