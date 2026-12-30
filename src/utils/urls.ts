/** Stable for the lifetime of this Node process — Date.now() per call busts preview/browser cache. */
const SESSION_BUST = Date.now();

/** Append a cache-busting query param so CDNs/browsers fetch the latest image. */
export function cacheBustUrl(url: string, version?: string | number): string {
  const v = version ?? SESSION_BUST;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}v=${encodeURIComponent(String(v))}`;
}

/** Keep first occurrence of each non-empty flyer URL. */
export function uniqueImageUrls(urls: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

/** Face-up polaroid slots: one distinct flyer each, unused slots stay empty. */
export function faceUpFlyerShots(
  imageUrls: Array<string | null | undefined>,
  slots: number
): Array<string | null> {
  const unique = uniqueImageUrls(imageUrls);
  return Array.from({ length: slots }, (_, i) => unique[i] ?? null);
}
