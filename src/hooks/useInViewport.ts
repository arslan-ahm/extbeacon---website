'use client';

import { type RefObject, useEffect, useState } from 'react';

export function useInViewport(
  elementRef: RefObject<Element | null>,
  unobserveOnIntersect = false,
  options: IntersectionObserverInit = {},
  shouldObserve = true
): boolean {
  const [intersect, setIntersect] = useState(false);
  const [isUnobserved, setIsUnobserved] = useState(false);
  const { root, rootMargin, threshold } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const { isIntersecting, target } = entry;

        setIntersect(isIntersecting);

        if (isIntersecting && unobserveOnIntersect) {
          observer.unobserve(target);
          setIsUnobserved(true);
        }
      },
      { root, rootMargin, threshold }
    );

    if (!isUnobserved && shouldObserve) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [
    elementRef,
    unobserveOnIntersect,
    root,
    rootMargin,
    threshold,
    isUnobserved,
    shouldObserve,
  ]);

  return intersect;
}
