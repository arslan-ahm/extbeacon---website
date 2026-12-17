'use client';

import gsap from 'gsap';
import { useEffect } from 'react';
import { getLenis } from '~/components/smooth-scroll/smooth-scroll';
import { useQuality } from '../quality-context';
import { STAGES, type StageName, stageIndex } from '../voxels/targets';
import {
  type ChapterBox,
  resolveMorph,
  type StageChange,
  withStageChange,
} from './chapters';
import { isWorldMode, sharpStore, worldState, worldStore } from './world-state';

const isStage = (name?: string): name is StageName =>
  !!name && (STAGES as readonly string[]).includes(name);

const stageOf = (el: HTMLElement) => {
  const name = el.dataset.stage;
  return isStage(name) ? stageIndex(name) : 0;
};

/**
 * Turns a page's chapters into the 3D world's state. Each element with
 * data-chapter names a stage (data-stage), a side (data-side) and optionally a
 * screen image (data-screen); every frame the scroll position is resolved
 * against them and written to worldState. A chapter's data-stage may change at
 * any time (the contact form does this when a message is sent): the change plays
 * as a timed morph. Nothing here renders.
 */
export function WorldDriver({
  rootId,
  introCap = 1,
  particles = true,
}: {
  rootId: string;
  /** Below 1, the pixels only part-gather: used for the 404 page's broken orb */
  introCap?: number;
  /** False on pages whose devices are the whole show: no voxel particles at all */
  particles?: boolean;
}) {
  const { tier } = useQuality();
  const live = tier !== 'static';

  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!live || !root) return;

    const html = document.documentElement;
    html.dataset.world = '';
    worldState.introCap = introCap;
    worldState.particles = particles;
    sharpStore.set(!particles);
    worldStore.set(true);

    let elements: HTMLElement[] = [];
    let boxes: ChapterBox[] = [];
    let change: StageChange | null = null;
    const measure = () => {
      elements = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
      boxes = elements.map(el => {
        const rect = el.getBoundingClientRect();
        return {
          top: rect.top + window.scrollY,
          height: rect.height,
          stage: stageOf(el),
          side: Number(el.dataset.side ?? 0),
        };
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(root);

    let lastY = window.scrollY;
    const tick = (time: number) => {
      // Pick up stage changes made in place, and time a morph for them
      boxes.forEach((box, i) => {
        const el = elements[i];
        if (!el) return;
        const stage = stageOf(el);
        if (stage !== box.stage) {
          change = { index: i, from: box.stage, start: time };
          box.stage = stage;
        }
      });
      const y = window.scrollY;
      Object.assign(
        worldState,
        withStageChange(resolveMorph(y, window.innerHeight, boxes), change, time)
      );
      const lenis = getLenis();
      worldState.velocity = lenis ? lenis.velocity : y - lastY;
      lastY = y;
      worldState.screen = elements[worldState.index]?.dataset.screen ?? null;
      const modeOf = (el?: HTMLElement) =>
        isWorldMode(el?.dataset.mode) ? el.dataset.mode : 'capture';
      worldState.mode = modeOf(elements[worldState.index]);
      worldState.prevMode = modeOf(elements[Math.max(0, worldState.index - 1)]);
    };
    gsap.ticker.add(tick);
    tick(gsap.ticker.time);

    return () => {
      gsap.ticker.remove(tick);
      resize.disconnect();
      worldStore.set(false);
      delete html.dataset.world;
      delete html.dataset.worldReady;
      // The pixels gather again the next time a world page opens
      worldState.intro = 0;
      worldState.introCap = 1;
      worldState.particles = true;
      sharpStore.set(false);
      worldState.mode = 'capture';
      worldState.prevMode = 'capture';
      worldState.demo = null;
      worldState.ready = false;
      worldState.velocity = 0;
    };
  }, [rootId, live, introCap, particles]);

  return null;
}
