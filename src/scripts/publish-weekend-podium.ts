/**
 * Monday weekend podium story: previous Fri–Sun top 3 → Drive + email.
 */
import React from 'react';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { renderToImage, closeBrowser } from '../renderer/render';
import { fetchPreviousWeekendEvents, activeEventsOnly } from '../api/client';
import { WeekendPodiumStory } from '../templates/weekend-podium';
import { deliverPack } from '../publisher/deliver';
import { getParisDateLabel, getParisPreviousWeekendBounds } from '../utils/paris-time';
import { selectWeekendPodium } from '../utils/podium-selection';
import type { MediaEvent } from '../types';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'weekend-podium');

function buildPodiumEmailBody(events: MediaEvent[]): string {
  const lines = [
    'Story — Le top 3 LatinGo du week-end dernier',
    '',
    'À publier en story (1 image). Tag les comptes organisateurs si tu les connais :',
    '',
  ];
  events.forEach((event, i) => {
    const rank = i + 1;
    const city = event.city ? ` · ${event.city}` : '';
    lines.push(`${rank}. ${event.title}${city}`);
  });
  lines.push('');
  lines.push('#LatinGo #sbk');
  return lines.join('\n');
}

async function main() {
  const reference = new Date();
  const { fridayLabel, sundayLabel } = getParisPreviousWeekendBounds(reference);

  console.log(`🔗 Fetching previous weekend (${fridayLabel} → ${sundayLabel})...\n`);

  const events = await fetchPreviousWeekendEvents(reference);
  const active = activeEventsOnly(events);
  console.log(`  ${active.length} active soirées in window\n`);

  const outcome = selectWeekendPodium(active);
  if (!outcome.ok) {
    console.log(`⏭ Skipping podium — ${outcome.reason} (pool=${outcome.poolSize}, selected=${outcome.selectedCount}).`);
    return;
  }

  const [a, b, c] = outcome.selected;
  console.log('  Podium:');
  console.log(`    1. ${a.title} (${a.city})`);
  console.log(`    2. ${b.title} (${b.city})`);
  console.log(`    3. ${c.title} (${c.city})`);
  console.log('');

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const storyPath = path.join(OUTPUT_DIR, '01-podium.png');
  await renderToImage({
    format: 'story',
    outputPath: storyPath,
    element: React.createElement(WeekendPodiumStory, { events: [a, b, c] }),
  });
  await closeBrowser();

  const label = getParisDateLabel(reference);
  const folderName = `${label}-weekend-podium`;

  await deliverPack({
    dayFolderName: folderName,
    subject: `LatinGo · populaires week-end · ${fridayLabel.slice(5)}/${sundayLabel.slice(8)}`,
    captionBody: buildPodiumEmailBody([a, b, c]),
    sections: [{ subfolder: 'story', pngPaths: [storyPath] }],
  });
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});