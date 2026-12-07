import type { partyAssetUris } from '../../components/party/assets';

export type StoreDoodleKey = keyof typeof partyAssetUris;
export type StoreCorner = 'left' | 'right';

export interface StoreSlide {
  /** Filename stem, e.g. "01-discover" */
  id: string;
  /** File inside landing/public/images/ */
  imageFile: string;
  headline: string;
  subline: string;
  doodle: StoreDoodleKey;
  corner: StoreCorner;
  /** Slight rotation in degrees for the Pack1 doodle */
  rotate: number;
}

export const STORE_SLIDES: readonly StoreSlide[] = [
  {
    id: '01-discover',
    imageFile: 'screenshot-discover.jpg',
    headline: 'Où sortir danser',
    subline: 'Toutes les soirées SBK, au même endroit.',
    doodle: 'coupleDoodle',
    corner: 'right',
    rotate: 8,
  },
  {
    id: '02-map',
    imageFile: 'screenshot-map.jpg',
    headline: 'Des soirées partout autour de toi',
    subline: 'Pays-Basque, Landes, Béarn et plus!',
    doodle: 'pin',
    corner: 'left',
    rotate: -10,
  },
  {
    id: '03-classes',
    imageFile: 'screenshot-classes.jpg',
    headline: 'Choisis tes cours',
    subline: 'Par ville, par style, par niveau.',
    doodle: 'notes',
    corner: 'right',
    rotate: 26,
  },
  {
    id: '04-agenda',
    imageFile: 'screenshot-agenda.jpg',
    headline: 'Crée ton agenda de danse',
    subline: 'Tes soirées favorites, enregistrées',
    doodle: 'heartSalsa',
    corner: 'left',
    rotate: -9,
  },
  {
    id: '05-radar',
    imageFile: 'screenshot-radar.jpg',
    headline: 'On te prévient des nouvelles soirées',
    subline: 'Ne rate plus rien !',
    doodle: 'drum',
    corner: 'right',
    rotate: 8,
  },
  {
    id: '06-event',
    imageFile: 'screenshot-event.jpg',
    headline: 'Toutes les infos au même endroit',
    subline: 'Date, lieu, style..',
    doodle: 'stars',
    corner: 'left',
    rotate: -8,
  },
] as const;

export const FEATURE_GRAPHIC_COPY = {
  headline: 'Où sortir danser',
  subline: 'Salsa · Bachata · Kizomba',
} as const;

export interface ClosingPillar {
  title: string;
  description: string;
  doodle: StoreDoodleKey;
}

export const CLOSING_SLIDE_COPY = {
  id: '07-closing',
  headline: 'Créée par un danseur, pour les danseurs',
  subline: 'Fini de chercher dans 10 groupes WhatsApp et Facebook !',
  pillars: [
    {
      title: '100 % gratuit',
      description: 'Sans pub',
      doodle: 'heartSalsa',
    },
    {
      title: 'Accès rapide',
      description: "Ouvre l'app, vois où sortir ce soir.",
      doodle: 'pin',
    },
    {
      title: 'Mis à jour en permanence',
      description: 'Soirées, cours et annulations.',
      doodle: 'stars',
    },
  ] as readonly ClosingPillar[],
  organizerLine: "Tu organises des évènements ? Référence tes soirées gratuitement dans l'app.",
} as const;
