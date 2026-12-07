import { LISTED_CITIES, normalizeCityKey } from './config'

const STREET_PREFIX =
  /^(rue|avenue|av\.?|bd|boulevard|route|chemin|allée|allee|place|impasse|quai|cale|rond[- ]?point|voie|passage|sentier|lotissement|carrefour|square|promenade|rocade|nationale|rn|d\d+)/i

const POSTAL_CITY = /^\d{5}\s+.+$/i

const BANNED_VENUE_KEYS = new Set([
  'france',
  'espagne',
  'españa',
  'espana',
  'spain',
  'pays basque',
  'nouvelle aquitaine',
  'aquitaine',
  ...LISTED_CITIES.map((c) => normalizeCityKey(c.name)),
])

export function looksLikeStreet(segment: string): boolean {
  const s = segment.trim()
  if (!s) return true
  if (/^\d+/.test(s)) return true
  if (POSTAL_CITY.test(s)) return true
  if (STREET_PREFIX.test(s)) return true
  return false
}

export function isBannedVenueName(name: string, townHint?: string): boolean {
  const key = normalizeCityKey(name)
  if (!key || key.length < 2) return true
  if (BANNED_VENUE_KEYS.has(key)) return true
  if (townHint && key === normalizeCityKey(townHint)) return true
  return false
}

/** Best-effort venue label from address; null if only street/postal/city/country. */
export function venueNameFromAddress(
  address: string | null | undefined,
  townHint: string,
): string | null {
  const raw = address?.trim()
  if (!raw) return null

  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean)
  for (const part of parts) {
    if (part.length < 3) continue
    if (looksLikeStreet(part)) continue
    if (isBannedVenueName(part, townHint)) continue
    if (POSTAL_CITY.test(part)) continue
    return part
  }
  return null
}

/** First street-like segment for fallback naming. */
export function streetLabelFromAddress(address: string | null | undefined): string | null {
  const raw = address?.trim()
  if (!raw) return null
  const first = raw.split(',')[0]?.trim()
  if (!first || first.length < 6) return null
  return first
}

/** Label for schema / cards: venue name or city. */
export function placeNameFromAddress(address: string | null | undefined, fallback: string): string {
  return venueNameFromAddress(address, fallback) ?? fallback
}

export function normalizeAddressKey(address: string | null | undefined): string {
  return (address ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}