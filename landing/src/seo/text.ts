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

function titleCaseFr(s: string): string {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w.length <= 2 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
}

/** Human-readable event title (NFKC, shout-case, trim trailing emoji spam). */
export function displayTitle(raw: string): string {
  let s = raw.normalize('NFKC').trim()
  s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+$/gu, '').trim()
  const letters = [...s.replace(/[^A-Za-zÀ-ÿ]/g, '')]
  if (letters.length > 4) {
    const upper = letters.filter((c) => c === c.toUpperCase() && c !== c.toLowerCase()).length
    if (upper / letters.length > 0.6) s = titleCaseFr(s)
  }
  return s.replace(/\s+/g, ' ').trim()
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

export function formatParisDateShort(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
}

export function formatParisTime(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

export function formatParisDayMonth(iso: string): { day: string; month: string } {
  const d = new Date(iso)
  const parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'short',
  }).formatToParts(d)
  return {
    day: parts.find((p) => p.type === 'day')?.value ?? '',
    month: (parts.find((p) => p.type === 'month')?.value ?? '').replace('.', ''),
  }
}

/** Ce soir / Demain / short date for cards. */
export function formatEventWhenLabel(iso: string, reference = new Date()): string {
  const event = new Date(iso)
  const fmtDay = (d: Date) =>
    new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  const eventDay = fmtDay(event)
  const today = fmtDay(reference)
  const tomorrow = fmtDay(new Date(reference.getTime() + 86400000))
  const time = formatParisTime(iso)
  if (eventDay === today) return `Ce soir · ${time}`
  if (eventDay === tomorrow) return `Demain · ${time}`
  return formatParisDateShort(iso)
}