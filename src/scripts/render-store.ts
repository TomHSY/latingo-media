/**
 * Render App Store (1320x2868), Google Play (1080x1920), and Play feature graphic (1024x500).
 * Run with: npm run render:store
 */
import * as fs from 'fs';
import * as path from 'path';
import React from 'react';
import sharp from 'sharp';
import { renderBatch, type RenderOptions } from '../renderer/render';
import {
  CLOSING_SLIDE_COPY,
  FeatureGraphic,
  STORE_SLIDES,
  StoreClosingShot,
  StoreShot,
} from '../templates/store';

const LANDING_IMAGES_DIR = path.resolve(__dirname, '..', '..', 'landing', 'public', 'images');
const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'store');

function loadJpegDataUri(fileName: string): string {
  const filePath = path.join(LANDING_IMAGES_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing landing screenshot: ${filePath}`);
  }
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:image/jpeg;base64,${b64}`;
}

async function stripAlphaInPlace(pngPath: string): Promise<void> {
  const rgbBuffer = await sharp(pngPath).flatten({ background: '#FFF6E8' }).removeAlpha().png().toBuffer();
  fs.writeFileSync(pngPath, rgbBuffer);
}

async function main() {
  const items: Omit<RenderOptions, 'quality'>[] = [];

  for (const slide of STORE_SLIDES) {
    const screenshotSrc = loadJpegDataUri(slide.imageFile);

    items.push({
      element: React.createElement(StoreShot, {
        slide,
        format: 'store-apple',
        screenshotSrc,
      }),
      format: 'store-apple',
      outputPath: path.join(OUTPUT_DIR, 'apple', `${slide.id}.png`),
    });

    items.push({
      element: React.createElement(StoreShot, {
        slide,
        format: 'store-play',
        screenshotSrc,
      }),
      format: 'store-play',
      outputPath: path.join(OUTPUT_DIR, 'play', `${slide.id}.png`),
    });
  }

  items.push({
    element: React.createElement(StoreClosingShot, { format: 'store-apple' }),
    format: 'store-apple',
    outputPath: path.join(OUTPUT_DIR, 'apple', `${CLOSING_SLIDE_COPY.id}.png`),
  });

  items.push({
    element: React.createElement(StoreClosingShot, { format: 'store-play' }),
    format: 'store-play',
    outputPath: path.join(OUTPUT_DIR, 'play', `${CLOSING_SLIDE_COPY.id}.png`),
  });

  items.push({
    element: React.createElement(FeatureGraphic),
    format: 'store-feature',
    outputPath: path.join(OUTPUT_DIR, 'feature.png'),
  });

  console.log(`Rendering ${items.length} store assets to ${OUTPUT_DIR}...`);
  const outputs = await renderBatch(items);

  // App Store Connect and Google Play both reject PNGs with an alpha channel.
  for (const outPath of outputs) {
    await stripAlphaInPlace(outPath);
  }

  console.log(`Done (${outputs.length} opaque 24-bit PNGs):`);
  for (const outPath of outputs) {
    console.log(`  - ${path.relative(process.cwd(), outPath)}`);
  }
}

main().catch((err) => {
  console.error('Store render failed:', err);
  process.exit(1);
});
