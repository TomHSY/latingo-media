import React from 'react';
import type { LayoutTheme } from '../../tokens/party';
import { BaseLayout } from './BaseLayout';

export interface StoryLayoutProps {
  /** Optional in the type so React.createElement(Layout, props, ...children) typechecks under React 19. */
  children?: React.ReactNode;
  showWatermark?: boolean;
  theme?: LayoutTheme;
}

/**
 * Story layout — 1080×1920px (9:16 portrait).
 * Used for Instagram/Facebook stories.
 */
export function StoryLayout({ children, showWatermark = true, theme = 'noche' }: StoryLayoutProps) {
  return (
    <BaseLayout format="story" showWatermark={showWatermark} theme={theme}>
      {children}
    </BaseLayout>
  );
}
