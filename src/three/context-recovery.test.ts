import { describe, expect, test } from 'bun:test';
import {
  LOSS_WINDOW_MS,
  MAX_LOSSES_IN_WINDOW,
  recordContextLoss,
} from './context-recovery';

describe('recordContextLoss', () => {
  test('the first loss remounts the canvas', () => {
    const result = recordContextLoss([], 1000);
    expect(result).toEqual({ history: [1000], action: 'remount' });
  });

  test('up to the limit inside the window still remounts', () => {
    let history: number[] = [];
    for (let i = 0; i < MAX_LOSSES_IN_WINDOW; i++) {
      const result = recordContextLoss(history, i * 1000);
      expect(result.action).toBe('remount');
      history = result.history;
    }
  });

  test('one loss past the limit inside the window gives up to the stills', () => {
    const history = Array.from({ length: MAX_LOSSES_IN_WINDOW }, (_, i) => i * 1000);
    expect(recordContextLoss(history, 10_000).action).toBe('give-up');
  });

  test('losses spread over time never give up', () => {
    let history: number[] = [];
    for (let i = 0; i < 10; i++) {
      const result = recordContextLoss(history, i * (LOSS_WINDOW_MS + 1));
      expect(result.action).toBe('remount');
      history = result.history;
    }
  });

  test('forgets losses that have left the window', () => {
    const { history } = recordContextLoss([0, 1, 2], LOSS_WINDOW_MS + 5);
    expect(history).toEqual([LOSS_WINDOW_MS + 5]);
  });
});
