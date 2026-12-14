'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);

let instance: Lenis | null = null;

/** The running Lenis instance, or null where native scrolling is kept. */
export const getLenis = () => instance;

/**
 * Smooth wheel scrolling on desktop, driven by GSAP's ticker so ScrollTrigger,
 * Lenis and the 3D world all advance on the same frame. Touch devices keep native
 * momentum, and reduced motion keeps the browser's own scrolling. In-page anchor
 * links glide, offset for the floating navbar.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || coarse) return;

    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -96 }, autoRaf: false });
    instance = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return null;
}
