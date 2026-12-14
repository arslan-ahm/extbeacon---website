import { describe, expect, test } from 'bun:test';
import { distanceScale, pillarIndex, pillarsPose, poseFor } from './camera-poses';
import {
  type ChapterBox,
  easeInOutCubic,
  resolveMorph,
  withStageChange,
} from './chapters';

const VH = 1000;
// Hero 0-1000 (orb, right), story 1000-2500 (laptop, left), process 2500-5500 (pillars, centre)
const chapters: ChapterBox[] = [
  { top: 0, height: 1000, stage: 0, side: 1 },
  { top: 1000, height: 1500, stage: 1, side: -1 },
  { top: 2500, height: 3000, stage: 4, side: 0 },
];

describe('resolveMorph', () => {
  test('no chapters: a neutral, finished state', () => {
    expect(resolveMorph(500, VH, [])).toEqual({
      index: -1,
      from: 0,
      to: 0,
      t: 1,
      local: 0,
      side: 0,
    });
  });

  test('at the top: first chapter, fully formed', () => {
    const s = resolveMorph(0, VH, chapters);
    expect(s).toMatchObject({ index: 0, from: 0, to: 0, t: 1, side: 1 });
  });

  test('the morph starts the moment the next chapter enters the viewport', () => {
    // Chapter 1 top (1000) - 1 viewport = 0, so any scroll past 0 is inside it
    const s = resolveMorph(1, VH, chapters);
    expect(s.index).toBe(1);
    expect(s.from).toBe(0);
    expect(s.to).toBe(1);
    expect(s.t).toBeCloseTo(1 / 750, 6);
  });

  test('halfway through the window, half morphed, side halfway', () => {
    const s = resolveMorph(375, VH, chapters);
    expect(s.t).toBeCloseTo(0.5, 6);
    expect(s.side).toBeCloseTo(0, 6);
  });

  test('finished once the chapter top is a quarter down the viewport', () => {
    const s = resolveMorph(750, VH, chapters);
    expect(s.t).toBe(1);
    expect(resolveMorph(900, VH, chapters).t).toBe(1);
  });

  test('local progress runs 0 → 1 while a tall chapter scrolls past', () => {
    expect(resolveMorph(2500, VH, chapters).local).toBe(0);
    expect(resolveMorph(3500, VH, chapters).local).toBeCloseTo(0.5, 6);
    expect(resolveMorph(4500, VH, chapters).local).toBe(1);
    expect(resolveMorph(9000, VH, chapters).local).toBe(1);
  });

  test('a chapter no taller than the viewport does not divide by zero', () => {
    const s = resolveMorph(1200, VH, [
      { top: 0, height: 1000, stage: 0, side: 0 },
      { top: 1000, height: 1000, stage: 2, side: 0 },
    ]);
    expect(Number.isFinite(s.local)).toBe(true);
  });

  test('scrolling back up reverses the morph exactly', () => {
    const down = resolveMorph(1900, VH, chapters);
    const up = resolveMorph(1900, VH, chapters);
    expect(up).toEqual(down);
    expect(down).toMatchObject({ index: 2, from: 1, to: 4 });
  });

  test('negative scroll (overscroll bounce) stays on the first chapter', () => {
    expect(resolveMorph(-80, VH, chapters)).toMatchObject({ index: 0, t: 1 });
  });
});

describe('easeInOutCubic', () => {
  test('pins the ends and the midpoint', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 10);
  });
});

describe('camera poses', () => {
  test('every stage has a pose with finite numbers', () => {
    for (let stage = 0; stage < 6; stage++) {
      const pose = poseFor(stage, 0.3);
      for (const n of [...pose.position, ...pose.target]) {
        expect(Number.isFinite(n)).toBe(true);
      }
    }
  });

  test('the pillars fly-past moves left to right with progress', () => {
    expect(pillarsPose(1).target[0]).toBeGreaterThan(pillarsPose(0).target[0]);
  });

  test('pillarIndex splits progress into four steps', () => {
    expect([0, 0.24, 0.25, 0.6, 0.99, 1].map(pillarIndex)).toEqual([0, 0, 1, 2, 3, 3]);
  });

  test('distanceScale backs off on narrow screens, capped', () => {
    expect(distanceScale(16 / 9)).toBe(1);
    expect(distanceScale(2.4)).toBe(1);
    expect(distanceScale(0.46)).toBeGreaterThan(1.5);
    expect(distanceScale(0.1)).toBe(2.6);
  });
});

describe('withStageChange', () => {
  const settled = resolveMorph(0, VH, [{ top: 0, height: 1000, stage: 5, side: 0 }]);

  test('no change: state passes through', () => {
    expect(withStageChange(settled, null, 3)).toBe(settled);
  });

  test('plays a timed morph from the old stage on the active chapter', () => {
    const change = { index: 0, from: 0, start: 10 };
    expect(withStageChange(settled, change, 10)).toMatchObject({ from: 0, to: 5, t: 0 });
    expect(withStageChange(settled, change, 10.8).t).toBeCloseTo(0.5, 6);
    expect(withStageChange(settled, change, 12)).toBe(settled);
  });

  test('ignored for another chapter or while a scroll morph is running', () => {
    expect(withStageChange(settled, { index: 1, from: 0, start: 0 }, 0.1)).toBe(settled);
    const scrolling = { ...settled, t: 0.4 };
    expect(withStageChange(scrolling, { index: 0, from: 0, start: 0 }, 0.1)).toBe(
      scrolling
    );
  });
});
