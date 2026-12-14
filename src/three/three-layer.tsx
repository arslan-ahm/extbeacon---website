'use client';

import dynamic from 'next/dynamic';
import { useQuality } from './quality-context';

// three.js and R3F load only after first paint, and never for the static tier
const CanvasRoot = dynamic(() => import('./canvas-root'), { ssr: false });

export function ThreeLayer() {
  const { tier } = useQuality();
  return tier === 'static' ? null : <CanvasRoot />;
}
