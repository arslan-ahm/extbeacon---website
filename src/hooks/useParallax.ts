'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

export function useParallax(multiplier: number, onChange: (value: number) => void) {
  const reduceMotion = useReducedMotion();
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    let ticking = false;
    let animationFrame: number | undefined;

    const animate = () => {
      const { innerHeight } = window;
      const offsetValue = Math.max(0, window.scrollY) * multiplier;
      const clampedOffsetValue = Math.max(
        -innerHeight,
        Math.min(innerHeight, offsetValue)
      );
      onChangeRef.current(clampedOffsetValue);
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        animationFrame = requestAnimationFrame(animate);
      }
    };

    if (!reduceMotion) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
    };
  }, [multiplier, reduceMotion]);
}
