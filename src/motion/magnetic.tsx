'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import styles from './magnetic.module.css';
import { magneticOffset } from './magnetic-offset';

/**
 * Leans its child towards a nearby pointer and springs back when it leaves, as
 * feedback that the target is live. Fine pointers only; off under reduced motion.
 * Writes transforms directly, so it never re-renders React.
 */
export function Magnetic({
  children,
  strength = 0.35,
  max = 14,
  className,
}: {
  children: ReactNode;
  strength?: number;
  max?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    let frame = 0;
    let goal = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const step = () => {
      current.x += (goal.x - current.x) * 0.18;
      current.y += (goal.y - current.y) * 0.18;
      el.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
      const settled =
        Math.abs(goal.x - current.x) < 0.05 && Math.abs(goal.y - current.y) < 0.05;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (event: PointerEvent) => {
      goal = magneticOffset(
        event.clientX,
        event.clientY,
        el.getBoundingClientRect(),
        strength,
        max
      );
      kick();
    };
    const onLeave = () => {
      goal = { x: 0, y: 0 };
      kick();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.transform = '';
    };
  }, [strength, max]);

  return (
    <span
      ref={ref}
      className={className ? `${styles.magnetic} ${className}` : styles.magnetic}
    >
      {children}
    </span>
  );
}
