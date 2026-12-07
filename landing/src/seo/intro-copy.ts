import type { SlicePageModel } from './build-model'
import { STYLE_LABELS, type DanceStyle } from './config'
import {
  coursIntroCopy,
  soireesIntroCopy,
  stagesIntroCopy,
} from './intro-data'

export { coursIntroCopy, soireesIntroCopy, stagesIntroCopy } from './intro-data'

const LEVEL_MAP: Record<string, string> = {
  debutant: 'Débutant',
  débutant: 'Débutant',
  beginner: 'Débutant',
  intermediaire: 'Intermédiaire',
  intermédiaire: 'Intermédiaire',
  intermediate: 'Intermédiaire',
  avance: 'Avancé',
  avancé: 'Avancé',
  advanced: 'Avancé',
  tous: 'Tous niveaux',
  open: 'Tous niveaux',
}

export function levelLabelFr(level: string | null | undefined): string | null {
  if (!level?.trim()) return null
  const key = level.trim().toLowerCase()
  return LEVEL_MAP[key] ?? level.trim()
}

export function stylePageSummary(
  classTotal: number,
  soireeTotal: number,
  hasCombo?: boolean,
): string {
  const pills: string[] = []
  if (soireeTotal > 0) pills.push(`${soireeTotal} soirée${soireeTotal > 1 ? 's' : ''}`)
  if (classTotal > 0) pills.push(`${classTotal} cours`)
  if (pills.length === 0) return ''
  const base = pills.join(' · ') + ' · 30 jours'
  return hasCombo ? `${base} · soirées SBK` : base
}

export function metaDescriptionFromIntro(intro: string): string {
  const trimmed = intro.trim()
  if (trimmed.length <= 155) return trimmed
  return `${trimmed.slice(0, 152).trimEnd()}…`
}

export function slicePageIntro(page: SlicePageModel): string {
  if (page.kind === 'cours') {
    return coursIntroCopy({ style: page.style, cityName: page.cityName, classTotal: page.classTotal })
  }
  if (page.kind === 'stages') {
    return stagesIntroCopy({ style: page.style, cityName: page.cityName, stageTotal: page.stageTotal })
  }
  return soireesIntroCopy({
    style: page.style,
    cityName: page.cityName,
    soireeTotal: page.soireeTotal,
    soirees: page.soirees,
    venueStats: page.venueStats,
    citySeries: page.citySeries,
  })
}

export function hubPageIntro(style: DanceStyle, cityName: string): string {
  const label = STYLE_LABELS[style].toLowerCase()
  return `Cours et soirées ${label} à ${cityName} : aperçu LatinGo sur 30 jours (hors adresses complètes et billetterie).`
}