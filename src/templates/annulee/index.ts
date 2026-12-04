import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { PartyStoryCard } from '../../components/party';
import type { MediaEvent } from '../../types';

export interface CancelledStoryProps {
  event: MediaEvent;
  pinBase64: string;
}

export function CancelledStory({ event, pinBase64 }: CancelledStoryProps) {
  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(PartyStoryCard, { event, pinBase64, variant: 'cancelled' })
  );
}