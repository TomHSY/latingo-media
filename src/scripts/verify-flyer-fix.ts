/**
 * Local check after flyer decode / closing backdrop fixes.
 * Usage: node scripts/run-tsx.mjs src/scripts/verify-flyer-fix.ts
 */
import React from 'react';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import sharp from 'sharp';
import { renderToImage, closeBrowser } from '../renderer/render';
import { fetchEventById, fetchWeekEvents, activeEventsOnly } from '../api/client';
import { selectWeekCarouselEvents } from '../utils/carousel-week-selection';
import { EventSlide } from '../templates/weekly-digest/event-slide';
import { ClosingSlide } from '../templates/weekly-digest/closing';
import { EventStory } from '../templates/ce-soir';

const outDir = path.resolve(__dirname, '..', '..', 'output', 'verify-fix');
const pin = fs.readFileSync(path.resolve(__dirname, '..', '..', 'pin_large.png')).toString('base64');
const logo = fs.readFileSync(path.resolve(__dirname, '..', 'assets', 'icon-text.png')).toString('base64');

async function samplePixels(pngPath: string, points: [number, number][]) {
  const { data, info } = await sharp(pngPath).raw().toBuffer({ resolveWithObject: true });
  return points.map(([x, y]) => {
    const i = (y * info.width + x) * info.channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const ink = r === 11 && g === 11 && b === 11;
    const paperOnly = r > 250 && g > 250 && b > 245;
    return `${x},${y} rgb(${r},${g},${b}) ink=${ink} paperOnly=${paperOnly}`;
  });
}

async function main() {
  const latin = await fetchEventById('70dc899a-6ddc-455d-b5db-9251f81c7197');
  const oloron = await fetchEventById('4e1f7d5b-546d-4a35-9874-b18333b80d9b');
  const montardon = await fetchEventById('21de702b-6e6a-4529-a179-44396fa81186');
  const week = await fetchWeekEvents();
  const { selected } = selectWeekCarouselEvents(activeEventsOnly(week));
  const last = selected[selected.length - 1];

  fs.mkdirSync(outDir, { recursive: true });

  const latinPath = path.join(outDir, 'latin-carousel.png');
  const oloronPath = path.join(outDir, 'oloron-story.png');
  const montPath = path.join(outDir, 'montardon-story.png');
  const closingPath = path.join(outDir, 'closing-carousel.png');

  await renderToImage({
    format: 'carousel',
    outputPath: latinPath,
    element: React.createElement(EventSlide, { event: latin, pinBase64: pin }),
  });
  await renderToImage({
    format: 'story',
    outputPath: oloronPath,
    element: React.createElement(EventStory, { event: oloron, pinBase64: pin }),
  });
  await renderToImage({
    format: 'story',
    outputPath: montPath,
    element: React.createElement(EventStory, { event: montardon, pinBase64: pin }),
  });
  await renderToImage({
    format: 'carousel',
    outputPath: closingPath,
    element: React.createElement(ClosingSlide, {
      remaining: 24,
      logoBase64: logo,
      backdropUrl: last?.image_url ?? null,
    }),
  });
  await closeBrowser();

  console.log('latin flyer samples:');
  console.log((await samplePixels(latinPath, [[540, 650], [400, 700]])).join('\n'));
  console.log('oloron flyer samples:');
  console.log((await samplePixels(oloronPath, [[540, 900], [200, 900]])).join('\n'));
  console.log('montardon flyer samples:');
  console.log((await samplePixels(montPath, [[540, 900]])).join('\n'));
  console.log('closing backdrop samples:');
  console.log((await samplePixels(closingPath, [[40, 40], [540, 200], [40, 1200]])).join('\n'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});