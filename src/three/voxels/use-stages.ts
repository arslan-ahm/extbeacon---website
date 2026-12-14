'use client';

import { useEffect, useState } from 'react';
import { buildStages, type Stage } from './targets';

/**
 * The voxel stages for a field of `count`, built in a worker. Falls back to the
 * main thread if workers are unavailable, so the world always appears.
 */
export function useStages(count: number): Stage[] | null {
  const [stages, setStages] = useState<Stage[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    let worker: Worker | undefined;
    const done = (result: Stage[]) => {
      if (!cancelled) setStages(result);
    };
    try {
      worker = new Worker(new URL('./stages.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<Stage[]>) => {
        done(event.data);
        // One message is all it sends: free the thread
        worker?.terminate();
      };
      worker.onerror = () => done(buildStages(count));
      worker.postMessage({ count });
    } catch {
      done(buildStages(count));
    }
    return () => {
      cancelled = true;
      worker?.terminate();
    };
  }, [count]);

  return stages;
}
