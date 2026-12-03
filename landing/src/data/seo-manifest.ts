import live from './seo-manifest.json'
import type { SeoManifest } from '../types/catalog'

export const seoManifest = live as SeoManifest

export function wwwEventPath(eventId: string): string | undefined {
  return seoManifest.eventPaths[eventId]
}

const CITY_SLUGS: Record<string, string> = {
  Anglet: 'anglet',
  Bayonne: 'bayonne',
  Biarritz: 'biarritz',
  Bidart: 'bidart',
  Hossegor: 'hossegor',
  Capbreton: 'capbreton',
  Irun: 'irun',
  'Saint-Sébastien': 'saint-sebastien',
  Dax: 'dax',
  'Mont-de-Marsan': 'mont-de-marsan',
  Pau: 'pau',
  Tarbes: 'tarbes',
}

export function cityLandingPath(cityName: string): string | undefined {
  const slug = CITY_SLUGS[cityName]
  if (!slug) return undefined
  return seoManifest.cityDefaultPath[slug]
}