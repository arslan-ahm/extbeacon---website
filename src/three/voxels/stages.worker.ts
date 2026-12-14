/// <reference lib="webworker" />
import { buildStages } from './targets';

/**
 * Builds the voxel stages off the main thread, so the preloader stays smooth and
 * the page stays responsive on slower phones. The arrays are transferred, not copied.
 */
self.onmessage = (event: MessageEvent<{ count: number }>) => {
  const stages = buildStages(event.data.count);
  self.postMessage(
    stages,
    stages.map(stage => stage.data.buffer)
  );
};
