import { describe, expect, test } from 'bun:test';
import { type DeviceSignals, degradeTier, pickQualityTier } from './quality';

const desktop: DeviceSignals = {
  webgl2: true,
  reducedMotion: false,
  cores: 12,
  memoryGb: 16,
  coarsePointer: false,
  saveData: false,
};

describe('pickQualityTier', () => {
  test('a capable desktop gets the high tier', () => {
    expect(pickQualityTier(desktop)).toBe('high');
  });

  test('browsers that hide cores and memory (Safari, Firefox) still get high', () => {
    expect(pickQualityTier({ ...desktop, cores: undefined, memoryGb: undefined })).toBe(
      'high'
    );
  });

  test.each([
    ['no WebGL2', { webgl2: false }],
    ['reduced motion', { reducedMotion: true }],
    ['data saver', { saveData: true }],
    ['4 cores and 4 GB', { cores: 4, memoryGb: 4 }],
  ] as const)('%s gets the static tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('static');
  });

  test.each([
    ['a touch device', { coarsePointer: true }],
    ['4 cores', { cores: 4 }],
    ['4 GB of memory', { memoryGb: 4 }],
  ] as const)('%s gets the low tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('low');
  });

  test('5 cores and 8 GB is not treated as low end', () => {
    expect(pickQualityTier({ ...desktop, cores: 5, memoryGb: 8 })).toBe('high');
  });

  test('reduced motion wins even on a fast machine', () => {
    expect(pickQualityTier({ ...desktop, reducedMotion: true, cores: 32 })).toBe(
      'static'
    );
  });
});

describe('degradeTier', () => {
  test('steps down and stops at static', () => {
    expect(degradeTier('high')).toBe('low');
    expect(degradeTier('low')).toBe('static');
    expect(degradeTier('static')).toBe('static');
  });
});
