import { describe, expect, test } from 'bun:test';
import { orbCells } from '~/components/logo/orb-cells';
import {
  beacon,
  boxesCount,
  boxShell,
  buildStages,
  createRng,
  fitBoxes,
  fitStep,
  LAPTOP,
  ORB_WIDTH,
  orbVoxels,
  PILLARS,
  pack,
  STAGES,
  shellCount,
  type Voxel,
} from './targets';

const scales = (data: Float32Array) =>
  Array.from({ length: data.length / 4 }, (_, i) => data[i * 4 + 3] as number);

describe('createRng', () => {
  test('is deterministic per seed and stays in [0, 1)', () => {
    const a = createRng(42);
    const b = createRng(42);
    const c = createRng(43);
    const seqA = Array.from({ length: 50 }, a);
    expect(Array.from({ length: 50 }, b)).toEqual(seqA);
    expect(Array.from({ length: 50 }, c)).not.toEqual(seqA);
    for (const n of seqA) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });
});

describe('orbVoxels', () => {
  test('splits every logo cell into k³ voxels within the budget', () => {
    const points = orbVoxels(9000);
    // k = floor(cbrt(9000 / 24)) = 7
    expect(points.length).toBe(orbCells.length * 7 ** 3);
    expect(points.length).toBeLessThanOrEqual(9000);
    expect(orbVoxels(3500).length).toBe(orbCells.length * 5 ** 3);
  });

  test('only the Ember cell is Ember, and it sits top-right', () => {
    const points = orbVoxels(3000);
    const ember = points.filter(p => p.ember);
    const accentCells = orbCells.filter(c => c.accent).length;
    expect(accentCells).toBe(1);
    expect(ember.length).toBe(points.length / orbCells.length);
    for (const p of ember) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.y).toBeGreaterThan(0);
    }
  });

  test('is centred and exactly ORB_WIDTH wide', () => {
    const points = orbVoxels(3000);
    const xs = points.map(p => p.x);
    const half = points[0]?.s ? points[0].s / 0.9 / 2 : 0;
    const min = Math.min(...xs) - half;
    const max = Math.max(...xs) + half;
    expect(max - min).toBeCloseTo(ORB_WIDTH, 5);
    expect(min + max).toBeCloseTo(0, 5);
  });

  test('never returns zero voxels for a tiny budget', () => {
    expect(orbVoxels(1).length).toBe(orbCells.length);
  });
});

describe('boxShell', () => {
  test('keeps only surface voxels', () => {
    // 4 × 4 × 4 lattice: 64 cells, 8 interior
    const points = boxShell([0, 0, 0], [4, 4, 4], 1);
    expect(points.length).toBe(64 - 8);
  });

  test('stays inside the box bounds', () => {
    const points = boxShell([1, 2, 3], [2, 1, 0.5], 0.1);
    for (const p of points) {
      expect(Math.abs(p.x - 1)).toBeLessThanOrEqual(1);
      expect(Math.abs(p.y - 2)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(p.z - 3)).toBeLessThanOrEqual(0.25);
    }
  });
});

describe('fitStep', () => {
  test('returns a step whose shape fits the budget, close to the limit', () => {
    for (const budget of [3500, 9000]) {
      const step = fitStep(s => boxesCount(LAPTOP.boxes, s), budget);
      const count = fitBoxes(LAPTOP.boxes, budget).length;
      expect(boxesCount(LAPTOP.boxes, step)).toBe(count);
      expect(count).toBeLessThanOrEqual(budget);
      // Uses most of the budget, so devices are as detailed as the field allows
      expect(count).toBeGreaterThan(budget * 0.6);
    }
  });
});

