import type { MediaEvent } from '../types';
import { parseEventStartDatetime } from './paris-time';
import { selectSpicyEvents } from './carousel-selection';

const CAROUSEL_EVENT_COUNT = 4;

/** Week carousel (Tue–Sun): officiels first (soonest), then spicy fill to 4. */
export function selectWeekCarouselEvents(activeEvents: MediaEvent[]): {
  selected: MediaEvent[];
  extraOfficialCount: number;
} {
  const byStart = (a: MediaEvent, b: MediaEvent) =>
    parseEventStartDatetime(a.start_datetime).getTime() -
    parseEventStartDatetime(b.start_datetime).getTime();

  const officials = activeEvents.filter((e) => e.is_official === true).sort(byStart);
  const officialIds = new Set(officials.map((e) => e.id));
  const nonOfficial = activeEvents.filter((e) => !officialIds.has(e.id));

  const { selected: spicy } = selectSpicyEvents(nonOfficial, CAROUSEL_EVENT_COUNT);
  const selected: MediaEvent[] = [];
  const used = new Set<string>();

  for (const event of officials) {
    if (selected.length >= CAROUSEL_EVENT_COUNT) break;
    if (used.has(event.id)) continue;
    used.add(event.id);
    selected.push(event);
  }

  for (const event of spicy) {
    if (selected.length >= CAROUSEL_EVENT_COUNT) break;
    if (used.has(event.id)) continue;
    used.add(event.id);
    selected.push(event);
  }

  const extraOfficialCount = Math.max(
    0,
    officials.length - selected.filter((e) => e.is_official === true).length
  );

  selected.sort(byStart);
  return { selected, extraOfficialCount };
}