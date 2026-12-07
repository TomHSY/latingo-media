export type EventStatus = 'active' | 'cancelled'

export interface CatalogEvent {
  id: string
  title: string
  description: string | null
  startDatetime: string
  endDatetime: string | null
  city: string
  address: string | null
  latitude: number | null
  longitude: number | null
  styleSlugs: string[]
  styleLabels: string[]
  imageUrl: string | null
  eventType?: string[] | null
  status: EventStatus
  cancelledAt: string | null
  cancellationReason: string | null
  price: string | null
  seriesId: string | null
  organizerName: string | null
}

export interface CatalogClass {
  id: string
  title: string
  city: string
  address: string | null
  latitude: number | null
  longitude: number | null
  styleSlug: string
  scheduleLabel: string | null
  schoolName: string | null
  dayOfWeek: number | null
  startTime: string | null
  endTime: string | null
  durationMinutes: number | null
  level: string | null
  teacher: string | null
  locationLabel: string | null
}

export interface CatalogData {
  fetchedAt: string
  events: CatalogEvent[]
  classes: CatalogClass[]
  classesAvailable: boolean
}

export interface SeoManifest {
  fetchedAt: string
  stylePages: { style: string; citySlug: string; path: string }[]
  cityDefaultPath: Record<string, string>
  eventPaths: Record<string, string>
}