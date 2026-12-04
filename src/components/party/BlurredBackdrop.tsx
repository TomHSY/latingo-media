import React from 'react';
import { partyColors } from '../../tokens/party';

interface BlurredBackdropProps {
  imageUrl: string | null;
  dimmer?: number;
}

export function BlurredBackdrop({ imageUrl, dimmer = 0.45 }: BlurredBackdropProps) {
  return React.createElement(
    'div',
    { style: { position: 'absolute', inset: 0, overflow: 'hidden', background: partyColors.ink } },
    imageUrl
      ? React.createElement('img', {
          src: imageUrl,
          alt: '',
          decoding: 'async',
          loading: 'lazy',
          style: {
            position: 'absolute',
            top: '-24px',
            left: '-24px',
            width: 'calc(100% + 48px)',
            height: 'calc(100% + 48px)',
            objectFit: 'cover',
            filter: 'blur(28px) brightness(0.45) saturate(1.15)',
          },
        })
      : null,
    React.createElement('div', {
      style: {
        position: 'absolute',
        inset: 0,
        background: `rgba(11,11,11,${dimmer})`,
      },
    })
  );
}