/**
 * Story headline time + city layout (one line vs stacked).
 */
export function formatStoryTimeDisplay(timeFrench: string): string {
  return timeFrench.replace(/h/g, 'H');
}

const CITY_ONE_LINE_MAX = 14;

export function storyTimeCityLayout(
  timeFrench: string,
  city: string | null | undefined
): { mode: 'one'; line: string } | { mode: 'two'; time: string; cityLine: string } {
  const time = formatStoryTimeDisplay(timeFrench);
  const place = (city || 'Lieu à confirmer').trim();
  const placeUpper = place.toUpperCase();
  const compact = `${time} À ${placeUpper}`;

  if (place.length <= CITY_ONE_LINE_MAX && compact.length <= 28) {
    return { mode: 'one', line: compact };
  }
  return { mode: 'two', time, cityLine: `à ${place}` };
}

export function titleFontSize(title: string): { fontSize: string; lineHeight: string } {
  const len = title.length;
  if (len > 70) return { fontSize: '36px', lineHeight: '42px' };
  if (len > 48) return { fontSize: '42px', lineHeight: '48px' };
  if (len > 32) return { fontSize: '48px', lineHeight: '54px' };
  return { fontSize: '54px', lineHeight: '60px' };
}

/** Questrial title on ce-soir stories — larger than carousel */
export function storyTitleFontSize(title: string): { fontSize: string; lineHeight: string } {
  const len = title.length;
  if (len > 70) return { fontSize: '42px', lineHeight: '48px' };
  if (len > 48) return { fontSize: '48px', lineHeight: '54px' };
  if (len > 32) return { fontSize: '54px', lineHeight: '60px' };
  return { fontSize: '60px', lineHeight: '66px' };
}

/** Show cancellation reason only when it fits one short line */
export function shortCancellationReason(reason: string | null | undefined): string | null {
  if (!reason) return null;
  const t = reason.trim();
  if (t.length === 0 || t.length > 52) return null;
  return t;
}