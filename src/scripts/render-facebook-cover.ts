/**
 * Render Facebook cover proposals (1640×1000) with optional chrome overlay.
 * Run with: npm run render:facebook-cover
 */
import * as fs from 'fs';
import * as path from 'path';
import React from 'react';
import { renderBatch, type RenderOptions } from '../renderer/render';
import { FacebookCover, FACEBOOK_COVER_VARIANTS } from '../templates/social';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'facebook-cover');

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const items: Omit<RenderOptions, 'quality'>[] = [];

  for (const { id, slug } of FACEBOOK_COVER_VARIANTS) {
    items.push({
      element: React.createElement(FacebookCover, { variant: id, showOverlay: false }),
      format: 'facebook-cover',
      outputPath: path.join(OUTPUT_DIR, `${slug}.png`),
    });
    items.push({
      element: React.createElement(FacebookCover, { variant: id, showOverlay: true }),
      format: 'facebook-cover',
      outputPath: path.join(OUTPUT_DIR, `${slug}-with-overlay.png`),
    });
  }

  console.log(`Rendering ${items.length} Facebook cover assets to ${OUTPUT_DIR}...`);
  const outputs = await renderBatch(items);

  console.log(`Done (${outputs.length} PNGs):`);
  for (const outPath of outputs) {
    console.log(`  - ${path.relative(process.cwd(), outPath)}`);
  }
}

main().catch((err) => {
  console.error('Facebook cover render failed:', err);
  process.exit(1);
});