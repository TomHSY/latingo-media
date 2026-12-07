import type { AssignedEvent } from './build-model'
import type { DetectedSeries } from './series'
import type { VenueStat } from './venues'
import { STYLE_LABELS, type DanceStyle } from './config'
import { displayTitle, formatParisDateShort } from './text'
import { recurringNightsFromSeries } from './hyperlocal'

export function soireesIntroCopy(opts: {
  style: DanceStyle
  cityName: string
  soireeTotal: number
  soirees: AssignedEvent[]
  venueStats: VenueStat[]
  citySeries: DetectedSeries[]
}): string {
  const styleLabel = STYLE_LABELS[opts.style].toLowerCase()
  const parts: string[] = []

  if (opts.soireeTotal > 0) {
    parts.push(
      `${opts.soireeTotal} soirée${opts.soireeTotal > 1 ? 's' : ''} ${styleLabel} à venir autour de ${opts.cityName}.`,
    )
    const next = opts.soirees[0]
    if (next) {
      parts.push(
        `Prochaine : ${formatParisDateShort(next.startDatetime)}, ${displayTitle(next.title)}.`,
      )
    }
  } else {
    parts.push(`Peu de dates ${styleLabel} listées autour de ${opts.cityName} pour l'instant.`)
  }

  const topVenues = opts.venueStats.filter((v) => v.count >= 2).slice(0, 2)
  if (topVenues.length >= 2) {
    parts.push(`Habitués : ${topVenues.map((v) => v.label).join(', ')}.`)
  } else if (topVenues.length === 1) {
    parts.push(`Lieu fréquent : ${topVenues[0]!.label}.`)
  }

  const recurring = recurringNightsFromSeries(opts.citySeries)
  if (recurring.length > 0) {
    parts.push(
      `${recurring.length} soirée${recurring.length > 1 ? 's' : ''} récurrente${recurring.length > 1 ? 's' : ''} repérée${recurring.length > 1 ? 's' : ''} sur la zone.`,
    )
  }

  return parts.slice(0, 2).join(' ')
}

export function coursIntroCopy(opts: {
  style: DanceStyle
  cityName: string
  classTotal: number
}): string {
  const styleLabel = STYLE_LABELS[opts.style].toLowerCase()
  if (opts.classTotal <= 0) {
    return `Pas de cours ${styleLabel} listés à ${opts.cityName} pour le moment — l'app LatinGo réunit plus d'écoles.`
  }
  return `${opts.classTotal} cours de ${styleLabel} à ${opts.cityName} : horaires et adresses ci-dessous.`
}

export function stagesIntroCopy(opts: { style: DanceStyle; cityName: string; stageTotal: number }): string {
  const styleLabel = STYLE_LABELS[opts.style].toLowerCase()
  if (opts.stageTotal <= 0) {
    return `Stages ${styleLabel} autour de ${opts.cityName} : consulte l'app pour les nouvelles dates.`
  }
  return `${opts.stageTotal} stage${opts.stageTotal > 1 ? 's' : ''} ${styleLabel} à venir autour de ${opts.cityName}.`
}