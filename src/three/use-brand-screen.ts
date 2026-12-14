'use client';

import { useEffect, useMemo } from 'react';
import { createBrandScreen } from './brand-screen';

/** Screen sizes for the brand art (smaller than captures; it's flat colour and type). */
export const BRAND_SCREEN_SIZE = {
  laptop: [1600, 1000],
  tablet: [1180, 820],
  phone: [645, 1398],
} as const;

/** A brand-screen texture for one device, disposed when the scene unmounts. */
export function useBrandScreen(device: keyof typeof BRAND_SCREEN_SIZE, label?: string) {
  const texture = useMemo(() => {
    const [width, height] = BRAND_SCREEN_SIZE[device];
    return createBrandScreen(width, height, { label });
  }, [device, label]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
