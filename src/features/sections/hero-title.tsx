'use client';

import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useLayoutEffect, useRef } from 'react';
import { onIntro } from '~/motion/intro';

gsap.registerPlugin(SplitText);

/**
 * The hero headline. On the page-load moment its letters rise out of masked lines
 * in a quick wave, then the rest of the hero (data-hero-follow) fades up after it.
 * The text is in the DOM from the first byte; only its entrance is animated.
 */
export function HeroTitle({
  text,
  className,
  waitForIntro = true,
  id,
  size,
}: {
  text: string;
  className?: string;
  /** Home waits for its preloader; other pages play the entrance on arrival */
  waitForIntro?: boolean;
  id?: string;
  size?: 'page';
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const followers = document.querySelectorAll<HTMLElement>('[data-hero-follow]');
    if (reduce) return;

    // Hidden until the intro plays, so nothing flashes before the preloader clears
    gsap.set(el, { autoAlpha: 0 });
    gsap.set(followers, { autoAlpha: 0, y: 16 });

    let split: SplitText | undefined;
    let timeline: gsap.core.Timeline | undefined;
    const play = () => {
      split = SplitText.create(el, { type: 'lines,chars', mask: 'lines', aria: 'auto' });
      gsap.set(el, { autoAlpha: 1 });
      timeline = gsap
        .timeline({ delay: 0.15 })
        .from(split.chars, {
          yPercent: 110,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.028,
        })
        .to(
          followers,
          { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 },
          0.45
        );
    };
    let off = () => {};
    if (waitForIntro) off = onIntro(play);
    else play();

    return () => {
      off();
      timeline?.kill();
      split?.revert();
      gsap.set([el, ...followers], { clearProps: 'all' });
    };
  }, [waitForIntro]);

  return (
    <h1 ref={ref} id={id} className={className} data-size={size}>
      {text}
    </h1>
  );
}
