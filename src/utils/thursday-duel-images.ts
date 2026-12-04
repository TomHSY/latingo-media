import type { MediaEvent } from '../types';

function hasDance(event: MediaEvent, slug: string): boolean {
  return (event.dance_types || []).some((d) => d.slug === slug);
}

function isPureDance(event: MediaEvent, slug: string): boolean {
  const slugs = (event.dance_types || []).map((d) => d.slug);
  return slugs.length === 1 && slugs[0] === slug;
}

function urls(events: MediaEvent[]): string[] {
  return events.filter((e) => e.image_url).map((e) => e.image_url as string);
}

/** Salsa and bachata piles for duel — no URL on both sides. */
export function splitDuelFlyerUrls(pool: MediaEvent[]): {
  salsaImages: string[];
  bachataImages: string[];
} {
  const salsaPool = pool.filter((e) => e.image_url && hasDance(e, 'salsa'));
  const bachataPool = pool.filter((e) => e.image_url && hasDance(e, 'bachata'));

  const salsaPure = urls(salsaPool.filter((e) => isPureDance(e, 'salsa')));
  const bachataPure = urls(bachataPool.filter((e) => isPureDance(e, 'bachata')));
  let salsaImages = salsaPure.length >= 2 ? salsaPure : urls(salsaPool);
  let bachataImages = bachataPure.length >= 2 ? bachataPure : urls(bachataPool);

  const salsaSet = new Set(salsaImages);
  const overlap = bachataImages.filter((u) => salsaSet.has(u));
  if (overlap.length > 0) {
    if (salsaImages.length <= bachataImages.length) {
      for (const u of overlap) {
        const idx = bachataImages.indexOf(u);
        if (idx >= 0) bachataImages.splice(idx, 1);
      }
    } else {
      for (const u of overlap) {
        const idx = salsaImages.indexOf(u);
        if (idx >= 0) salsaImages.splice(idx, 1);
      }
    }
  }

  return { salsaImages, bachataImages };
}