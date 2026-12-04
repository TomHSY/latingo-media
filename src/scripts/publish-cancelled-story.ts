/**
 * Immediate ANNULÉE pack when a popular event is cancelled.
 */
import React from 'react';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { renderToImage, closeBrowser } from '../renderer/render';
import { CancelledStory } from '../templates/annulee';
import { fetchEventById } from '../api/client';
import { deliverPack } from '../publisher/deliver';
import { getParisDateLabel, parseEventStartDatetime } from '../utils/paris-time';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'stories-cancelled');
const pinBase64 = fs.readFileSync(path.resolve(__dirname, '..', '..', 'pin_large.png')).toString('base64');

async function main() {
  const eventId = process.env.STORY_EVENT_ID?.trim();
  if (!eventId) {
    console.error('❌ STORY_EVENT_ID is required.');
    process.exit(1);
  }

  console.log(`📅 Fetching event ${eventId}...\n`);
  const event = await fetchEventById(eventId);
  const preview = process.env.PREVIEW === 'true';

  if (!preview && (event.status ?? 'active') !== 'cancelled') {
    console.error(`❌ Event "${event.title}" is not cancelled.`);
    process.exit(1);
  }

  if (!preview && event.is_popular !== true) {
    console.log('⏭ Cancelled event is not populaire — no immediate pack (day batch may include it).');
    return;
  }

  if (preview && (event.status ?? 'active') !== 'cancelled') {
    event.status = 'cancelled';
  }

  const label = getParisDateLabel(parseEventStartDatetime(event.start_datetime));
  const filePath = path.join(OUTPUT_DIR, `${event.id}-annulee.png`);
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  await renderToImage({
    format: 'story',
    outputPath: filePath,
    element: React.createElement(CancelledStory, { event, pinBase64 }),
  });
  await closeBrowser();

  const body =
    `Story ANNULÉE — ${event.title} · ${event.city ?? ''}\n\n` +
    `Soirée annulée. #LatinGo`;

  await deliverPack({
    dayFolderName: `${label}-annulee-${event.id.slice(0, 8)}`,
    subject: `LatinGo · ANNULÉE · ${event.title}`,
    captionBody: body,
    sections: [{ subfolder: 'stories', pngPaths: [filePath] }],
    skipIfSent: false,
  });
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});