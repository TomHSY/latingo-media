/**
 * Runs publish-weekend-podium when schedule matches (Monday ~16:00 Europe/Paris)
 * or when FORCE_PUBLISH=podium.
 */
import { spawnSync } from 'child_process';
import path from 'path';
import 'dotenv/config';
import { getParisDateTime } from '../utils/paris-time';
import { shouldRunWeekendPodium } from '../utils/schedule';

const repoRoot = path.resolve(__dirname, '..', '..');
const runTsx = path.join(repoRoot, 'scripts', 'run-tsx.mjs');
const publishPodium = path.join(__dirname, 'publish-weekend-podium.ts');

const force = process.env.FORCE_PUBLISH === 'podium';

if (!force && !shouldRunWeekendPodium()) {
  const paris = getParisDateTime();
  console.log(
    `⏭ Skipping weekend podium — Paris time is ${paris.weekday} ${paris.hour}:00 (need Mon 15–18). Set FORCE_PUBLISH=podium to override.`
  );
  process.exit(0);
}

console.log(
  force ? '🚀 Force-running weekend podium...\n' : '🚀 Scheduled weekend podium (Mon 16:00 Paris)...\n'
);

const result = spawnSync(process.execPath, [runTsx, publishPodium], {
  stdio: 'inherit',
  env: process.env,
  cwd: repoRoot,
});

process.exit(result.status ?? 1);