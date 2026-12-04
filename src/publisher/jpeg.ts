import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const DEFAULT_QUALITY = 85;

/** Convert a PNG on disk to a JPEG buffer. */
export async function pngFileToJpeg(filePath: string, quality = DEFAULT_QUALITY): Promise<Buffer> {
  return sharp(fs.readFileSync(filePath)).jpeg({ quality }).toBuffer();
}

/** Write JPEG files next to ordered PNG paths; returns paths to .jpg files. */
export async function writeJpegsFromPngs(
  pngPaths: string[],
  outDir: string,
  quality = DEFAULT_QUALITY
): Promise<string[]> {
  fs.mkdirSync(outDir, { recursive: true });
  const jpegPaths: string[] = [];
  for (const pngPath of pngPaths) {
    const base = path.basename(pngPath, path.extname(pngPath));
    const jpegPath = path.join(outDir, `${base}.jpg`);
    const buf = await pngFileToJpeg(pngPath, quality);
    fs.writeFileSync(jpegPath, buf);
    jpegPaths.push(jpegPath);
  }
  return jpegPaths;
}