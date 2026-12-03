import eventsData from './events.json'
import fallbackData from './events.fallback.json'
import type { LandingEvent, LandingEventsData } from '../types/events'
import { PREVIEW_DISPLAY_LIMIT, selectWeekPreview } from '../utils/event-dates'

function hasEvents(data: LandingEventsData): boolean {
  return data.stats.totalEvents > 0 && data.upcoming.length > 0
}

const rawEvents: LandingEventsData = hasEvents(eventsData as LandingEventsData)
  ? (eventsData as LandingEventsData)
  : (fallbackData as LandingEventsData)

const now = new Date()
const upcoming = selectWeekPreview(rawEvents.upcoming, (event) => event.startDatetime, {
  hasImage: (event) => Boolean(event.imageUrl),
  limit: PREVIEW_DISPLAY_LIMIT,
  reference: now,
})

export const events: LandingEventsData = {
  ...rawEvents,
  upcoming,
}

export const eventsAreStale =
  rawEvents.upcoming.length > 0 && upcoming.length === 0
