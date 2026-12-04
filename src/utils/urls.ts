/** Stable for the lifetime of this Node process — Date.now() per call busts preview/browser cache. */
const SESSION_BUST = Date.now();

/** Append a cache-busting query param so CDNs/browsers fetch the latest image. */
export function cacheBustUrl(url: string, version?: string | number): string {
  const v = version ?? SESSION_BUST;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}v=${encodeURIComponent(String(v))}`;
}
