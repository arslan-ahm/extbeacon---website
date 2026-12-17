import { ORB_CELL, ORB_OFFSET, ORB_STEP, orbCells } from '~/components/logo/orb-cells';

/**
 * Voxel targets: the shapes the pixel field assembles into, as plain point lists.
 * Pure functions with a seeded RNG, so every shape is identical on every visit and
 * can be unit-tested without WebGL.
 *
 * Each packed stage is a Float32Array of N × 4: x, y, z and a signed scale. A
 * negative scale marks an Ember voxel; a zero scale hides the voxel (used when a
 * shape needs fewer voxels than the field holds).
 */

export const STAGES = ['orb', 'laptop', 'tablet', 'phone', 'pillars', 'beacon'] as const;
export type StageName = (typeof STAGES)[number];
export const stageIndex = (name: StageName) => STAGES.indexOf(name);

type Vec3 = [number, number, number];
type Transform = (p: Vec3) => Vec3;

export interface Voxel {
  x: number;
  y: number;
  z: number;
  /** Edge length in world units */
  s: number;
  ember: boolean;
}

/** Where a device's screen sits, so a flat screen can be laid over the voxel body. */
export interface ScreenRect {
  center: Vec3;
  size: [number, number];
  rotationX: number;
}

export interface Stage {
  name: StageName;
  /** N × 4 floats: x, y, z, signed scale */
  data: Float32Array;
  /** Voxels with a non-zero scale */
  visible: number;
  screen?: ScreenRect;
  /** Drawn as a real 3D device, not as voxels: every voxel is hidden at this stage */
  solid?: boolean;
}

/** mulberry32: small, fast, deterministic. */
export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i] as T;
    items[i] = items[j] as T;
    items[j] = tmp;
  }
  return items;
}

/**
 * Packs points into exactly `count` slots in a shuffled order, so each voxel travels
 * to an unrelated place between shapes (the swirl). Spare slots copy a visible
 * point at zero scale, so they grow out of the shape rather than out of nowhere.
 */
export function pack(points: Voxel[], count: number, seed: number): Float32Array {
  const rng = createRng(seed);
  const chosen = shuffle(points.slice(), rng).slice(0, count);
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const own = chosen[i];
    const p = own ?? chosen[Math.floor(rng() * chosen.length)];
    if (!p) break;
    data[i * 4] = p.x;
    data[i * 4 + 1] = p.y;
    data[i * 4 + 2] = p.z;
    data[i * 4 + 3] = own ? (p.ember ? -p.s : p.s) : 0;
  }
  return data;
}

/** Orb size in world units, edge to edge. */
export const ORB_WIDTH = 3.2;
const ORB_SPAN = 5 * ORB_STEP + ORB_CELL; // 82 on the 100 grid
const ORB_CENTER = ORB_OFFSET + ORB_SPAN / 2;

/**
 * The Pixel Orb: every logo cell split into k × k × k voxels, with k as large as
 * fits in `budget`. The Ember cell's voxels are Ember.
 */
export function orbVoxels(
  budget: number,
  width = ORB_WIDTH,
  center: Vec3 = [0, 0, 0]
): Voxel[] {
  const k = Math.max(1, Math.floor(Math.cbrt(budget / orbCells.length)));
  const unit = width / ORB_SPAN;
  const cell = ORB_CELL * unit;
  const sub = cell / k;
  const [cx, cy, cz] = center;
  const points: Voxel[] = [];
  for (const c of orbCells) {
    const left = (c.x - ORB_CENTER) * unit;
    const top = -(c.y - ORB_CENTER) * unit;
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) {
        for (let l = 0; l < k; l++) {
          points.push({
            x: cx + left + (i + 0.5) * sub,
            y: cy + top - (j + 0.5) * sub,
            z: cz + (l + 0.5) * sub - cell / 2,
            s: sub * 0.9,
            ember: c.accent,
          });
        }
      }
    }
  }
  return points;
}

/** A box to voxelise: its shell is placed on a lattice, then optionally transformed. */
export interface Box {
  center: Vec3;
  size: Vec3;
  transform?: Transform;
}

function lattice(size: Vec3, step: number): Vec3 {
  return [
    Math.max(1, Math.round(size[0] / step)),
    Math.max(1, Math.round(size[1] / step)),
    Math.max(1, Math.round(size[2] / step)),
  ];
}

/** How many voxels a box's shell has at `step`, without building it. */
export function shellCount(size: Vec3, step: number): number {
  const [nx, ny, nz] = lattice(size, step);
  return nx * ny * nz - Math.max(0, nx - 2) * Math.max(0, ny - 2) * Math.max(0, nz - 2);
}

/** The outer shell of a box on a lattice of roughly `step`, optionally transformed. */
export function boxShell(
  center: Vec3,
  size: Vec3,
  step: number,
  transform?: Transform
): Voxel[] {
  const [w, h, d] = size;
  const [nx, ny, nz] = lattice(size, step);
  const sx = w / nx;
  const sy = h / ny;
  const sz = d / nz;
  const s = Math.min(sx, sy, sz, step) * 0.9;
  const points: Voxel[] = [];
  const add = (i: number, j: number, l: number) => {
    const local: Vec3 = [
      center[0] - w / 2 + (i + 0.5) * sx,
      center[1] - h / 2 + (j + 0.5) * sy,
      center[2] - d / 2 + (l + 0.5) * sz,
    ];
    const [x, y, z] = transform ? transform(local) : local;
    points.push({ x, y, z, s, ember: false });
  };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) {
        for (let l = 0; l < nz; l++) add(i, j, l);
      } else {
        // Interior column: only its front and back faces are on the shell
        add(i, j, 0);
        if (nz > 1) add(i, j, nz - 1);
      }
    }
  }
  return points;
}

