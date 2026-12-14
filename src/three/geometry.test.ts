import { describe, expect, test } from 'bun:test';
import { coverUv, roundedPlane, roundedSlab } from './geometry';

describe('coverUv', () => {
  test('matching aspect ratios are the identity', () => {
    expect(coverUv(1.6, 1.6)).toEqual({ repeat: [1, 1], offset: [0, 0] });
  });

  test('a wider image is cropped equally left and right', () => {
    const { repeat, offset } = coverUv(2, 1);
    expect(repeat).toEqual([0.5, 1]);
    expect(offset).toEqual([0.25, 0]);
  });

  test('a taller image is cropped equally top and bottom', () => {
    const { repeat, offset } = coverUv(0.5, 1);
    expect(repeat).toEqual([1, 0.5]);
    expect(offset).toEqual([0, 0.25]);
  });

  test('bad input falls back to the identity instead of NaN', () => {
    expect(coverUv(0, 1.6)).toEqual({ repeat: [1, 1], offset: [0, 0] });
    expect(coverUv(Number.NaN, 1.6)).toEqual({ repeat: [1, 1], offset: [0, 0] });
    expect(coverUv(1.6, -1)).toEqual({ repeat: [1, 1], offset: [0, 0] });
  });
});

describe('roundedPlane', () => {
  test('UVs span exactly 0..1 across the plane', () => {
    const uv = roundedPlane(2.84, 1.775, 0.06).getAttribute('uv');
    let [minU, maxU, minV, maxV] = [1, 0, 1, 0];
    for (let i = 0; i < uv.count; i++) {
      minU = Math.min(minU, uv.getX(i));
      maxU = Math.max(maxU, uv.getX(i));
      minV = Math.min(minV, uv.getY(i));
      maxV = Math.max(maxV, uv.getY(i));
    }
    expect(minU).toBeCloseTo(0, 5);
    expect(maxU).toBeCloseTo(1, 5);
    expect(minV).toBeCloseTo(0, 5);
    expect(maxV).toBeCloseTo(1, 5);
  });
});

describe('roundedSlab', () => {
  test('outer size matches the requested size, including the bevel', () => {
    const geometry = roundedSlab(3, 2, 0.12, 0.14);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    expect(box?.min.x).toBeCloseTo(-1.5, 5);
    expect(box?.max.x).toBeCloseTo(1.5, 5);
    expect(box?.min.y).toBeCloseTo(-1, 5);
    expect(box?.max.y).toBeCloseTo(1, 5);
    expect(box?.min.z).toBeCloseTo(0, 5);
    expect(box?.max.z).toBeCloseTo(0.12, 5);
  });
});
