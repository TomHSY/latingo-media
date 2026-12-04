/**
 * Reserved flyer frames on the cream paper (px at 1080 canvas).
 * Posters use object-fit: contain inside these max bounds — never crop, never overflow.
 */
export type FlyerSlot = { maxWidth: number; maxHeight: number };

/** Carousel event slide — 1080×1350 */
export const CAROUSEL_FLYER_SLOT: FlyerSlot = { maxWidth: 688, maxHeight: 580 };

/** Ce soir story — 1080×1920 (uses flex band height up to maxHeight) */
export const STORY_FLYER_SLOT: FlyerSlot = { maxWidth: 720, maxHeight: 980 };