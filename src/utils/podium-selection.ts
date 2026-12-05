import type { MediaEvent } from '../types';
import { dedupeByTitle, isLikelyRecurring } from './carousel-selection';

const RSVP_WEIGHT = 4;
const MIN_POOL_SIZE = 8;
const PODIUM_COUNT = 3;

const GENERIC_SOURCE_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'instagram.com',
  'www.instagram.com',
  'eventbrite.com',
  'www.eventbrite.com',
  'eventbrite.fr',
  'www.eventbrite.fr',
]);

export function heatScore(event: MediaEvent): number {
  const views = event.view_count || 0;
  const rsvp = event.rsvp_count || 0;
  return views + RSVP_WEIGHT * rsvp;
}

function normalizeUrl(value: string | null | undefined): string {
  return (value || '').trim().toLowerCase();
}

/** Organizer key from source URL; null when host is too generic to dedupe. */
export function organizerSourceKey(event: MediaEvent): string | null {
  const raw = normalizeUrl(event.source_url);
  if (!raw) return null;
  try {
    const withProto = raw.startsWith('http') ? raw : `https://${raw}`;
    const host = new URL(withProto).hostname.replace(/^www\./, '');
    if (GENERIC_SOURCE_HOSTS.has(host) || GENERIC_SOURCE_HOSTS.has(`www.${host}`)) {
      return null;
    }
    const path = new URL(withProto).pathname.replace(/\/$/, '');
    if (!path || path === '/') return `${host}/`;
    return `${host}${path}`;
  } catch {
    return null;
  }
}

export type PodiumSkipReason =
  | 'pool_too_small'
  | 'insufficient_seats'
  | 'no_engagement';

export interface PodiumSelectionResult {
  ok: true;
  selected: MediaEvent[];
  poolSize: number;
}

export interface PodiumSkipResult {
  ok: false;
  reason: PodiumSkipReason;
  poolSize: number;
  selectedCount: number;
}

export function selectWeekendPodium(activeEvents: MediaEvent[]): PodiumSelectionResult | PodiumSkipResult {
  const { deduped } = dedupeByTitle(activeEvents);
  const poolSize = deduped.length;

  if (poolSize < MIN_POOL_SIZE) {
    return { ok: false, reason: 'pool_too_small', poolSize, selectedCount: 0 };
  }

  const ranked = [...deduped]
    .map((event) => ({ event, heat: heatScore(event), recurring: isLikelyRecurring(event) }))
    .filter((row) => row.heat > 0)
    .sort((a, b) => b.heat - a.heat || a.event.title.localeCompare(b.event.title));

  if (ranked.length === 0) {
    return { ok: false, reason: 'no_engagement', poolSize, selectedCount: 0 };
  }

  const selected: MediaEvent[] = [];
  const usedSourceKeys = new Set<string>();

  const tryPick = (pool: typeof ranked) => {
    for (const row of pool) {
      if (selected.length >= PODIUM_COUNT) break;
      if (selected.some((e) => e.id === row.event.id)) continue;
      const srcKey = organizerSourceKey(row.event);
      if (srcKey && usedSourceKeys.has(srcKey)) continue;
      selected.push(row.event);
      if (srcKey) usedSourceKeys.add(srcKey);
    }
  };

  const nonRecurring = ranked.filter((r) => !r.recurring);
  tryPick(nonRecurring);
  if (selected.length < PODIUM_COUNT) {
    tryPick(ranked);
  }

  if (selected.length < PODIUM_COUNT) {
    return {
      ok: false,
      reason: 'insufficient_seats',
      poolSize,
      selectedCount: selected.length,
    };
  }

  return { ok: true, selected, poolSize };
}