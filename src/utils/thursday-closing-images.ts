import type { MediaEvent } from '../types';
import type { ThursdaySelection } from './thursday-selector';
import { getAreaForEvent } from '../config/areas';
import { parseEventStartDatetime } from './paris-time';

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

/** Flyers for Thursday manifesto closing — prefer other styles/areas than the spotlight. */
export function closingImageUrlsForThursday(
  pool: MediaEvent[],
  featured: MediaEvent[],
  selection: ThursdaySelection
): string[] {
  const featuredIds = new Set(featured.map((e) => e.id));
  const leftover = pool.filter((e) => !featuredIds.has(e.id) && e.image_url);
  const prefer = leftover.filter((e) => isOutsideSpotlight(e, selection) && e.image_url);
  const source = (prefer.length > 0 ? prefer : leftover.length > 0 ? leftover : featured)
    .filter((e) => e.image_url)
    .sort(byStart);

  const urls = source.map((e) => e.image_url as string);
  if (urls.length === 0) {
    return featured.map((e) => e.image_url).filter((u): u is string => Boolean(u));
  }
  return urls;
}