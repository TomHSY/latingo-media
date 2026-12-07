import { STYLE_LABELS, type DanceStyle, type SeoSlice } from './config'

export function stylePageSummary(classTotal: number, soireeTotal: number, soireeHasStages = false): string {
  const parts: string[] = []
  if (classTotal > 0) {
    parts.push(`${classTotal} cours régulier${classTotal > 1 ? 's' : ''}`)
  }
  if (soireeTotal > 0) {
    const label = soireeHasStages
      ? `${soireeTotal} soirée${soireeTotal > 1 ? 's' : ''} et stages sur les 30 prochains jours`
      : `${soireeTotal} soirée${soireeTotal > 1 ? 's' : ''} sur les 30 prochains jours`
    parts.push(label)
  }
  return parts.length > 0 ? `${parts.join(', ')}.` : ''
}

const styleLower = (style: DanceStyle) => STYLE_LABELS[style].toLowerCase()

export function hubPageIntro(style: DanceStyle, cityName: string): string {
  const s = styleLower(style)
  return `LatinGo liste les cours et soirées ${s} à ${cityName} et dans les communes voisines. Calendrier SBK du Sud-Ouest (soirées, stages, cours réguliers), mis à jour chaque jour. Le planning complet et les alertes sont dans l'application gratuite.`
}

export function slicePageIntro(
  kind: SeoSlice,
  style: DanceStyle,
  cityName: string,
  soireeSliceHasStages: boolean,
): string {
  const s = styleLower(style)
  if (kind === 'cours') {
    return `Tu cherches un cours de ${s} à ${cityName} ? LatinGo recense les cours réguliers des écoles du Sud-Ouest. Horaires et écoles ci-dessous — le détail par niveau est dans l'app.`
  }
  const noun = soireeSliceHasStages ? 'soirées et stages' : 'soirées'
  return `Tu cherches une soirée ${s} à ${cityName} ? LatinGo regroupe les ${noun} à venir autour de ${cityName} et des villes proches. Calendrier SBK du Sud-Ouest, gratuit sur Android et iOS.`
}

export function metaDescriptionFromIntro(intro: string, maxLen = 158): string {
  const oneLine = intro.replace(/\s+/g, ' ').trim()
  if (oneLine.length <= maxLen) return oneLine
  return `${oneLine.slice(0, maxLen - 1).trimEnd()}…`
}