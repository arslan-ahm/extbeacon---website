/**
 * How much 3D a visitor gets.
 * - high: live 3D, video screens, DPR up to 2, contact shadows
 * - low: live 3D, still screens, DPR 1, no shadows
 * - static: no WebGL at all; every scene shows its still image instead
 */
export type QualityTier = 'high' | 'low' | 'static';

export interface DeviceSignals {
  webgl2: boolean;
  reducedMotion: boolean;
  /** navigator.hardwareConcurrency; undefined when the browser hides it */
  cores?: number;
  /** navigator.deviceMemory in GB (Chromium only); undefined elsewhere */
  memoryGb?: number;
  coarsePointer: boolean;
  /** navigator.connection.saveData */
  saveData: boolean;
}

/** Pure, so it can be unit-tested; `readDeviceSignals` gathers the inputs. */
export function pickQualityTier(signals: DeviceSignals): QualityTier {
  if (!signals.webgl2 || signals.reducedMotion || signals.saveData) return 'static';

  const lowCores = signals.cores !== undefined && signals.cores <= 4;
  const lowMemory = signals.memoryGb !== undefined && signals.memoryGb <= 4;

  if (lowCores && lowMemory) return 'static';
  if (lowCores || lowMemory || signals.coarsePointer) return 'low';
  return 'high';
}

/** One step down, used when the frame rate stays low. Never goes back up. */
export function degradeTier(tier: QualityTier): QualityTier {
  return tier === 'high' ? 'low' : 'static';
}

export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  let webgl2 = false;
  try {
    webgl2 = !!document.createElement('canvas').getContext('webgl2');
  } catch {
    webgl2 = false;
  }

  return {
    webgl2,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    cores: nav.hardwareConcurrency || undefined,
    memoryGb: nav.deviceMemory,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    saveData: !!nav.connection?.saveData,
  };
}
