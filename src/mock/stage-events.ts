import type { MediaEvent } from '../types';
import { getMockThursdayWindowEvents } from './thursday-events';
import { isPureStage } from '../utils/thursday-stages';

/** Same asset as preview server (`public` or static mount). */
const MOCK_FLYER = '/assets/mock-flyer.jpg';

/** Pure stages + one combo for preview (combo must not appear in stage spotlight). */
export function getMockPureStageEvents(reference = new Date()): MediaEvent[] {
  const windowEvents = getMockThursdayWindowEvents(reference);
  const at = windowEvents[0]?.start_datetime ?? '2026-06-05T14:00:00';

  const day2 = at.replace(/T\d{2}:\d{2}:\d{2}/, 'T10:00:00');
  const day3 = at.replace(/T\d{2}:\d{2}:\d{2}/, 'T15:30:00');

  return [
    {
      id: 'mock-stage-bachata',
      title: 'Stage Bachata Sensual — tous niveaux',
      description: 'Workshop avec Ana & Marco. Tous niveaux bienvenus.',
      start_datetime: day2,
      end_datetime: day2.replace('T10:00:00', 'T13:00:00'),
      city: 'Biarritz',
      dance_types: [{ id: '2', slug: 'bachata', label_fr: 'Bachata' }],
      image_url: MOCK_FLYER,
      rsvp_count: 18,
      event_type: ['stage'],
      status: 'active',
    },
    {
      id: 'mock-stage-salsa',
      title: 'Initiation Salsa Cubaine',
      description: 'Cours débutant sur la journée.',
      start_datetime: at,
      end_datetime: at.replace(/T(\d{2}):/, (_, h) => `T${String(Number(h) + 3).padStart(2, '0')}:`),
      city: 'Bayonne',
      dance_types: [{ id: '1', slug: 'salsa', label_fr: 'Salsa' }],
      image_url: MOCK_FLYER,
      rsvp_count: 12,
      event_type: ['stage'],
      status: 'active',
    },
    {
      id: 'mock-stage-kiz',
      title: 'Week-end de stages Kizomba',
      start_datetime: day3,
      end_datetime: day3.replace('T15:30:00', 'T18:00:00'),
      city: 'Pau',
      dance_types: [{ id: '3', slug: 'kizomba', label_fr: 'Kizomba' }],
      image_url: MOCK_FLYER,
      rsvp_count: 9,
      event_type: ['stage'],
      status: 'active',
    },
    {
      id: 'mock-stage-combo',
      title: 'Stage + Soirée SBK',
      description: 'Cours puis fiesta.',
      start_datetime: at,
      end_datetime: at,
      city: 'Anglet',
      dance_types: [
        { id: '1', slug: 'salsa', label_fr: 'Salsa' },
        { id: '2', slug: 'bachata', label_fr: 'Bachata' },
      ],
      event_type: ['stage', 'soirée'],
      status: 'active',
    },
  ];
}

export function mockStageSpotlightPool(reference = new Date()): MediaEvent[] {
  return getMockPureStageEvents(reference).filter(isPureStage);
}