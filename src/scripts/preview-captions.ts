/**
 * Print week-carousel + Thursday mock captions (no render, no email).
 * Usage: node scripts/run-tsx.mjs src/scripts/preview-captions.ts
 */
import 'dotenv/config';
import { fetchWeekEvents, activeEventsOnly } from '../api/client';
import { generateFeedCaption } from '../publisher/caption';
import { getMockThursdayWindowEvents } from '../mock/thursday-events';
import { selectWeekCarouselEvents } from '../utils/carousel-week-selection';
import { selectThursdayLens } from '../utils/thursday-selector';
import { loadThursdayState, getCycleStepForPosition } from '../utils/thursday-state';

async function main() {
  const week = await fetchWeekEvents();
  const { selected } = selectWeekCarouselEvents(activeEventsOnly(week));
  const carousel = await generateFeedCaption({
    kind: 'week-carousel',
    events: selected,
    extraOfficialCount: 0,
    referenceDate: new Date(),
  });
  console.log('===== WEEK CAROUSEL =====\n');
  console.log(carousel);

  const state = loadThursdayState();
  const step = getCycleStepForPosition(state.cyclePosition);
  const mockEvents = getMockThursdayWindowEvents(new Date());
  const selection = selectThursdayLens({
    events: mockEvents,
    excludeEventIds: [],
    state,
    reference: new Date(),
  });

  console.log('\n===== THURSDAY (MOCK) =====\n');
  console.log(`Cycle ${state.cyclePosition} → ${step} / ${selection.variant}${selection.skip ? ` SKIP: ${selection.skipReason}` : ''}`);
  if (!selection.skip) {
    console.log(`Headline: ${selection.meta.headline}`);
    if (selection.meta.subheadline) console.log(`Subhead: ${selection.meta.subheadline}`);
    selection.events.forEach((e) => console.log(`  • ${e.title} (${e.city})`));
    console.log('');
    const thursday = await generateFeedCaption({
      kind: 'thursday',
      selection,
      referenceDate: new Date(),
    });
    console.log(thursday);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
