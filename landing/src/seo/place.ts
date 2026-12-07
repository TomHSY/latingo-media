const STREET_PREFIX =
  /^(rue|avenue|av\.?|bd|boulevard|route|chemin|allée|allee|place|impasse|quai|cale|rond[- ]?point|voie|passage|sentier|lotissement|carrefour|square|promenade|rocade|nationale|rn|d\d+)/i

const POSTAL_CITY = /^\d{5}\s+.+$/i

function looksLikeStreet(segment: string): boolean {
  const s = segment.trim()
  if (!s) return true
  if (/^\d+/.test(s)) return true
  if (POSTAL_CITY.test(s)) return true
  if (STREET_PREFIX.test(s)) return true
  return false
}

/** Best-effort venue label from address; null if only street/postal/city. */
export function venueNameFromAddress(
  address: string | null | undefined,
  cityFallback: string,
): string | null {
  const raw = address?.trim()
  if (!raw) return null

  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean)
  for (const part of parts) {
    if (part.length < 3) continue
    if (looksLikeStreet(part)) continue
    if (part.toLowerCase() === cityFallback.toLowerCase()) continue
    if (POSTAL_CITY.test(part)) continue
    return part
  }
  return null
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