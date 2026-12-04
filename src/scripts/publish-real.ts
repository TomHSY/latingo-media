/**
 * Monday week carousel: render → Drive + email.
 */
import React from 'react';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { renderToImage, closeBrowser } from '../renderer/render';
import { fetchWeekEvents, activeEventsOnly } from '../api/client';
import { CoverSlide, EventSlide, ClosingSlide } from '../templates/weekly-digest';
import { generateFeedCaption } from '../publisher/caption';
import { deliverPack } from '../publisher/deliver';
import { loadThursdayStateFromDrive, saveThursdayStateToDrive } from '../publisher/thursday-ledger-drive';
import { getParisCalendarWeekCover, getParisDateLabel } from '../utils/paris-time';
import { pinAndLockSelection } from '../utils';
import { selectWeekCarouselEvents } from '../utils/carousel-week-selection';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'real');
const logoBase64 = fs.readFileSync(path.resolve(__dirname, '..', 'assets', 'icon-text.png')).toString('base64');
const pinBase64 = fs.readFileSync(path.resolve(__dirname, '..', '..', 'pin_large.png')).toString('base64');

async function main() {
  console.log('🔗 Fetching week events from api.latingo.fr...\n');

  const label = getParisDateLabel();
  const folderName = `${label}-carousel`;

  let events = await fetchWeekEvents();
  console.log(`  Found ${events.length} events\n`);

  if (events.length === 0) {
    console.log('⏭ No events this week — no email.');
    return;
  }

  const activeEvents = activeEventsOnly(events);
  const pinFirst = process.env.PIN_FIRST?.trim();
  const lockEvents = process.env.LOCK_EVENTS?.split('|').map((s) => s.trim()).filter(Boolean);

  let { selected, extraOfficialCount } = selectWeekCarouselEvents(activeEvents);
  if (pinFirst || (lockEvents && lockEvents.length > 0)) {
    selected = pinAndLockSelection(activeEvents, selected, pinFirst, lockEvents);
  }

  const weekCover = getParisCalendarWeekCover();

  console.log(`  Selected ${selected.length} events:`);
  selected.forEach((e) => console.log(`    • ${e.title} (${e.city})${e.is_official ? ' [officiel]' : ''}`));
  console.log('');

  const carouselDir = path.join(OUTPUT_DIR, 'carousel');
  fs.mkdirSync(carouselDir, { recursive: true });

  const coverPath = path.join(carouselDir, '01-cover.png');
  await renderToImage({
    format: 'carousel',
    outputPath: coverPath,
    element: React.createElement(CoverSlide, {
      startDay: weekCover.startDay,
      endDay: weekCover.endDay,
      monthName: weekCover.monthNameUpper,
      backdropUrl: selected[0]?.image_url ?? null,
    }),
  });

  const eventPaths: string[] = [];
  for (let i = 0; i < selected.length; i++) {
    const event = selected[i];
    const filePath = path.join(carouselDir, `0${i + 2}-event.png`);
    await renderToImage({
      format: 'carousel',
      outputPath: filePath,
      element: React.createElement(EventSlide, { event, pinBase64 }),
    });
    eventPaths.push(filePath);
  }

  const selectedIds = new Set(selected.map((e) => e.id));
  const leftovers = activeEvents.filter((e) => !selectedIds.has(e.id));
  const carouselFiles = [coverPath, ...eventPaths];

  if (activeEvents.length > 4) {
    const closingPath = path.join(carouselDir, `0${selected.length + 2}-closing.png`);
    const backdropUrl = leftovers.find((e) => e.image_url)?.image_url ?? null;
    await renderToImage({
      format: 'carousel',
      outputPath: closingPath,
      element: React.createElement(ClosingSlide, {
        remaining: activeEvents.length - selected.length,
        logoBase64,
        backdropUrl,
      }),
    });
    carouselFiles.push(closingPath);
  }

  await closeBrowser();
  console.log('\n✅ Renders complete.\n');

  const caption = await generateFeedCaption({
    kind: 'week-carousel',
    events: selected,
    referenceDate: new Date(),
    extraOfficialCount,
  });

  const weekLabel = `${weekCover.startDay}–${weekCover.endDay}`;
  const result = await deliverPack({
    dayFolderName: folderName,
    subject: `LatinGo · cette semaine · ${weekLabel}`,
    captionBody: caption,
    sections: [{ subfolder: 'carousel', pngPaths: carouselFiles }],
  });

  if (result.sent) {
    const state = await loadThursdayStateFromDrive();
    await saveThursdayStateToDrive({
      ...state,
      lastMondayCarouselEventIds: selected.map((e) => e.id),
    });
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});