/**
 * Thursday feed render + ledger (combined with stories in publish-stories-today).
 */
import React from 'react';
import path from 'path';
import 'dotenv/config';
import { activeEventsOnly, fetchThursdayWindowEvents } from '../api/client';
import { buildThursdayExcludeIds } from '../config/thursday-exclusions';
import { renderToImage } from '../renderer/render';
import { ThursdayEventCard } from '../templates/thursday-lens';
import { generateFeedCaption } from '../publisher/caption';
import {
  loadThursdayStateFromDrive,
  saveThursdayStateToDrive,
} from '../publisher/thursday-ledger-drive';
import { getParisDateLabel, parseEventStartDatetime } from '../utils/paris-time';
import {
  selectThursdayLens,
  recordThursdayPublish,
  type ThursdaySelection,
} from '../utils/thursday-selector';
import {
  advanceCyclePosition,
  getCycleStepForPosition,
  type ThursdayState,
} from '../utils/thursday-state';
import { getTuesdayCarouselIds, renderThursdaySelection } from './thursday-pipeline';
import type { MediaEvent } from '../types';

export interface ThursdayFeedPrepareResult {
  feedPaths: string[];
  caption: string;
  skipped: boolean;
  emailedRotation: boolean;
  selection: ThursdaySelection | null;
  state: ThursdayState;
  mondayIds: string[];
}

function pickSpicyOfficial(pool: MediaEvent[], reference: Date): MediaEvent | null {
  const now = reference.getTime();
  return (
    pool
      .filter((e) => e.is_official === true && parseEventStartDatetime(e.start_datetime).getTime() >= now)
      .sort(
        (a, b) =>
          parseEventStartDatetime(a.start_datetime).getTime() -
          parseEventStartDatetime(b.start_datetime).getTime()
      )[0] ?? null
  );
}

export async function prepareThursdayFeed(reference = new Date()): Promise<ThursdayFeedPrepareResult> {
  const label = getParisDateLabel(reference);
  const state = await loadThursdayStateFromDrive();
  const step = getCycleStepForPosition(state.cyclePosition);
  console.log(`\n📆 Thursday feed — cycle ${state.cyclePosition} (${step})\n`);

  const rawEvents = await fetchThursdayWindowEvents(reference);
  const events = activeEventsOnly(rawEvents);
  const mondayIds = await getTuesdayCarouselIds();
  const excludeEventIds = buildThursdayExcludeIds(events, mondayIds);
  const excludeSet = new Set(excludeEventIds);
  const pool = events.filter((e) => !excludeSet.has(e.id));

  const base = {
    state,
    mondayIds,
    skipped: true,
    feedPaths: [] as string[],
    caption: '',
    emailedRotation: false,
    selection: null as ThursdaySelection | null,
  };

  const spicy = pickSpicyOfficial(pool, reference);
  if (spicy) {
    console.log(`  Soirée spicy: ${spicy.title}\n`);
    const outDir = path.resolve(__dirname, '..', '..', 'output', 'thursday', label, 'feed');
    const filePath = path.join(outDir, '01-spicy.png');
    await renderToImage({
      format: 'carousel',
      outputPath: filePath,
      element: React.createElement(ThursdayEventCard, { event: spicy, index: 0, total: 1 }),
    });
    const caption = await generateFeedCaption({
      kind: 'spicy',
      spicyEvent: spicy,
      referenceDate: reference,
    });
    return {
      ...base,
      skipped: false,
      feedPaths: [filePath],
      caption,
      emailedRotation: false,
    };
  }

  const selection = selectThursdayLens({
    events,
    excludeEventIds,
    state,
    reference,
  });

  if (selection.skip) {
    console.log(`⏭ No Thursday feed: ${selection.skipReason ?? 'skip'}`);
    return { ...base, selection };
  }

  const outDir = path.join(path.resolve(__dirname, '..', '..', 'output', 'thursday'), label, 'feed');
  const feedPaths = await renderThursdaySelection(selection, outDir, pool);
  if (feedPaths.length === 0) {
    return { ...base, selection };
  }

  const caption = await generateFeedCaption({
    kind: 'thursday',
    selection,
    referenceDate: reference,
  });

  return {
    ...base,
    skipped: false,
    feedPaths,
    caption,
    emailedRotation: true,
    selection,
  };
}

export async function finishThursdayCycle(
  prepared: ThursdayFeedPrepareResult,
  reference: Date,
  emailSent: boolean
): Promise<void> {
  let next: ThursdayState = {
    ...prepared.state,
    cyclePosition: advanceCyclePosition(prepared.state.cyclePosition),
    lastMondayCarouselEventIds: prepared.mondayIds,
  };

  if (emailSent && prepared.emailedRotation && prepared.selection && !prepared.selection.skip) {
    next = recordThursdayPublish(next, prepared.selection, prepared.mondayIds, reference);
  }

  await saveThursdayStateToDrive(next);
  console.log(`  ✓ Thursday cycle advanced → position ${next.cyclePosition}`);
}