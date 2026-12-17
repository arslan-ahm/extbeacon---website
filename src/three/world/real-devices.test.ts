import { describe, expect, test } from 'bun:test';
import { STAGES } from '../voxels/targets';
import { devicesFor, deviceVisibility } from './real-devices';

const at = (name: (typeof STAGES)[number]) => STAGES.indexOf(name);
const settled = (name: (typeof STAGES)[number]) => ({
  from: at(name),
  to: at(name),
  t: 1,
  intro: 1,
});

describe('deviceVisibility', () => {
  test('fully shown only on its own settled chapter', () => {
    expect(deviceVisibility('laptop', settled('laptop'))).toBe(1);
    expect(deviceVisibility('phone', settled('laptop'))).toBe(0);
    expect(deviceVisibility('laptop', settled('orb'))).toBe(0);
  });
  test('fades out as the chapter leaves and in as the next arrives', () => {
    const leaving = { from: at('laptop'), to: at('phone'), t: 0.15, intro: 1 };
    expect(deviceVisibility('laptop', leaving)).toBeCloseTo(0.5, 5);
    expect(deviceVisibility('laptop', { ...leaving, t: 0.3 })).toBe(0);
    const arriving = { from: at('laptop'), to: at('phone'), t: 0.85, intro: 1 };
    expect(deviceVisibility('phone', arriving)).toBeCloseTo(0.5, 5);
    expect(deviceVisibility('phone', { ...arriving, t: 0.6 })).toBe(0);
    expect(deviceVisibility('laptop', arriving)).toBe(0);
  });
  test('waits for the intro', () => {
    expect(deviceVisibility('laptop', { ...settled('laptop'), intro: 0 })).toBe(0);
    expect(deviceVisibility('laptop', { ...settled('laptop'), intro: 0.5 })).toBe(0.5);
  });
});

describe('modes', () => {
  const laptop = at('laptop');
  test('the suite shows all three devices, interact only the chosen one', () => {
    expect(devicesFor(laptop, 'suite', 'phone')).toEqual(['laptop', 'tablet', 'phone']);
    expect(devicesFor(laptop, 'interact', 'phone')).toEqual(['phone']);
    expect(devicesFor(laptop, 'demo', 'phone')).toEqual(['laptop']);
    expect(devicesFor(at('orb'), 'suite', 'phone')).toEqual([]);
  });
  test('a device that stays across two chapters never dips out', () => {
    for (const t of [0, 0.2, 0.5, 0.6, 0.8, 1]) {
      const state = {
        from: laptop,
        to: laptop,
        t,
        intro: 1,
        prevMode: 'demo',
        mode: 'suite',
      } as const;
      expect(deviceVisibility('laptop', state)).toBe(1);
    }
  });
  test('tablet and phone arrive once the suite chapter takes over', () => {
    const base = {
      from: laptop,
      to: laptop,
      intro: 1,
      prevMode: 'interact',
      mode: 'suite',
      tryDevice: 'laptop',
    } as const;
    expect(deviceVisibility('tablet', { ...base, t: 0.3 })).toBe(0);
    expect(deviceVisibility('tablet', { ...base, t: 0.85 })).toBeCloseTo(0.5, 5);
    expect(deviceVisibility('tablet', { ...base, t: 1 })).toBe(1);
  });
  test('switching the tried device swaps which one is shown', () => {
    const s = {
      from: laptop,
      to: laptop,
      t: 1,
      intro: 1,
      prevMode: 'interact',
      mode: 'interact',
    } as const;
    expect(deviceVisibility('phone', { ...s, tryDevice: 'phone' })).toBe(1);
    expect(deviceVisibility('laptop', { ...s, tryDevice: 'phone' })).toBe(0);
  });
});
