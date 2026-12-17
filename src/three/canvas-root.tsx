'use client';

import { PerformanceMonitor, View } from '@react-three/drei';
import { Canvas, type RootState } from '@react-three/fiber';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import styles from './canvas-root.module.css';
import { RECOVERY_DELAY_MS, recordContextLoss } from './context-recovery';
import { useQuality } from './quality-context';
import { World } from './world/world';
import { sharpStore, worldStore } from './world/world-state';

/**
 * The site's one WebGL canvas. On the home page it draws the continuous world as
 * the page's backdrop; elsewhere it draws each <SceneView> into its own rectangle.
 * Either way the whole site shares a single WebGL context.
 *
 * When the browser drops that context, the canvas is remounted to get a new one, so
 * the 3D can never stay blank. If the drops keep coming, the page falls back to the
 * still images for the rest of the visit.
 */
export default function CanvasRoot() {
  const { tier, degrade, setReady, giveUp } = useQuality();
  const world = useSyncExternalStore(
    worldStore.subscribe,
    worldStore.getSnapshot,
    worldStore.getServerSnapshot
  );

  // Device-only pages (no particles) are light enough to draw at full sharpness
  const sharp = useSyncExternalStore(
    sharpStore.subscribe,
    sharpStore.getSnapshot,
    sharpStore.getServerSnapshot
  );

  // Bumping this remounts <Canvas>, which creates a fresh WebGL context
  const [generation, setGeneration] = useState(0);
  // 0..1 from PerformanceMonitor; scales resolution down on a machine that is struggling
  const [perf, setPerf] = useState(1);
  const lossHistory = useRef<number[]>([]);
  const detach = useRef<() => void>(() => {});

  useEffect(() => () => detach.current(), []);

  const onCreated = (state: RootState) => {
    detach.current();
    detach.current = watchContext(state.gl.domElement, state.gl.getContext(), {
      onLost: () => {
        const { history, action } = recordContextLoss(lossHistory.current, Date.now());
        lossHistory.current = history;
        if (action === 'give-up') {
          giveUp();
          return false;
        }
        return true;
      },
      onRemount: () => setGeneration(current => current + 1),
    });
    requestAnimationFrame(() => setReady(true));
  };

  return (
    <Canvas
      key={generation}
      className={styles.canvas}
      eventSource={document.body}
      eventPrefix="client"
      dpr={
        tier === 'high' ? [1, 1 + perf] : sharp ? [1, 1 + 0.5 * perf] : 0.6 + 0.4 * perf
      }
      gl={{
        // Edges of the devices need it. The voxel pages are the heavy ones, and they
        // stay light on a weak GPU through a lower resolution instead.
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
      }}
      onCreated={onCreated}
      aria-hidden
    >
      {world ? <World /> : <View.Port />}
      {/*
        A low frame rate drops high -> low (DPR 1, no post-processing, fewer voxels).
        Only a machine that keeps struggling after that (flip-flopping) falls back to
        stills, so a slow first few frames while shaders compile can't switch 3D off.
      */}
      <PerformanceMonitor
        onChange={({ factor }) => setPerf(factor)}
        flipflops={3}
        onDecline={() => {
          if (tier === 'high') degrade();
        }}
        onFallback={degrade}
      />
    </Canvas>
  );
}

interface ContextWatch {
  /** Called on a loss. Return false to stop watching (the caller has given up on WebGL). */
  onLost: () => boolean;
  /** Remount the canvas: the context is still gone and the page is visible */
  onRemount: () => void;
}

/**
 * Listens for context loss on one canvas. The browser may restore the context by
 * itself, so we wait RECOVERY_DELAY_MS; if it is still lost then, we remount. A hidden
 * tab waits until it is shown, since browsers restore contexts for visible pages.
 * Returns the cleanup that removes every listener and timer.
 */
function watchContext(
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  watch: ContextWatch
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onVisible: (() => void) | undefined;

  const clear = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (onVisible) document.removeEventListener('visibilitychange', onVisible);
    onVisible = undefined;
  };

  const remountWhenVisible = () => {
    if (!document.hidden) {
      clear();
      if (gl.isContextLost()) watch.onRemount();
      return;
    }
    onVisible = remountWhenVisible;
    document.addEventListener('visibilitychange', remountWhenVisible);
  };

  const onLost = (event: Event) => {
    // Without this the browser will never try to restore the context
    event.preventDefault();
    clear();
    if (!watch.onLost()) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (gl.isContextLost()) remountWhenVisible();
    }, RECOVERY_DELAY_MS);
  };

  const onRestored = () => clear();

  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  return () => {
    clear();
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
  };
}
