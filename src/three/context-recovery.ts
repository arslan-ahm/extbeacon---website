/**
 * Decides what to do when the browser drops the WebGL context (GPU reset, memory
 * pressure, a long time in the background). Pure, so the rules are unit-tested;
 * canvas-root.tsx does the I/O.
 */

/** How long to wait for the browser to restore the context itself before remounting */
export const RECOVERY_DELAY_MS = 1500;

/** More losses than this inside the window means this device cannot hold a context */
export const MAX_LOSSES_IN_WINDOW = 3;

export const LOSS_WINDOW_MS = 60_000;

export type LossAction = 'remount' | 'give-up';

/**
 * Record one loss at `now` (ms) and say what to do. `history` is the earlier loss
 * times; losses older than the window are forgotten.
 */
export function recordContextLoss(
  history: readonly number[],
  now: number
): { history: number[]; action: LossAction } {
  const recent = [...history.filter(time => now - time < LOSS_WINDOW_MS), now];
  return {
    history: recent,
    action: recent.length > MAX_LOSSES_IN_WINDOW ? 'give-up' : 'remount',
  };
}
