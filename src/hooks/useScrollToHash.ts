'use client';

import { useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useCallback, useRef } from 'react';

export function useScrollToHash() {
  const scrollTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const scrollToHash = useCallback(
    (hash: string, onDone?: () => void) => {
      const id = hash.split('#')[1];
      if (!id) return;
      const targetElement = document.getElementById(id);
      if (!targetElement) return;

      targetElement.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });

      const handleScroll = () => {
        clearTimeout(scrollTimeout.current);

        scrollTimeout.current = setTimeout(() => {
          window.removeEventListener('scroll', handleScroll);

          if (window.location.pathname === pathname) {
            onDone?.();
            // Update the URL hash without triggering a navigation or scroll jump
            window.history.replaceState(window.history.state, '', `${pathname}#${id}`);
            window.dispatchEvent(new HashChangeEvent('hashchange'));
          }
        }, 50);
      };

      window.addEventListener('scroll', handleScroll);

      return () => {
        window.removeEventListener('scroll', handleScroll);
        clearTimeout(scrollTimeout.current);
      };
    },
    [reduceMotion, pathname]
  );

  return scrollToHash;
}
