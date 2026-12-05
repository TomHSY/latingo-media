import React from 'react';
import { partyColors } from '../../tokens/party';
import { PartyFilledDanceTypePills } from '../DanceTypePill';
import type { EventDanceType } from '../../types';
import { CAROUSEL_FLYER_SLOT } from './flyer-slot';
import { PartyFlyerPhoto } from './PartyFlyerPhoto';
import { CoupleCarouselBadge, StarBadge, paperSheetStyle } from './decor';
import { titleFontSize } from './story-time-city';
import { OfficialSealCorner, type OfficialSealLook } from './official-seal';

/** TRIAL: set true to restore star + white couple badge */
const CAROUSEL_USE_STAR_BADGE = false;

interface PartyCarouselSheetProps {
  childrenTop?: React.ReactNode;
  title: string;
  imageSrc: string | null;
  imageDimmed?: boolean;
  imageOverlay?: React.ReactNode;
  footerCapsule?: React.ReactNode;
  danceTypes: EventDanceType[];
  showStar?: boolean;
  officialSeal?: OfficialSealLook;
}

export function PartyCarouselSheet({
  childrenTop,
  title,
  imageSrc,
  imageDimmed,
  imageOverlay,
  footerCapsule,
  danceTypes,
  showStar = true,
  officialSeal,
}: PartyCarouselSheetProps) {
  const titleStyle = titleFontSize(title);

  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        width: '100%',
        maxWidth: 760,
        margin: '0 auto',
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      },
    },
    showStar && CAROUSEL_USE_STAR_BADGE ? React.createElement(StarBadge) : null,
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          width: '100%',
          flex: 1,
          minHeight: 0,
          padding: '200px 32px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...paperSheetStyle({ torn: true }),
        },
      },
      showStar && !CAROUSEL_USE_STAR_BADGE ? React.createElement(CoupleCarouselBadge) : null,
      childrenTop,
      React.createElement(
        'h2',
        {
          className: 'questrial',
          style: {
            color: partyColors.ink,
            fontWeight: 400,
            textAlign: 'center',
            margin: '12px 8px 12px',
            width: 'calc(100% - 16px)',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            flexShrink: 0,
            ...titleStyle,
          },
        },
        title
      ),
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            width: '100%',
            flex: '1 1 auto',
            minHeight: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
            opacity: imageDimmed ? 0.55 : 1,
          },
        },
        imageSrc
          ? React.createElement(PartyFlyerPhoto, {
              src: imageSrc,
              slot: CAROUSEL_FLYER_SLOT,
              fillAvailable: true,
              cornerOverlay: officialSeal
                ? React.createElement(OfficialSealCorner, { look: officialSeal, size: 'carousel' })
                : undefined,
            })
          : null,
        imageOverlay
      ),
      footerCapsule,
      React.createElement(
        'div',
        {
          style: {
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            zIndex: 3,
            flexShrink: 0,
            marginTop: 'auto',
            paddingTop: 8,
          },
        },
        React.createElement(PartyFilledDanceTypePills, { danceTypes, gap: '10px', layout: 'row' })
      )
    )
  );
}