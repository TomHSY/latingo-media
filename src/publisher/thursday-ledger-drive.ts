import {
  getDrive,
  parentFolderId,
  readDriveFileText,
  writeDriveFileText,
} from './gdrive';
import {
  type ThursdayState,
  loadThursdayState,
  saveThursdayState,
  getThursdayStatePath,
} from '../utils/thursday-state';

const LEDGER_FILE = 'thursday-state.json';

export async function loadThursdayStateFromDrive(): Promise<ThursdayState> {
  try {
    const drive = await getDrive();
    const text = await readDriveFileText(drive, parentFolderId(), LEDGER_FILE);
    if (!text) {
      return loadThursdayState();
    }
    const parsed = JSON.parse(text) as ThursdayState & { lastTuesdayCarouselEventIds?: string[] };
    if (!parsed.lastMondayCarouselEventIds?.length && parsed.lastTuesdayCarouselEventIds?.length) {
      parsed.lastMondayCarouselEventIds = parsed.lastTuesdayCarouselEventIds;
    }
    return {
      ...loadThursdayState(),
      ...parsed,
      cooldowns: {
        dance: parsed.cooldowns?.dance ?? {},
        area: parsed.cooldowns?.area ?? {},
      },
    };
  } catch {
    return loadThursdayState();
  }
}

export async function saveThursdayStateToDrive(state: ThursdayState): Promise<void> {
  saveThursdayState(state);
  const drive = await getDrive();
  await writeDriveFileText(drive, parentFolderId(), LEDGER_FILE, JSON.stringify(state, null, 2) + '\n');
  console.log(`  ✓ Thursday ledger saved to Drive and ${getThursdayStatePath()}`);
}