import React from 'react';
import { getDanceType, sortDanceTypes } from '../tokens/dance-types';
import { partyColors, partyTypography } from '../tokens/party';
import type { EventDanceType } from '../types';

type NochePillSize = 'sm' | 'md' | 'lg';
type PartyPillSize = NochePillSize | 'xl' | 'xs';

interface DanceTypePillProps {
  danceType: EventDanceType;
  size?: NochePillSize;
}

interface PartyDanceTypePillProps {
  danceType: EventDanceType;
  size?: PartyPillSize;
  /** Stretch pill in a single-row flex row (stories footer). */
  expand?: boolean;
}

const sizeStyles = {
  sm: { fontSize: '12px', padding: '4px 10px', borderRadius: '10px' },
  md: { fontSize: '14px', padding: '5px 12px', borderRadius: '12px' },
  lg: { fontSize: '22px', padding: '9px 20px', borderRadius: '16px' },
};

export function DanceTypePill({ danceType, size = 'md' }: DanceTypePillProps) {
  const typeInfo = getDanceType(danceType.slug);
  const sizeStyle = sizeStyles[size];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        color: typeInfo.accent,
        fontWeight: 600,
        fontFamily: "'DM Sans', sans-serif",
        whiteSpace: 'nowrap',
        ...sizeStyle,
      }}
    >
      {typeInfo.label_fr}
    </span>
  );
}

interface DanceTypePillsProps {
  danceTypes: EventDanceType[];
  size?: NochePillSize;
  gap?: string;
}

interface PartyDanceTypePillsProps {
  danceTypes: EventDanceType[];
  size?: PartyPillSize;
  gap?: string;
  /** One row, auto-shrink size, expand when ≤3 pills */
  layout?: 'wrap' | 'row';
}

function partyRowPillSize(count: number, preferred: PartyPillSize): PartyPillSize {
  if (count <= 2) return preferred === 'xl' ? 'xl' : 'lg';
  if (count === 3) return 'lg';
  return 'xs';
}

export function DanceTypePills({ danceTypes, size = 'md', gap = '6px' }: DanceTypePillsProps) {
  const ordered = sortDanceTypes(danceTypes);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap }}>
      {ordered.map((dt) => (
        <DanceTypePill key={dt.slug} danceType={dt} size={size} />
      ))}
    </div>
  );
}

const partyPillSizes = {
  xs: { fontSize: '24px', padding: '9px 12px', borderRadius: '28px' },
  sm: { fontSize: '28px', padding: '12px 24px', borderRadius: '32px' },
  md: { fontSize: '36px', padding: '14px 28px', borderRadius: '38px' },
  lg: { fontSize: '42px', padding: '16px 32px', borderRadius: '42px' },
  xl: { fontSize: '46px', padding: '17px 34px', borderRadius: '44px' },
} as const;

export function PartyFilledDanceTypePill({ danceType, size = 'lg', expand }: PartyDanceTypePillProps) {
  const typeInfo = getDanceType(danceType.slug);
  const sizeStyle = partyPillSizes[size];

  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: expand ? '100%' : undefined,
        minWidth: expand ? 0 : undefined,
        maxWidth: expand ? '100%' : undefined,
        overflow: expand ? 'hidden' : undefined,
        textOverflow: expand ? 'ellipsis' : undefined,
        backgroundColor: partyColors.ink,
        color: typeInfo.accent,
        fontFamily: partyTypography.body,
        fontWeight: 400,
        textTransform: 'capitalize',
        whiteSpace: 'nowrap',
        ...sizeStyle,
      }}
    >
      {typeInfo.label_fr}
    </span>
  );
}

export function PartyFilledDanceTypePills({
  danceTypes,
  size = 'lg',
  gap = '10px',
  layout = 'row',
}: PartyDanceTypePillsProps) {
  const ordered = sortDanceTypes(danceTypes);
  const singleRow = layout === 'row';
  const count = ordered.length;
  const effectiveSize = singleRow ? partyRowPillSize(count, size) : size;
  const rowGap = singleRow && count >= 4 ? '6px' : gap;

  return (
    <div
      style={
        singleRow
          ? {
              display: 'grid',
              width: '100%',
              gridTemplateColumns: `repeat(${Math.max(count, 1)}, minmax(0, 1fr))`,
              gap: rowGap,
              alignItems: 'stretch',
            }
          : {
              display: 'flex',
              flexWrap: 'wrap',
              gap,
              justifyContent: 'center',
            }
      }
    >
      {ordered.map((dt) => (
        <PartyFilledDanceTypePill
          key={dt.slug}
          danceType={dt}
          size={effectiveSize}
          expand={singleRow}
        />
      ))}
    </div>
  );
}
