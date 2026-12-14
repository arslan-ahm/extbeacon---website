'use client';

import { View } from '@react-three/drei';
import type { ReactNode } from 'react';
import { classes } from '~/utils/style';
import { useQuality } from './quality-context';
import styles from './scene-view.module.css';

interface SceneViewProps {
  /** What the scene shows, for screen readers (the canvas itself is aria-hidden) */
  label: string;
  /** Shown for the static tier, before 3D loads, and to search engines */
  fallback: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * A rectangle in the page that the shared canvas draws a 3D scene into.
 * The fallback is always in the DOM underneath, so there is no blank box while
 * three.js loads, and the static tier is simply "fallback only".
 */
export function SceneView({ label, fallback, className, children }: SceneViewProps) {
  const { tier, ready } = useQuality();
  const live = tier !== 'static';

  return (
    <div className={classes(styles.scene, className)} role="img" aria-label={label}>
      <div className={styles.fallback} data-hidden={ready}>
        {fallback}
      </div>
      {live && <View className={styles.view}>{children}</View>}
    </div>
  );
}
