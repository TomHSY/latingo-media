import React from 'react';
import type { LayoutTheme } from '../../tokens/party';
import { BaseLayout } from './BaseLayout';

export interface CarouselSlideLayoutProps {
  /** Optional in the type so React.createElement(Layout, props, ...children) typechecks under React 19. */
  children?: React.ReactNode;
  showWatermark?: boolean;
  theme?: LayoutTheme;
}

/**
 * Carousel slide layout — 1080×1350px (4:5 portrait).
 * Used for Instagram carousels.
 */
export function CarouselSlideLayout({ children, showWatermark = true, theme = 'noche' }: CarouselSlideLayoutProps) {
  return (
    <BaseLayout format="carousel" showWatermark={showWatermark} theme={theme}>
      {children}
    </BaseLayout>
  );
}
