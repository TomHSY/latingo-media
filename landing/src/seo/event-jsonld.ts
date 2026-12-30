import type { AssignedEvent } from './build-model'
import { SITE_ORIGIN } from './config'
import { placeNameFromAddress } from './place'
import { publicDescription, schemaDateTime } from './text'
import { eventTypeBucket } from '../utils/event-types'
import { partnerForEvent } from '../partners'

const ES_CITY_SLUGS = new Set(['irun', 'saint-sebastien'])

function addressCountryForCitySlug(slug: string): 'FR' | 'ES' {
  return ES_CITY_SLUGS.has(slug) ? 'ES' : 'FR'
}

function townLabel(event: AssignedEvent): string {
  const { actualTown, listedCity } = event.assignment
  if (actualTown && actualTown !== listedCity.name) {
    return `${actualTown}, près de ${listedCity.name}`
  }
  return listedCity.name
}

function organizerJsonLd(event: AssignedEvent): Record<string, unknown> | undefined {
  const partner = partnerForEvent(event)
  if (partner) {
    return {
      '@type': 'Organization',
      name: event.organizerName || partner.name,
      url: partner.url,
    }
  }
  if (event.organizerName) {
    return { '@type': 'Organization', name: event.organizerName }
  }
  return undefined
}

function eventKeywords(event: AssignedEvent): string | undefined {
  const typeBucket = eventTypeBucket(event.eventType)
  if (typeBucket === 'stage' || typeBucket === 'combo') return 'stage, danse latine'
  if (typeBucket === 'festival') return 'festival, danse latine'
  return undefined
}

function buildOffers(event: AssignedEvent, pageUrl: string): Record<string, unknown> | undefined {
  const raw = event.price?.trim()
  if (!raw) return undefined

  const lower = raw.toLowerCase()
  if (/gratuit|free|0\s*€|€\s*0/.test(lower)) {
    return {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'EUR',
      url: pageUrl,
      availability: 'https://schema.org/InStock',
      isAccessibleForFree: true,
    }
  }

  const numeric = raw.replace(/[^\d,.]/g, '').replace(',', '.')
  if (!numeric) return undefined

  return {
    '@type': 'Offer',
    price: numeric,
    priceCurrency: 'EUR',
    url: pageUrl,
    availability: 'https://schema.org/InStock',
  }
}

/** Schema.org Event JSON-LD for `/evenements/` leaf pages only. */
export function buildEventJsonLd(event: AssignedEvent): Record<string, unknown> {
  const pageUrl = `${SITE_ORIGIN}${event.wwwPath}`
  const description = publicDescription(event.description)
  const town = townLabel(event)
  const locationAddress = event.address?.trim() || undefined
  const placeName = placeNameFromAddress(locationAddress, town)
  const addressCountry = addressCountryForCitySlug(event.assignment.listedCity.slug)

  const eventStatusUrl =
    event.status === 'cancelled'
      ? 'https://schema.org/EventCancelled'
      : 'https://schema.org/EventScheduled'

  const offers = buildOffers(event, pageUrl)
  const keywords = eventKeywords(event)

  const location: Record<string, unknown> = {
    '@type': 'Place',
    name: placeName,
    address: locationAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: locationAddress,
          addressLocality: event.assignment.listedCity.name,
          addressCountry,
        }
      : {
          '@type': 'PostalAddress',
          addressLocality: event.assignment.listedCity.name,
          addressCountry,
        },
  }

  if (event.latitude != null && event.longitude != null) {
    location.geo = {
      '@type': 'GeoCoordinates',
      latitude: event.latitude,
      longitude: event.longitude,
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title.trim(),
    url: pageUrl,
    startDate: schemaDateTime(event.startDatetime),
    ...(event.endDatetime ? { endDate: schemaDateTime(event.endDatetime) } : {}),
    eventStatus: eventStatusUrl,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location,
    description: description || undefined,
    ...(keywords ? { keywords } : {}),
    image: event.imageUrl || undefined,
    ...(offers ? { offers } : {}),
    ...(organizerJsonLd(event) ? { organizer: organizerJsonLd(event) } : {}),
    publisher: {
      '@type': 'Organization',
      name: 'LatinGo',
      url: SITE_ORIGIN,
    },
  }
}

/** Tests / CI guard: Event markup must include Google-required location.address. */
export function assertEventJsonLdValid(ld: Record<string, unknown>): void {
  const location = ld.location as Record<string, unknown> | undefined
  if (!location || typeof location !== 'object') {
    throw new Error('Event JSON-LD missing location')
  }
  const address = location.address
  if (!address || typeof address !== 'object') {
    throw new Error('Event JSON-LD missing location.address')
  }
}

/** ItemList entries must not embed @type Event (use leaf `/evenements/` pages only). */
export function assertItemListElementNotEvents(items: unknown[]): void {
  for (const entry of items) {
    if (!entry || typeof entry !== 'object') continue
    const row = entry as Record<string, unknown>
    if (row['@type'] === 'Event') {
      throw new Error('ItemList must not contain top-level Event items')
    }
    const nested = row.item
    if (nested && typeof nested === 'object' && (nested as Record<string, unknown>)['@type'] === 'Event') {
      throw new Error('ItemList must not nest @type Event (missing location on list pages)')
    }
  }
}