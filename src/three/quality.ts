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
  /** navigator.connection.effectiveType: 'slow-2g' | '2g' | '3g' | '4g' */
  effectiveType?: string;
  /** Estimated downlink in Mbit/s */
  downlinkMbps?: number;
}

/**
 * Pure, so it can be unit-tested; `readDeviceSignals` gathers the inputs.
 * Static is decided only here, from things the visitor has set or the browser
 * lacks. Weak hardware gets the lighter live scene, never the still images.
 */
export function pickQualityTier(signals: DeviceSignals): QualityTier {
  if (!signals.webgl2 || signals.reducedMotion || signals.saveData) return 'static';
  // A connection this slow could not fetch the 3D code in a useful time
  if (signals.effectiveType === 'slow-2g' || signals.effectiveType === '2g')
    return 'static';

  const slowNetwork =
    signals.effectiveType === '3g' ||
    (signals.downlinkMbps !== undefined && signals.downlinkMbps < 1.5);

  const lowCores = signals.cores !== undefined && signals.cores <= 4;
  const lowMemory = signals.memoryGb !== undefined && signals.memoryGb <= 4;

  if (slowNetwork || lowCores || lowMemory || signals.coarsePointer) return 'low';
  return 'high';
}

/**
 * One step down when the frame rate stays low: high -> low, and no further.
 * Low keeps its live scene. Dropping to static mid-visit used to unmount the
 * canvas and hide the 3D for the rest of the page, so it is never reached here.
 */
export function degradeTier(tier: QualityTier): QualityTier {
  return tier === 'high' ? 'low' : tier;
}

export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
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
    effectiveType: nav.connection?.effectiveType,
    downlinkMbps: nav.connection?.downlink,
  };
}
