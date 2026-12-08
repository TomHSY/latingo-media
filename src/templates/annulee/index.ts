import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { PartyStoryCard } from '../../components/party';
import type { MediaEvent } from '../../types';

export interface CancelledStoryProps {
  event: MediaEvent;
}

export function CancelledStory({ event }: CancelledStoryProps) {
  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(PartyStoryCard, { event, variant: 'cancelled' })
  );
}