/**
 * Standalone Thursday stages pack — outside the weekly lens rotation.
 */
import 'dotenv/config';
import React from 'react';
import path from 'path';
import { activeEventsOnly, fetchThursdayWindowEvents } from '../api/client';
import { renderToImage, closeBrowser } from '../renderer/render';
import { generateFeedCaption } from '../publisher/caption';
import { deliverPack } from '../publisher/deliver';
import {
  CoverStages,
  ThursdayStageCard,
  ThursdayManifestoClosing,
} from '../templates/thursday-lens';
import { parseEventStartDatetime, getParisDateLabel } from '../utils/paris-time';
import {
  STAGE_COVER_HEADLINE,
  buildStageHeadline,
  selectStageSpotlight,
} from '../utils/thursday-stages';
import { closingImageUrlsForStages } from '../utils/thursday-closing-images';
import type { MediaEvent } from '../types';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'thursday-stages');

function sortedPreviewImages(events: MediaEvent[]): string[] {
  return events
    .map((event) => event.image_url)
    .filter((url): url is string => Boolean(url));
}

export async function renderThursdayStagesPack(
  events: MediaEvent[],
  outDir: string
): Promise<{ imagePaths: string[]; countLine?: string; skipped: boolean }> {
  const spotlight = selectStageSpotlight(events);
  if (!spotlight) {
    return { imagePaths: [], skipped: true };
  }

  const countLine = buildStageHeadline(spotlight.totalMatching);
  const sorted = [...spotlight.selected].sort(
    (a, b) =>
      parseEventStartDatetime(a.start_datetime).getTime() -
      parseEventStartDatetime(b.start_datetime).getTime()
  );

  const imagePaths: string[] = [];

  const coverPath = path.join(outDir, '01-cover.png');
  await renderToImage({
    format: 'carousel',
    outputPath: coverPath,
    element: React.createElement(CoverStages, {
      imageUrls: sortedPreviewImages(sorted),
    }),
  });
  imagePaths.push(coverPath);

  for (let i = 0; i < sorted.length; i++) {
    const filePath = path.join(outDir, `0${i + 2}-stage.png`);
    await renderToImage({
      format: 'carousel',
      outputPath: filePath,
      element: React.createElement(ThursdayStageCard, {
        event: sorted[i],
        step: i + 1,
        index: i,
      }),
    });
    imagePaths.push(filePath);
  }

  const closingUrls = closingImageUrlsForStages(events, sorted);
  const closingPath = path.join(outDir, `0${sorted.length + 2}-closing.png`);
  await renderToImage({
    format: 'carousel',
    outputPath: closingPath,
    element: React.createElement(ThursdayManifestoClosing, {
      remaining: spotlight.remaining,
      backdropUrl: closingUrls[0] ?? sorted[sorted.length - 1]?.image_url ?? null,
      imageUrls: closingUrls,
      restLine:
        spotlight.remaining > 0
          ? "Plein d'autres stages t'attendent."
          : 'Les stages sont sur l’app.',
    }),
  });
  imagePaths.push(closingPath);

  return { imagePaths, countLine, skipped: false };
}

export interface ThursdayStagesPipelineResult {
  events: MediaEvent[];
  imagePaths: string[];
  caption: string;
  skipped: boolean;
  skipReason?: string;
}

export async function runThursdayStagesPipeline(options: {
  publish?: boolean;
  reference?: Date;
}): Promise<ThursdayStagesPipelineResult> {
  const reference = options.reference ?? new Date();
  const label = getParisDateLabel(reference);

  console.log('🔗 Fetching Thu–Sun events for stages pack...\n');
  const useMock = process.env.THURSDAY_MOCK === 'true';
  let events: MediaEvent[];
  if (useMock) {
    const { getMockPureStageEvents } = await import('../mock/stage-events');
    events = getMockPureStageEvents(reference);
    console.log('  🧪 THURSDAY_MOCK=true — using mock stages\n');
  } else {
    events = activeEventsOnly(await fetchThursdayWindowEvents(reference));
  }

  const spotlight = selectStageSpotlight(events);
  if (!spotlight) {
    const reason = 'Fewer than 3 pure stages in Thu–Sun window';
    console.log(`\n⏭ Skipping stages pack: ${reason}`);
    return { events: [], imagePaths: [], caption: '', skipped: true, skipReason: reason };
  }

  const outDir = path.join(OUTPUT_DIR, label);
  console.log(`  Cover: ${STAGE_COVER_HEADLINE}`);
  spotlight.selected.forEach((e) => console.log(`    • ${e.title} (${e.city})`));
  console.log('');

  console.log('🎨 Rendering Thursday stages...\n');
  const { imagePaths } = await renderThursdayStagesPack(events, outDir);
  await closeBrowser();

  console.log('\n✅ Renders complete.\n');
  imagePaths.forEach((p) => console.log(`     ${p}`));

  const caption = await generateFeedCaption({
    kind: 'stage',
    events: spotlight.selected,
    remaining: spotlight.remaining,
    referenceDate: reference,
  });
  console.log('\n📝 Caption preview:\n');
  console.log(caption);
  console.log('');

  if (process.env.DRY_RUN === 'true' || !options.publish) {
    console.log('🧪 Preview mode — skipping Drive + email.');
    return { events: spotlight.selected, imagePaths, caption, skipped: false };
  }

  const result = await deliverPack({
    dayFolderName: `${label}-jeudi-stages`,
    subject: `LatinGo · jeudi ${label} · stages (manuel)`,
    captionBody: caption,
    sections: [{ subfolder: 'feed', pngPaths: imagePaths }],
    skipIfSent: false,
  });

  if (result.sent) {
    console.log('\n✅ Stages pack delivered.');
  }

  return { events: spotlight.selected, imagePaths, caption, skipped: false };
}