export const boxesCount = (boxes: readonly Box[], step: number) =>
  boxes.reduce((sum, b) => sum + shellCount(b.size, step), 0);

export const boxesPoints = (boxes: readonly Box[], step: number) =>
  boxes.flatMap(b => boxShell(b.center, b.size, step, b.transform));

/** The smallest lattice step (finest detail) whose shape still fits in the budget. */
export function fitStep(count: (step: number) => number, budget: number): number {
  let lo = 0.005;
  let hi = 2;
  for (let n = 0; n < 32; n++) {
    const mid = (lo + hi) / 2;
    if (count(mid) > budget) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** The densest voxel version of a set of boxes that fits in `budget`. */
export function fitBoxes(boxes: readonly Box[], budget: number): Voxel[] {
  return boxesPoints(
    boxes,
    fitStep(step => boxesCount(boxes, step), budget)
  );
}

/** Rotation about the x axis through a pivot (y, z). */
function rotateX(angle: number, pivotY: number, pivotZ: number): Transform {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return ([x, y, z]) => {
    const dy = y - pivotY;
    const dz = z - pivotZ;
    return [x, pivotY + dy * c - dz * s, pivotZ + dy * s + dz * c];
  };
}

export interface Device {
  boxes: Box[];
  screen: ScreenRect;
}

// Device proportions match the solid models in devices.tsx
const L = {
  w: 3.04,
  d: 2.12,
  base: 0.11,
  lid: 2.0,
  lidDepth: 0.06,
  open: -0.26,
  y: -0.75,
};
const hingeY = L.y + L.base / 2;
const hingeZ = -L.d / 2;
const lidTransform = rotateX(L.open, hingeY, hingeZ);

export const LAPTOP: Device = {
  boxes: [
    { center: [0, L.y, 0], size: [L.w, L.base, L.d] },
    {
      center: [0, hingeY + L.lid / 2, hingeZ + L.lidDepth / 2],
      size: [L.w, L.lid, L.lidDepth],
      transform: lidTransform,
    },
  ],
  screen: {
    center: lidTransform([0, hingeY + L.lid / 2 + 0.02, hingeZ + L.lidDepth + 0.04]),
    size: [L.w - 0.22, L.lid - 0.24],
    rotationX: L.open,
  },
};

const T = { w: 2.48, h: 1.79, d: 0.07 };

export const TABLET: Device = {
  boxes: [{ center: [0, 0, 0], size: [T.w, T.h, T.d] }],
  screen: {
    center: [0, 0, T.d / 2 + 0.04],
    size: [T.w - 0.16, T.h - 0.16],
    rotationX: 0,
  },
};

// The phone is drawn larger than life so it holds the frame like the other devices
const P = { w: 1.08, h: 2.25, d: 0.1 };

export const PHONE: Device = {
  boxes: [{ center: [0, 0, 0], size: [P.w, P.h, P.d] }],
  screen: { center: [0, 0, P.d / 2 + 0.04], size: [P.w - 0.1, P.h - 0.1], rotationX: 0 },
};

/** Four pillars for the four process steps, rising left to right. */
export const PILLAR_X = [-3, -1, 1, 3] as const;
const PILLAR_HEIGHTS = [1.3, 1.9, 2.5, 3.1];
const PILLAR_BASE = -1.3;

export const PILLARS: Box[] = PILLAR_X.map((x, i) => {
  const h = PILLAR_HEIGHTS[i] ?? 1;
  return { center: [x, PILLAR_BASE + h / 2, 0], size: [0.7, h, 0.7] };
});

/** The orb with an Ember beam rising out of it: the beacon. */
export function beacon(budget: number, seed: number): Voxel[] {
  const orb = orbVoxels(Math.floor(budget * 0.6), 2.4, [0, -0.6, 0]);
  const rng = createRng(seed);
  const beam: Voxel[] = [];
  const room = budget - orb.length;
  for (let i = 0; i < room; i++) {
    // Denser near the orb, thinning out as it rises
    const t = rng() ** 1.6;
    const spread = 0.12 + t * 0.35;
    beam.push({
      x: (rng() - 0.5) * spread,
      y: 0.7 + t * 6,
      z: (rng() - 0.5) * spread,
      s: 0.05 * (1 - t * 0.6),
      ember: true,
    });
  }
  return [...orb, ...beam];
}

/** Builds every stage for a field of `count` voxels. */
export function buildStages(count: number, seed = 7): Stage[] {
  const shape = (
    name: StageName,
    points: Voxel[],
    offset: number,
    screen?: ScreenRect
  ): Stage => ({
    name,
    data: pack(points, count, seed + offset),
    visible: Math.min(points.length, count),
    screen,
  });

  /**
   * Devices are real models, so the voxels hide. They keep their positions on the
   * device, so the field flies into it as it forms, and vanish there.
   */
  const solid = (name: StageName, device: Device, offset: number): Stage => {
    const base = shape(name, fitBoxes(device.boxes, count), offset, device.screen);
    for (let i = 3; i < base.data.length; i += 4) base.data[i] = 0;
    return { ...base, visible: 0, solid: true };
  };

  return [
    shape('orb', orbVoxels(count), 1),
    solid('laptop', LAPTOP, 2),
    solid('tablet', TABLET, 3),
    solid('phone', PHONE, 4),
    shape('pillars', fitBoxes(PILLARS, count), 5),
    shape('beacon', beacon(count, seed), 6),
  ];
}
