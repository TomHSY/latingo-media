const URL_RE = /https?:\/\/[^\s]+/gi

export function stripUrls(text: string): string {
  return text.replace(URL_RE, ' ').replace(/\s+/g, ' ').trim()
}

/** Up to two sentences for public web copy */
export function publicDescription(raw: string | null | undefined): string {
  if (!raw?.trim()) return ''
  const clean = stripUrls(raw.trim())
  if (!clean) return ''
  const parts = clean.split(/(?<=[.!?])\s+/)
  if (parts.length <= 2) return clean
  return parts.slice(0, 2).join(' ')
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** ISO 8601 for Schema.org (preserve instant; API uses UTC). */
export function schemaDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toISOString()
}

export function formatParisDateTime(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
}