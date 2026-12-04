/**
 * CE SOIR stories: max 3 + ClosingStory → Drive + email.
 * Thursday also prepares the feed pack in the same email.
 */
import React from 'react';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { renderToImage, closeBrowser } from '../renderer/render';
import { EventStory } from '../templates/ce-soir';
import { ClosingStory } from '../templates/ce-soir/closing';
import { CancelledStory } from '../templates/annulee';
import { deliverPack } from '../publisher/deliver';
import { buildStoryEmailLines } from '../publisher/caption';
import { fetchTodayStoryEvents } from '../utils/story-events';
import {
  selectStoryEventsForDay,
  storyClosingLeftovers,
} from '../utils/story-day-selection';
import { getParisDateLabel, getParisDateTime, parseEventStartDatetime } from '../utils/paris-time';
import { shouldRunThursdayPack } from '../utils/schedule';
import { prepareThursdayFeed, finishThursdayCycle } from './deliver-thursday-pack';
import type { MediaEvent } from '../types';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'stories-today');
const pinBase64 = fs.readFileSync(path.resolve(__dirname, '..', '..', 'pin_large.png')).toString('base64');

async function renderStory(event: MediaEvent, annulee: boolean, filePath: string): Promise<void> {
  const Template = annulee ? CancelledStory : EventStory;
  await renderToImage({
    format: 'story',
    outputPath: filePath,
    element: React.createElement(Template, { event, pinBase64 }),
  });
}

async function main() {
  const reference = new Date();
  const { label, events, excluded } = await fetchTodayStoryEvents({
    includeIsoDateFallback: true,
  });

  console.log(`📅 Stories for today (Europe/Paris): ${label}\n`);

  const isThursday =
    getParisDateTime(reference).weekday === 'Thu' &&
    (process.env.FORCE_PUBLISH === 'stories' || shouldRunThursdayPack(reference));

  let thursdayPrepare: Awaited<ReturnType<typeof prepareThursdayFeed>> | null = null;
  if (isThursday) {
    thursdayPrepare = await prepareThursdayFeed(reference);
  }

  const { shown, useAnnulee } = selectStoryEventsForDay(events);
  const activeCount = events.filter((e) => (e.status ?? 'active') !== 'cancelled').length;
  const needClosing = activeCount > 3;

  const storyPngs: string[] = [];
  const storyMeta: { event: MediaEvent; annulee: boolean }[] = [];

  if (shown.length > 0 || needClosing) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    for (let i = 0; i < shown.length; i++) {
      const event = shown[i];
      const annulee = useAnnulee.has(event.id);
      const filePath = path.join(OUTPUT_DIR, `${String(i + 1).padStart(2, '0')}-story.png`);
      await renderStory(event, annulee, filePath);
      storyPngs.push(filePath);
      storyMeta.push({ event, annulee });
    }

    if (needClosing) {
      const leftovers = storyClosingLeftovers(events, shown);
      const remaining = leftovers.length;
      const imageUrls = leftovers.map((e) => e.image_url).filter((u): u is string => Boolean(u));
      const closingPath = path.join(OUTPUT_DIR, `${String(shown.length + 1).padStart(2, '0')}-closing.png`);
      await renderToImage({
        format: 'story',
        outputPath: closingPath,
        element: React.createElement(ClosingStory, { remaining, imageUrls }),
      });
      storyPngs.push(closingPath);
    }
  }

  await closeBrowser();

  const hasFeed = thursdayPrepare && !thursdayPrepare.skipped && thursdayPrepare.feedPaths.length > 0;
  const hasStories = storyPngs.length > 0;

  if (!hasStories && !hasFeed) {
    console.log('  Nothing to send today.');
    if (thursdayPrepare) {
      await finishThursdayCycle(thursdayPrepare, reference, false);
    }
    if (excluded.length > 0) {
      console.log(`  (${excluded.length} event(s) excluded by Paris-day filter)`);
    }
    return;
  }

  let body = '';
  if (hasFeed && thursdayPrepare) {
    body = thursdayPrepare.caption;
    if (hasStories) {
      body += '\n\n' + buildStoryEmailLines(storyMeta);
    }
  } else if (hasStories) {
    const paste = `CE SOIR — ${storyMeta[0]?.event.city ?? 'SBK'}. #LatinGo`;
    body = buildStoryEmailLines(storyMeta, paste);
  }

  const sections: { subfolder: string; pngPaths: string[] }[] = [];
  if (hasStories) sections.push({ subfolder: 'stories', pngPaths: storyPngs });
  if (hasFeed && thursdayPrepare) {
    sections.push({ subfolder: 'feed', pngPaths: thursdayPrepare.feedPaths });
  }

  const dayFolder = isThursday ? `${label}-jeudi` : `${label}-stories`;
  const subject = isThursday
    ? `LatinGo · jeudi ${label} · ${hasStories && hasFeed ? 'stories + feed' : hasFeed ? 'feed' : 'stories'}`
    : `LatinGo · CE SOIR · ${label} · ${storyPngs.length} image(s)`;

  const result = await deliverPack({
    dayFolderName: dayFolder,
    subject,
    captionBody: body,
    sections,
  });

  if (thursdayPrepare) {
    await finishThursdayCycle(thursdayPrepare, reference, result.sent === true);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});