describe('pack', () => {
  const points: Voxel[] = [
    { x: 1, y: 0, z: 0, s: 0.5, ember: false },
    { x: 2, y: 0, z: 0, s: 0.5, ember: true },
    { x: 3, y: 0, z: 0, s: 0.5, ember: false },
  ];

  test('fills exactly count slots; spares hide at zero scale on a real point', () => {
    const data = pack(points, 8, 1);
    expect(data.length).toBe(32);
    const s = scales(data);
    expect(s.filter(v => v !== 0).length).toBe(3);
    for (let i = 0; i < 8; i++) {
      expect([1, 2, 3]).toContain(data[i * 4] as number);
    }
  });

  test('marks Ember voxels with a negative scale', () => {
    const s = scales(pack(points, 3, 1));
    expect(s.filter(v => v < 0)).toEqual([-0.5]);
  });

  test('is deterministic per seed', () => {
    expect(pack(points, 6, 9)).toEqual(pack(points, 6, 9));
  });

  test('truncates when there are more points than slots', () => {
    const s = scales(pack(points, 2, 1));
    expect(s.length).toBe(2);
    expect(s.every(v => v !== 0)).toBe(true);
  });
});

describe('beacon and pillars', () => {
  test('beacon uses the full budget, with an Ember beam above the orb', () => {
    const points = beacon(2000, 3);
    expect(points.length).toBe(2000);
    const beam = points.filter(p => p.y > 0.7);
    expect(beam.length).toBeGreaterThan(0);
    expect(beam.every(p => p.ember)).toBe(true);
  });

  test('four pillars, each taller than the last', () => {
    const points = fitBoxes(PILLARS, 3000);
    const tops = [-3, -1, 1, 3].map(x =>
      Math.max(...points.filter(p => Math.abs(p.x - x) < 0.5).map(p => p.y))
    );
    for (let i = 1; i < tops.length; i++) {
      expect(tops[i] as number).toBeGreaterThan(tops[i - 1] as number);
    }
  });
});

describe('buildStages', () => {
  for (const count of [3500, 9000]) {
    test(`builds every stage at exactly ${count} voxels`, () => {
      const stages = buildStages(count);
      expect(stages.map(s => s.name)).toEqual([...STAGES]);
      for (const stage of stages) {
        expect(stage.data.length).toBe(count * 4);
        if (stage.solid) {
          // Real 3D devices: no voxel is shown at these stages
          expect(stage.visible).toBe(0);
          for (let i = 0; i < count; i++) expect(stage.data[i * 4 + 3]).toBe(0);
        } else {
          expect(stage.visible).toBeGreaterThan(count * 0.3);
          expect(stage.visible).toBeLessThanOrEqual(count);
        }
        expect(Number.isFinite(stage.data.reduce((a, b) => a + b, 0))).toBe(true);
        // Everything fits comfortably in a 12-unit cube around the origin
        for (let i = 0; i < count; i++) {
          expect(Math.abs(stage.data[i * 4] as number)).toBeLessThan(6);
          expect(Math.abs(stage.data[i * 4 + 2] as number)).toBeLessThan(6);
        }
      }
    });
  }

  test('devices carry a screen rect; other shapes do not', () => {
    const stages = buildStages(3500);
    const withScreen = stages.filter(s => s.screen).map(s => s.name);
    expect(withScreen).toEqual(['laptop', 'tablet', 'phone']);
  });

  test('exactly the devices are solid', () => {
    const solid = buildStages(3500)
      .filter(s => s.solid)
      .map(s => s.name);
    expect(solid).toEqual(['laptop', 'tablet', 'phone']);
  });

  test('is deterministic', () => {
    expect(buildStages(3500)[1]?.data).toEqual(buildStages(3500)[1]?.data);
  });
});

describe('shellCount', () => {
  test('matches the number of voxels boxShell actually builds', () => {
    const sizes: [number, number, number][] = [
      [4, 4, 4],
      [3.04, 0.11, 2.12],
      [1, 1, 1],
      [0.05, 2, 0.05],
      [2.48, 1.79, 0.07],
    ];
    for (const size of sizes) {
      for (const step of [0.03, 0.1, 0.5, 1, 3]) {
        expect(shellCount(size, step)).toBe(boxShell([0, 0, 0], size, step).length);
      }
    }
  });
});
