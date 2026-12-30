import type { MediaEvent } from '../types';
import { parseEventStartDatetime } from './paris-time';
import { dedupeByTitle, selectSpicyEvents, titleKey } from './carousel-selection';

const STORY_CAP = 3;

function byStart(a: MediaEvent, b: MediaEvent): number {
  return parseEventStartDatetime(a.start_datetime).getTime() - parseEventStartDatetime(b.start_datetime).getTime();
}

export function cancelledStoryIncluded(event: MediaEvent, allToday: MediaEvent[]): boolean {
  if ((event.status ?? 'active') !== 'cancelled') return false;
  if (event.is_popular === true) return true;
  return allToday.length <= 3;
}

/** Pick up to 3 stories: officiels, qualifying cancelled, then spicy rank. */
export function selectStoryEventsForDay(allToday: MediaEvent[]): {
  shown: MediaEvent[];
  useAnnulee: Set<string>;
} {
  const useAnnulee = new Set<string>();
  const eligibleCancelled = allToday.filter((e) => cancelledStoryIncluded(e, allToday));
  eligibleCancelled.forEach((e) => useAnnulee.add(e.id));

  const officials = allToday
    .filter((e) => e.is_official === true && (e.status ?? 'active') !== 'cancelled')
    .sort(byStart);
  const cancelled = eligibleCancelled.sort(byStart);
  const rest = allToday.filter(
    (e) =>
      !officials.some((o) => o.id === e.id) &&
      !cancelled.some((c) => c.id === e.id) &&
      (e.status ?? 'active') !== 'cancelled'
  );
  const { selected: spicy } = selectSpicyEvents(rest, STORY_CAP);

  const shown: MediaEvent[] = [];
  const used = new Set<string>();

  const push = (event: MediaEvent) => {
    if (shown.length >= STORY_CAP) return;
    if (used.has(event.id)) return;
    used.add(event.id);
    shown.push(event);
  };

  for (const event of officials) push(event);
  for (const event of cancelled) push(event);
  for (const event of spicy) push(event);

  shown.sort(byStart);
  return { shown, useAnnulee };
}

export function storyClosingLeftovers(allToday: MediaEvent[], shown: MediaEvent[]): MediaEvent[] {
  const shownIds = new Set(shown.map((e) => e.id));
  const shownTitles = new Set(shown.map((e) => titleKey(e.title)).filter(Boolean));
  const leftover = allToday.filter(
    (e) =>
      !shownIds.has(e.id) &&
      (e.status ?? 'active') !== 'cancelled' &&
      !shownTitles.has(titleKey(e.title))
  );
  const { deduped } = dedupeByTitle(leftover);
  return deduped.sort(byStart);
}
