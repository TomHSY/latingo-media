import fs from 'fs';
import path from 'path';

const PARTY_DIR = path.resolve(__dirname, '..', '..', 'assets', 'party');

function toDataUri(fileName: string): string {
  const filePath = path.join(PARTY_DIR, fileName);
  if (!fs.existsSync(filePath)) return '';
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:image/png;base64,${b64}`;
}

export const partyAssetUris = {
  /** TRIAL carousel doodle — revert if dropping couple badge */
  coupleDoodle: toDataUri('couple-doodle.png'),
  coupleWhite: toDataUri('couple-white.png'),
  sunSpiral: toDataUri('sun-spiral.png'),
  pin: toDataUri('pin.png'),
  wordmark: toDataUri('wordmark.png'),
  sunYellow: toDataUri('sun-yellow.png'),
  sunRed: toDataUri('sun-red.png'),
  pepper: toDataUri('pepper.png'),
  heartSalsa: toDataUri('heart-salsa.png'),
  heartBachata: toDataUri('heart-bachata.png'),
  notes: toDataUri('notes.png'),
  stars: toDataUri('stars.png'),
  drum: toDataUri('drum.png'),
  sealWax1: toDataUri('seal-wax-1.png'),
  sealWax2: toDataUri('seal-wax-2.png'),
  sealWax3: toDataUri('seal-wax-3.png'),
  sealWax4: toDataUri('seal-wax-4.png'),
  medalGold: toDataUri('medal-gold.png'),
  medalSilver: toDataUri('medal-silver.png'),
  medalBronze: toDataUri('medal-bronze.png'),
  podiumSteps: toDataUri('podium-steps.png'),
} as const;