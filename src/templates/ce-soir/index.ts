import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { PartyStoryCard } from '../../components/party';
import type { MediaEvent } from '../../types';

export { ClosingStory } from './closing';
export type { ClosingStoryProps } from './closing';

export interface EventStoryProps {
  event: MediaEvent;
  pinBase64: string;
}

export function EventStory({ event, pinBase64 }: EventStoryProps) {
  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(PartyStoryCard, {
      event,
      pinBase64,
      variant: event.status === 'cancelled' ? 'cancelled' : 'default',
    })
  );
}