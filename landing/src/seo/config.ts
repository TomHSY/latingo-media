export const DANCE_STYLES = ['salsa', 'bachata', 'kizomba'] as const
export type DanceStyle = (typeof DANCE_STYLES)[number]

export const STYLE_LABELS: Record<DanceStyle, string> = {
  salsa: 'Salsa',
  bachata: 'Bachata',
  kizomba: 'Kizomba',
}

export const LISTED_CITIES = [
  { name: 'Anglet', slug: 'anglet', lat: 43.4856, lng: -1.5034 },
  { name: 'Bayonne', slug: 'bayonne', lat: 43.4929, lng: -1.4748 },
  { name: 'Biarritz', slug: 'biarritz', lat: 43.4832, lng: -1.5586 },
  { name: 'Bidart', slug: 'bidart', lat: 43.437, lng: -1.591 },
  { name: 'Hossegor', slug: 'hossegor', lat: 43.653, lng: -1.397 },
  { name: 'Capbreton', slug: 'capbreton', lat: 43.641, lng: -1.428 },
  { name: 'Irun', slug: 'irun', lat: 43.338, lng: -1.789 },
  { name: 'Saint-Sébastien', slug: 'saint-sebastien', lat: 43.318, lng: -1.981 },
  { name: 'Dax', slug: 'dax', lat: 43.707, lng: -1.053 },
  { name: 'Mont-de-Marsan', slug: 'mont-de-marsan', lat: 43.89, lng: -0.498 },
  { name: 'Pau', slug: 'pau', lat: 43.295, lng: -0.369 },
  { name: 'Tarbes', slug: 'tarbes', lat: 43.234, lng: 0.078 },
] as const

export type ListedCity = (typeof LISTED_CITIES)[number]

export const RADIUS_KM = 10
/** Soirées from neighbouring towns shown on a city page, labelled "autour de". */
export const AROUND_KM = 8
export const SOIREE_PREVIEW_CAP = 3
export const CLASS_PREVIEW_CAP = 6
export const CLASS_DISPLAY_CAP = 80
export const STAGE_CITY_MIN = 3
export const STAGE_PREVIEW_CAP = 12
export const SITE_ORIGIN = 'https://www.latingo.fr'

export const STYLE_HERO: Record<
  DanceStyle,
  { image: string; overlayClass: string }
> = {
  salsa: { image: '/images/dance-club-crowd.png', overlayClass: 'bg-hot/35' },
  bachata: { image: '/images/dance-social-neon.png', overlayClass: 'bg-butter/25' },
  kizomba: { image: '/images/dance-coastal-sunset.png', overlayClass: 'bg-purple-600/30' },
}

const ALIASES: Record<string, string> = {
  donostia: 'Saint-Sébastien',
  'san sebastian': 'Saint-Sébastien',
  'saint sebastien': 'Saint-Sébastien',
  'saint-sebastien': 'Saint-Sébastien',
  'mont de marsan': 'Mont-de-Marsan',
  'mont-de-marsan': 'Mont-de-Marsan',
  'cap breton': 'Capbreton',
  boucau: 'Bayonne',
  guethary: 'Bidart',
  hendaye: 'Irun',
  'saint-lon-les-mines': 'Dax',
  'saint lon les mines': 'Dax',
}

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '')
}

export function normalizeCityKey(raw: string): string {
  return stripDiacritics(raw).trim().toLowerCase().replace(/\s+/g, ' ')
}

export function resolveListedCityName(raw: string): string | null {
  const key = normalizeCityKey(raw)
  if (!key) return null
  const alias = ALIASES[key]
  if (alias) return alias
  for (const city of LISTED_CITIES) {
    if (normalizeCityKey(city.name) === key) return city.name
  }
  return null
}

export function cityBySlug(slug: string): ListedCity | undefined {
  return LISTED_CITIES.find((c) => c.slug === slug)
}

export function cityByName(name: string): ListedCity | undefined {
  const resolved = resolveListedCityName(name)
  if (!resolved) return undefined
  return LISTED_CITIES.find((c) => c.name === resolved)
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * r * Math.asin(Math.sqrt(a))
}

export type CityAssignment = {
  listedCity: ListedCity
  /** Original city string when different from listed hub */
  actualTown: string | null
}

export function assignCity(
  rawCity: string | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined,
): CityAssignment | null {
  const cityRaw = (rawCity ?? '').trim()
  const direct = resolveListedCityName(cityRaw)
  if (direct) {
    const listed = LISTED_CITIES.find((c) => c.name === direct)!
    return { listedCity: listed, actualTown: null }
  }

  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
    return null
  }

  let best: { city: ListedCity; km: number } | null = null
  for (const city of LISTED_CITIES) {
    const km = distanceKm(lat, lng, city.lat, city.lng)
    if (km <= RADIUS_KM && (!best || km < best.km)) {
      best = { city, km }
    }
  }
  if (!best) return null

  const actualTown = cityRaw || null
  return { listedCity: best.city, actualTown }
}

export function styleSlugFromDance(slug: string | undefined, label?: string): DanceStyle | null {
  const s = (slug ?? label ?? '').toLowerCase()
  if (s.includes('salsa')) return 'salsa'
  if (s.includes('bachata')) return 'bachata'
  if (s.includes('kizomba')) return 'kizomba'
  return null
}

export type SeoSlice = 'cours' | 'soirees' | 'stages'

export function styleHubPath(style: DanceStyle, citySlug: string): string {
  return `/${style}/${citySlug}/`
}

export function styleSlicePath(style: DanceStyle, citySlug: string, slice: SeoSlice): string {
  return `/${style}/${citySlug}/${slice}/`
}

export function regionalStagesPath(): string {
  return '/stages/'
}

export function cityWeekendPath(citySlug: string): string {
  return `/${citySlug}/ce-week-end/`
}

export function regionalWeekendPath(): string {
  return '/agenda/ce-week-end/'
}

export function seriesPagePath(citySlug: string, titleSlug: string, hash4: string): string {
  const city = citySlug.replace(/[^a-z0-9-]/g, '')
  const title = titleSlug.replace(/[^a-z0-9-]/g, '').slice(0, 48) || 'serie'
  const h = hash4.replace(/[^a-f0-9]/gi, '').slice(0, 4) || '0000'
  return `/series/${city}-${title}-${h}/`
}

export function neighborCities(citySlug: string, max = 5): ListedCity[] {
  const hub = cityBySlug(citySlug)
  if (!hub) return []
  return LISTED_CITIES.filter((c) => c.slug !== citySlug)
    .map((c) => ({ city: c, km: distanceKm(hub.lat, hub.lng, c.lat, c.lng) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, max)
    .map((x) => x.city)
}

export function eventPagePath(
  startDatetime: string,
  citySlug: string,
  eventId: string,
): string {
  const date = startDatetime.slice(0, 10)
  const id8 = eventId.replace(/-/g, '').slice(0, 8)
  return `/evenements/${date}-${citySlug}-${id8}/`
}