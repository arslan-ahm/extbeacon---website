import { PILLAR_X, STAGES, type StageName } from '../voxels/targets';

export type Vec3 = [number, number, number];

export interface Pose {
  position: Vec3;
  target: Vec3;
}

/** Where the camera sits for each shape, framed for a 16:9 desktop viewport. */
const POSES: Record<Exclude<StageName, 'pillars'>, Pose> = {
  orb: { position: [0.6, 0.4, 8.2], target: [0, 0, 0] },
  laptop: { position: [3.3, 2.7, 7.6], target: [0, 0.2, 0] },
  tablet: { position: [-2.2, 0.8, 5.6], target: [0, 0, 0] },
  phone: { position: [1.4, 0.5, 5.2], target: [0, 0, 0] },
  beacon: { position: [0, 0.6, 10.5], target: [0, 1.2, 0] },
};

/** The pillars pose travels along the row as the chapter scrolls (a fly-past). */
export function pillarsPose(local: number): Pose {
  const first = PILLAR_X[0];
  const last = PILLAR_X[3];
  const x = first + (last - first) * local;
  return { position: [x - 1.2, 2.2, 10.5], target: [x + 0.3, 1.1, 0] };
}

/** Head-on views of each device, for using it, and a wide view of all three together. */
const FRONT: Record<'laptop' | 'tablet' | 'phone', Pose> = {
  laptop: { position: [0, 0.5, 7.0], target: [0, 0.1, 0] },
  tablet: { position: [0, 0, 5.6], target: [0, 0, 0] },
  phone: { position: [0, 0, 4.6], target: [0, 0, 0] },
};
const SUITE: Pose = { position: [0.6, 0.4, 8.8], target: [0.6, -0.85, 0] };

export function poseFor(
  stage: number,
  local: number,
  mode: 'capture' | 'demo' | 'interact' | 'suite' = 'capture',
  device: 'laptop' | 'tablet' | 'phone' = 'laptop'
): Pose {
  const name = STAGES[stage] ?? 'orb';
  if (mode === 'suite' && name !== 'pillars') return SUITE;
  if (mode === 'interact' && (name === 'laptop' || name === 'tablet' || name === 'phone'))
    return FRONT[device];
  return name === 'pillars' ? pillarsPose(local) : POSES[name];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixVec = (a: Vec3, b: Vec3, t: number): Vec3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

export function blendPose(a: Pose, b: Pose, t: number): Pose {
  return {
    position: mixVec(a.position, b.position, t),
    target: mixVec(a.target, b.target, t),
  };
}

/**
 * Narrow screens back the camera off so a shape framed for 16:9 still fits; the
 * returned factor multiplies the camera's distance from its target.
 */
export function distanceScale(aspect: number) {
  const reference = 16 / 9;
  if (aspect >= reference) return 1;
  return Math.min(2.6, (reference / aspect) ** 0.62);
}

/** Index of the process step the pillars chapter is on, for highlighting. */
export function pillarIndex(local: number) {
  return Math.min(PILLAR_X.length - 1, Math.floor(local * PILLAR_X.length));
}
