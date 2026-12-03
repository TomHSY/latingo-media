const PARIS_TZ = 'Europe/Paris'

export const PREVIEW_WINDOW_DAYS = 7
export const PREVIEW_FETCH_LIMIT = 12
export const PREVIEW_DISPLAY_LIMIT = 4

export function getParisDateLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: PARIS_TZ }).format(date)
}

export function startOfParisDay(reference = new Date()): Date {
  return new Date(`${getParisDateLabel(reference)}T00:00:00`)
}

/** This week's events from Paris midnight today, one card per day when possible. */
export function selectWeekPreview<T>(
  events: T[],
  getStart: (event: T) => string,
  options: {
    hasImage?: (event: T) => boolean
    limit?: number
    reference?: Date
  } = {},
): T[] {
  const limit = options.limit ?? PREVIEW_DISPLAY_LIMIT
  const reference = options.reference ?? new Date()
  const hasImage = options.hasImage ?? (() => false)
  const weekStart = startOfParisDay(reference).getTime()
  const weekEnd = weekStart + PREVIEW_WINDOW_DAYS * 86400000

  const dated = events
    .map((event) => ({ event, start: new Date(getStart(event)).getTime() }))
    .filter(({ start }) => !Number.isNaN(start))
    .sort((a, b) => a.start - b.start)

  const inWeek = dated.filter(({ start }) => start >= weekStart && start < weekEnd)
  const pool = inWeek.length > 0 ? inWeek : dated.filter(({ start }) => start >= weekStart)

  const byDay = new Map<string, T[]>()
  for (const { event, start } of pool) {
    const day = getParisDateLabel(new Date(start))
    const list = byDay.get(day) ?? []
    list.push(event)
    byDay.set(day, list)
  }

  for (const list of byDay.values()) {
    list.sort((a, b) => Number(hasImage(b)) - Number(hasImage(a)))
  }

  const picked: T[] = []
  const days = [...byDay.keys()]
  for (const day of days) {
    if (picked.length >= limit) break
    const next = byDay.get(day)!.shift()
    if (next) picked.push(next)
  }
  for (const day of days) {
    const remaining = byDay.get(day)!
    while (picked.length < limit && remaining.length > 0) {
      picked.push(remaining.shift()!)
    }
  }
  return picked
}

function formatParisTime(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: PARIS_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

function formatParisWeekday(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: PARIS_TZ,
    weekday: 'short',
  }).format(date)
}

function formatParisDayMonth(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: PARIS_TZ,
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatEventWhen(isoString: string, reference = new Date()): string {
  const date = new Date(isoString)
  const today = getParisDateLabel(reference)
  const eventDay = getParisDateLabel(date)

  const todayMs = new Date(`${today}T12:00:00`).getTime()
  const eventMs = new Date(`${eventDay}T12:00:00`).getTime()
  const diffDays = Math.round((eventMs - todayMs) / 86400000)

  const time = formatParisTime(date)

  if (diffDays === 0) return `Ce soir · ${time}`
  if (diffDays === 1) return `Demain · ${time}`
  if (diffDays > 1 && diffDays <= 6) {
    return `${formatParisWeekday(date)} ${formatParisDayMonth(date)} · ${time}`
  }

  return `${formatParisWeekday(date)} ${formatParisDayMonth(date)} · ${time}`
}
