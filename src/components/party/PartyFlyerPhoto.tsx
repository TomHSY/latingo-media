import React from 'react';
import { CancelledCrossOverlay, WashiTape } from './decor';
import type { FlyerSlot } from './flyer-slot';

interface PartyFlyerPhotoProps {
  src: string;
  slot: FlyerSlot;
  /** When true, grow up to slot.maxHeight inside a flex middle band */
  fillAvailable?: boolean;
  cancelled?: boolean;
  shadow?: string;
  /** Stacked on the flyer image (e.g. Officiel seal). */
  cornerOverlay?: React.ReactNode;
}

/**
 * Flyer in a fixed max frame: scales down to fit, never crops, never spills outside slot.
 */
export function PartyFlyerPhoto({
  src,
  slot,
  fillAvailable,
  cancelled,
  shadow = '0 8px 20px rgba(0,0,0,0.2)',
  cornerOverlay,
}: PartyFlyerPhotoProps) {
  const imgStyle: React.CSSProperties = {
    gridArea: '1 / 1',
    maxWidth: slot.maxWidth,
    maxHeight: slot.maxHeight,
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
    objectPosition: 'center',
    display: 'block',
    boxShadow: shadow,
  };

  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        width: '100%',
        maxWidth: slot.maxWidth,
        height: fillAvailable ? '100%' : slot.maxHeight,
        maxHeight: slot.maxHeight,
        minHeight: fillAvailable ? 0 : undefined,
        flexShrink: fillAvailable ? 1 : 0,
        display: 'grid',
        placeItems: 'center',
        marginLeft: 'auto',
        marginRight: 'auto',
      },
    },
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'max-content',
          gridTemplateRows: 'max-content',
          overflow: 'visible',
        },
      },
      React.createElement(WashiTape),
      React.createElement('img', {
        src,
        alt: '',
        decoding: 'sync',
        loading: 'eager',
        style: imgStyle,
      }),
      cancelled ? React.createElement(CancelledCrossOverlay) : null,
      cornerOverlay ?? null
    )
  );
}