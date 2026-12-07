/** Best-effort venue label from a free-text address (no dedicated venue API field). */
export function placeNameFromAddress(address: string | null | undefined, fallback: string): string {
  const raw = address?.trim()
  if (!raw) return fallback
  const first = raw.split(',')[0]?.trim()
  if (!first || first.length < 3) return fallback
  if (/^\d+/.test(first) && raw.includes(',')) {
    const second = raw.split(',')[1]?.trim()
    if (second && second.length >= 3) return second
  }
  return first
}