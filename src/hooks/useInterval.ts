'use client';

import { useEffect, useRef } from 'react';

export function useInterval(callback: () => void, delay: number | null, reset?: unknown) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: `reset` restarts the interval on purpose
  useEffect(() => {
    if (delay === null) return;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay, reset]);
}
