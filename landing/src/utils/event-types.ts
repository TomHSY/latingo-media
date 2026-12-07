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

export function soireesBucketHasStages(events: { eventType?: string[] | null }[]): boolean {
  return events.some((e) => {
    const b = eventTypeBucket(e.eventType)
    return b === 'stage' || b === 'combo' || b === 'festival'
  })
}

export function soireesSliceNoun(events: { eventType?: string[] | null }[]): string {
  return soireesBucketHasStages(events) ? 'Soirées et stages' : 'Soirées'
}

export function isStageLikeEvent(event: { eventType?: string[] | null }): boolean {
  const b = eventTypeBucket(event.eventType)
  return b === 'stage' || b === 'combo' || b === 'festival'
}