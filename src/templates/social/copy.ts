export const FACEBOOK_COVER_COPY = {
  headline: 'Où sortir danser',
  subline: 'Salsa · Bachata · Kizomba',
  inkSubline: 'Pays Basque · Landes · Béarn',
} as const;

/** Step 1: canvas color studies behind the salmon + black-couple avatar. */
export type FacebookCoverVariant = 'cream' | 'ink' | 'salmon';

export const FACEBOOK_COVER_VARIANTS: readonly {
  id: FacebookCoverVariant;
  slug: string;
  label: string;
}[] = [
  { id: 'cream', slug: 'canvas-cream', label: 'Cream — type + doodles' },
  { id: 'ink', slug: 'canvas-ink', label: 'Ink — night pass' },
  { id: 'salmon', slug: 'canvas-salmon', label: 'Salmon — type + doodles' },
];