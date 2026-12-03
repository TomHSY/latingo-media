import fallback from './classes-preview.fallback.json'
import live from './classes-preview.json'

export type ClassPreviewItem = {
  id: string
  title: string
  city: string
  scheduleLabel: string | null
  schoolName: string | null
}

const source = live.items.length > 0 ? live : fallback

export const classesPreview: ClassPreviewItem[] = source.items
export const classesTotal = source.total
