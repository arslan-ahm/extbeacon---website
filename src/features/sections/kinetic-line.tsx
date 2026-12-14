'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

/**
 * A line that lights up word by word as its chapter scrolls, so the sentence is
 * read at the same pace the pixels assemble behind it. Every word is real text;
 * under reduced motion the line is simply shown.
 */
export function KineticLine({
  text,
  className,
  trigger,
}: {
  text: string;
  className?: string;
  /** Selector for the scrolling chapter that drives the line */
  trigger: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const spans = el.querySelectorAll('[data-word]');
    const tween = gsap.fromTo(
      spans,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: {
          trigger: document.querySelector(trigger) ?? el,
          start: 'top 70%',
          end: 'bottom 85%',
          scrub: 0.6,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(spans, { clearProps: 'opacity' });
    };
  }, [trigger]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: words of a fixed sentence never reorder
        <span key={i} data-word>
          {word}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
