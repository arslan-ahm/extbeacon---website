'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  finishNavigation,
  isPageNavigationClick,
  startNavigation,
  useNavigationStatus,
} from '~/lib/navigation-state';
import styles from './progress.module.css';

/** Starts the navigation flag on in-app link clicks and clears it when the route changes. */
function useNavigationEvents() {
  const pathname = usePathname();

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a');
      if (!anchor) return;
      const shouldStart = isPageNavigationClick(
        {
          href: anchor.href,
          target: anchor.target,
          hasDownload: anchor.hasAttribute('download'),
        },
        event,
        window.location
      );
      if (shouldStart) startNavigation();
    };

    // Capture phase: next/link calls preventDefault() in its own handler, so a
    // bubbling listener would always see the click as already cancelled.
    document.addEventListener('click', handleClick, { capture: true });
    return () => document.removeEventListener('click', handleClick, { capture: true });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs whenever the route changes
  useEffect(() => {
    finishNavigation();
  }, [pathname]);
}

export function Progress() {
  useNavigationEvents();
  const state = useNavigationStatus();
  const [animationComplete, setAnimationComplete] = useState(false);
  const [visible, setVisible] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timeout.current);

    if (state !== 'idle') {
      timeout.current = setTimeout(() => {
        setVisible(true);
      }, 500);
    } else if (animationComplete) {
      timeout.current = setTimeout(() => {
        setVisible(false);
      }, 300);
    }

    return () => clearTimeout(timeout.current);
  }, [state, animationComplete]);

  useEffect(() => {
    if (!progressRef.current) return;

    if (state !== 'idle') {
      setAnimationComplete(false);
      return;
    }

    const controller = new AbortController();

    Promise.all(
      progressRef.current
        .getAnimations({ subtree: true })
        .map(animation => animation.finished)
    )
      .then(() => {
        if (controller.signal.aborted) return;
        setAnimationComplete(true);
      })
      .catch(() => {
        // Animations are cancelled when navigation restarts; nothing to do.
      });

    return () => {
      controller.abort();
    };
  }, [state]);

  return (
    <div
      className={styles.progress}
      data-status={state}
      data-visible={visible}
      data-complete={animationComplete}
      ref={progressRef}
    />
  );
}
