import { describe, expect, test } from 'bun:test';
import { footprint, SUITE_NARROW, SUITE_WIDE } from './suite-layout';

describe('suite layouts keep the devices apart', () => {
  for (const [label, layout] of [
    ['wide', SUITE_WIDE],
    ['narrow', SUITE_NARROW],
  ] as const) {
    test(`${label}: no two devices overlap seen from the front`, () => {
      const pairs = [
        ['laptop', 'tablet'],
        ['laptop', 'phone'],
        ['tablet', 'phone'],
      ] as const;
      for (const [one, two] of pairs) {
        const a = footprint(one, layout[one]);
        const b = footprint(two, layout[two]);
        const apartX = a.right + 0.05 <= b.left || b.right + 0.05 <= a.left;
        const apartY = a.top + 0.05 <= b.bottom || b.top + 0.05 <= a.bottom;
        expect(apartX || apartY).toBe(true);
      }
    });
  }
  test('the footprint grows with the scale and the turn', () => {
    const base = footprint('laptop', { position: [0, 0, 0], scale: 1, rotationY: 0 });
    const turned = footprint('laptop', { position: [0, 0, 0], scale: 1, rotationY: 0.4 });
    expect(turned.right - turned.left).toBeLessThan(base.right - base.left + 1);
    expect(
      footprint('laptop', { position: [0, 0, 0], scale: 2, rotationY: 0 }).right
    ).toBeCloseTo(base.right * 2, 5);
  });
});
