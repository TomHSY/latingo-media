import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { PartyStoryCard } from '../../components/party';
import type { MediaEvent } from '../../types';
import { officialSealForEvent, type OfficialSealLook } from '../../components/party/official-seal';

export { ClosingStory } from './closing';
export type { ClosingStoryProps } from './closing';

export interface EventStoryProps {
  event: MediaEvent;
  officialSeal?: OfficialSealLook;
}

export function EventStory({ event, officialSeal }: EventStoryProps) {
  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(PartyStoryCard, {
      event,
      variant: event.status === 'cancelled' ? 'cancelled' : 'default',
      officialSeal: officialSealForEvent(event, officialSeal),
    })
  );
}