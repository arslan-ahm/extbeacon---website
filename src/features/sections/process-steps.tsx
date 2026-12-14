'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { pillarIndex } from '~/three/world/camera-poses';
import styles from './chapters.module.css';

gsap.registerPlugin(ScrollTrigger);

interface Step {
  title: string;
  description: string;
}

/**
 * The four process steps. While the process chapter scrolls, the step whose
 * pillar the camera is passing is marked current; it uses the same split of the
 * chapter as the 3D (pillarIndex), so text and pillar always agree.
 */
export function ProcessSteps({ steps, trigger }: { steps: Step[]; trigger: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const list = ref.current;
    const chapter = document.querySelector(trigger);
    if (!list || !chapter) return;
    const items = Array.from(list.children) as HTMLElement[];
    const mark = (index: number) => {
      items.forEach((item, i) => {
        item.toggleAttribute('data-current', i === index);
        item.toggleAttribute('data-done', i < index);
      });
    };
    mark(0);
    const st = ScrollTrigger.create({
      trigger: chapter,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => mark(pillarIndex(self.progress)),
    });
    return () => st.kill();
  }, [trigger]);

  return (
    <ol ref={ref} className={styles.steps}>
      {steps.map(step => (
        <li key={step.title} className={styles.step}>
          <h3 className={styles.stepTitle}>{step.title}</h3>
          <p className={styles.stepBody}>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
