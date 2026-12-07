export type EventTypeBucket = 'soiree' | 'stage' | 'festival' | 'combo'

export function normalizeEventTypeSlugs(types: string[] | null | undefined): string[] {
  return (types ?? []).map((t) => t.toLowerCase())
}

export function eventTypeBucket(types: string[] | null | undefined): EventTypeBucket {
  const slugs = normalizeEventTypeSlugs(types)
  const hasStage = slugs.some((t) => t === 'stage' || t === 'stages')
  const hasSoiree = slugs.some((t) => t === 'soirée' || t === 'soiree')
  const hasFestival = slugs.some((t) => t === 'festival' || t === 'festivals')
  if (hasFestival) return 'festival'
  if (hasStage && hasSoiree) return 'combo'
  if (hasStage) return 'stage'
  return 'soiree'
}

const CHIP_LABEL: Record<Exclude<EventTypeBucket, 'soiree'>, string> = {
  stage: 'Stage',
  festival: 'Festival',
  combo: 'Soirée + stage',
}

/** Chip label for non-default types only (default soirée is omitted). */
export function eventTypeChipLabel(types: string[] | null | undefined): string | null {
  const bucket = eventTypeBucket(types)
  if (bucket === 'soiree') return null
  return CHIP_LABEL[bucket]
}

export function eventTypeChipClass(types: string[] | null | undefined): string {
  const bucket = eventTypeBucket(types)
  switch (bucket) {
    case 'festival':
      return 'bg-emerald-500/20 text-emerald-300'
    case 'combo':
      return 'bg-sky-500/20 text-sky-300'
    case 'stage':
      return 'bg-butter/20 text-butter'
    default:
      return 'bg-surface border border-border text-secondary-text'
  }
}

/** Soirées grid: soirée, null/unknown, concert, combo — not pure stage or festival. */
export function isSoireeListing(event: { eventType?: string[] | null }): boolean {
  const b = eventTypeBucket(event.eventType)
  return b === 'soiree' || b === 'combo'
}

export function isPureStage(event: { eventType?: string[] | null }): boolean {
  return eventTypeBucket(event.eventType) === 'stage'
}

export function isFestival(event: { eventType?: string[] | null }): boolean {
  return eventTypeBucket(event.eventType) === 'festival'
}

export function hasComboEvents(events: { eventType?: string[] | null }[]): boolean {
  return events.some((e) => eventTypeBucket(e.eventType) === 'combo')
}

/** Regional /stages/ hub: stages + combos + festivals (dated learning events). */
export function isStageHubListing(event: { eventType?: string[] | null }): boolean {
  const b = eventTypeBucket(event.eventType)
  return b === 'stage' || b === 'combo' || b === 'festival'
}

/** @deprecated Use isStageHubListing or isPureStage explicitly. */
export function isStageLikeEvent(event: { eventType?: string[] | null }): boolean {
  return isStageHubListing(event)
}

/** @deprecated Use hasComboEvents */
export function soireesBucketHasStages(events: { eventType?: string[] | null }[]): boolean {
  return hasComboEvents(events)
}

/** @deprecated */
export function soireesSliceNoun(events: { eventType?: string[] | null }[]): string {
  return hasComboEvents(events) ? 'Soirées et stages' : 'Soirées'
}