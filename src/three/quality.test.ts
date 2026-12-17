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
  ] as const)('%s gets the static tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('static');
  });

  test.each([
    ['a touch device', { coarsePointer: true }],
    ['4 cores', { cores: 4 }],
    ['4 cores and 4 GB', { cores: 4, memoryGb: 4 }],
    ['4 GB of memory', { memoryGb: 4 }],
  ] as const)('%s gets the low tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('low');
  });

  test.each([
    ['slow-2g', { effectiveType: 'slow-2g' }],
    ['2g', { effectiveType: '2g' }],
  ] as const)('a %s connection gets the static tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('static');
  });

  test.each([
    ['3g', { effectiveType: '3g' }],
    ['under 1.5 Mbit/s', { downlinkMbps: 1.2 }],
  ] as const)('a %s connection gets the low tier', (_name, change) => {
    expect(pickQualityTier({ ...desktop, ...change })).toBe('low');
  });

  test('a fast connection does not lower the tier', () => {
    expect(pickQualityTier({ ...desktop, effectiveType: '4g', downlinkMbps: 10 })).toBe(
      'high'
    );
  });

  test('weak hardware keeps the live 3D, never the still images', () => {
    expect(
      pickQualityTier({ ...desktop, cores: 2, memoryGb: 2, coarsePointer: true })
    ).toBe('low');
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
  test('steps high down to low', () => {
    expect(degradeTier('high')).toBe('low');
  });

  test('never drops to static mid-visit, so the 3D cannot disappear', () => {
    expect(degradeTier('low')).toBe('low');
    expect(degradeTier('low')).not.toBe('static');
  });

  test('leaves static alone', () => {
    expect(degradeTier('static')).toBe('static');
  });
});
