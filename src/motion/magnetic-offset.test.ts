import { describe, expect, test } from 'bun:test';
import { magneticOffset } from './magnetic-offset';

const rect = { left: 100, top: 100, width: 200, height: 60 }; // centre (200, 130)

describe('magneticOffset', () => {
  test('no pull with the pointer at the centre', () => {
    expect(magneticOffset(200, 130, rect)).toEqual({ x: 0, y: 0 });
  });

  test('leans towards the pointer by the strength factor', () => {
    expect(magneticOffset(220, 120, rect, 0.5, 100)).toEqual({ x: 10, y: -5 });
  });

  test('clamps to max, keeping the direction', () => {
    const { x, y } = magneticOffset(600, 130 + 300, rect, 0.5, 10);
    expect(Math.hypot(x, y)).toBeCloseTo(10, 10);
    expect(x / y).toBeCloseTo(400 / 300, 10);
  });

  test('pulls left and up as well as right and down', () => {
    const { x, y } = magneticOffset(150, 100, rect, 0.2, 100);
    expect(x).toBeCloseTo(-10, 10);
    expect(y).toBeCloseTo(-6, 10);
  });
});
