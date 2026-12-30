import type { MediaEvent } from '../types';
import type { ThursdaySelection } from './thursday-selector';
import { getAreaForEvent } from '../config/areas';
import { parseEventStartDatetime } from './paris-time';
import { dedupeByTitle } from './carousel-selection';
import { uniqueImageUrls } from './urls';
import { filterPureStages } from './thursday-stages';

function byStart(a: MediaEvent, b: MediaEvent): number {
  return parseEventStartDatetime(a.start_datetime).getTime() - parseEventStartDatetime(b.start_datetime).getTime();
}

function eventHasDance(event: MediaEvent, slug: string): boolean {
  return (event.dance_types || []).some((d) => d.slug === slug);
}

function isOutsideSpotlight(event: MediaEvent, selection: ThursdaySelection): boolean {
  if (selection.variant === 'dance-spotlight' && selection.meta.featuredDance) {
    const dance = selection.meta.featuredDance;
    return !eventHasDance(event, dance);
  }
  if (selection.variant === 'autres-danses') {
    const rare = ['zouk', 'semba', 'west-coast-swing', 'tango-argentin'];
    return !rare.some((slug) => eventHasDance(event, slug));
  }
  if (selection.variant === 'area-focus' && selection.meta.featuredArea) {
    return getAreaForEvent(event) !== selection.meta.featuredArea;
  }
  return false;
}

function featuredFlyerUrls(featured: MediaEvent[]): Set<string> {
  return new Set(featured.map((e) => e.image_url).filter((u): u is string => Boolean(u)));
}

function leftoverFlyerUrls(events: MediaEvent[], featured: MediaEvent[]): string[] {
  const featuredIds = new Set(featured.map((e) => e.id));
  const blockedUrls = featuredFlyerUrls(featured);
  const leftover = events.filter(
    (e) => !featuredIds.has(e.id) && e.image_url && !blockedUrls.has(e.image_url)
  );
  const { deduped } = dedupeByTitle(leftover);
  return uniqueImageUrls(deduped.sort(byStart).map((e) => e.image_url));
}

/** Flyers for Thursday manifesto closing — leftover events only, never featured repeats. */
export function closingImageUrlsForThursday(
  pool: MediaEvent[],
  featured: MediaEvent[],
  selection: ThursdaySelection
): string[] {
  const featuredIds = new Set(featured.map((e) => e.id));
  const leftover = pool.filter((e) => !featuredIds.has(e.id) && e.image_url);
  const prefer = leftover.filter((e) => isOutsideSpotlight(e, selection) && e.image_url);
  const source = prefer.length > 0 ? prefer : leftover;
  return leftoverFlyerUrls(source, featured);
}

/** Flyers for the stages closing slide — leftover pure stages, not the 3 already shown. */
export function closingImageUrlsForStages(events: MediaEvent[], featured: MediaEvent[]): string[] {
  return leftoverFlyerUrls(filterPureStages(events), featured);
}
