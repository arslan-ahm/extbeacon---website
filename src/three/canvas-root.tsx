'use client';

import { PerformanceMonitor, View } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useSyncExternalStore } from 'react';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import styles from './canvas-root.module.css';
import { useQuality } from './quality-context';
import { World } from './world/world';
import { worldStore } from './world/world-state';

/**
 * The site's one WebGL canvas. On the home page it draws the continuous world as
 * the page's backdrop; elsewhere it draws each <SceneView> into its own rectangle.
 * Either way the whole site shares a single WebGL context.
 */
export default function CanvasRoot() {
  const { tier, degrade, setReady } = useQuality();
  const world = useSyncExternalStore(
    worldStore.subscribe,
    worldStore.getSnapshot,
    worldStore.getServerSnapshot
  );

  return (
    <Canvas
      className={styles.canvas}
      eventSource={document.body}
      eventPrefix="client"
      dpr={tier === 'high' ? [1, 2] : 1}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
      }}
      onCreated={() => requestAnimationFrame(() => setReady(true))}
      aria-hidden
    >
      {world ? <World /> : <View.Port />}
      {/*
        A low frame rate drops high -> low (DPR 1, no post-processing, fewer voxels).
        Only a machine that keeps struggling after that (flip-flopping) falls back to
        stills, so a slow first few frames while shaders compile can't switch 3D off.
      */}
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => {
          if (tier === 'high') degrade();
        }}
        onFallback={degrade}
      />
    </Canvas>
  );
}
