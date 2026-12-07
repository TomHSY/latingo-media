import type { MediaEvent } from '../types';

export const MIN_STAGE_EVENTS = 3;
export const STAGE_EVENT_COUNT = 3;

function normalizedEventTypes(event: MediaEvent): string[] {
  return (event.event_type ?? []).map((s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
}

/** Workshop-only — excludes stage+soirée combos. */
export function isPureStage(event: MediaEvent): boolean {
  const t = normalizedEventTypes(event);
  const hasStage = t.some((x) => x === 'stage' || x === 'stages');
  if (!hasStage) return false;
  return !t.some((x) => x === 'soiree' || x === 'soirée');
}

function baseEventScore(event: MediaEvent): number {
  const rsvp = event.rsvp_count || 0;
  const views = event.view_count || 0;
  let score = rsvp + views * 0.15;
  if (event.is_popular) score += 30;
  return score;
}

/** PNG cover — headline-only (caption may still use count). */
export const STAGE_COVER_HEADLINE = "Envie d'apprendre à danser ?";

export function buildStageHeadline(count: number): string {
  return `${count} stage${count > 1 ? 's' : ''} ce week-end`;
}

export interface StageSpotlightResult {
  selected: MediaEvent[];
  totalMatching: number;
  remaining: number;
}

export function filterPureStages(events: MediaEvent[]): MediaEvent[] {
  return events.filter(isPureStage);
}

export function selectStageSpotlight(events: MediaEvent[], count = STAGE_EVENT_COUNT): StageSpotlightResult | null {
  const pool = filterPureStages(events);
  if (pool.length < MIN_STAGE_EVENTS) {
    return null;
  }

  const selected = [...pool]
    .map((event) => ({ event, score: baseEventScore(event) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((c) => c.event);

  if (selected.length < MIN_STAGE_EVENTS) {
    return null;
  }

  return {
    selected,
    totalMatching: pool.length,
    remaining: Math.max(pool.length - selected.length, 0),
  };
}