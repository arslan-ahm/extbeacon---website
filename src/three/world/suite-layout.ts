import { LAPTOP, PHONE, TABLET } from '../devices';
import type { DeviceName } from './world-state';

export interface Place {
  position: [number, number, number];
  scale: number;
  rotationY: number;
}

/** Where each model sits on its own, matched to the frame the camera poses were built for. */
export const SOLO: Record<DeviceName, Place> = {
  // The base of the laptop sits on y = -0.805, as the old voxel laptop did
  laptop: { position: [0, -0.805, 0], scale: 1, rotationY: 0 },
  tablet: { position: [0, 0, 0.03], scale: 1, rotationY: 0 },
  // The phone is drawn larger than life so it holds the frame like the others
  phone: { position: [0, 0, 0.05], scale: 1.5, rotationY: 0 },
};

/** The three together on a wide screen: a row, nothing overlapping. */
export const SUITE_WIDE: Record<DeviceName, Place> = {
  laptop: { position: [-1.0, -0.95, -0.2], scale: 0.86, rotationY: 0.12 },
  tablet: { position: [1.5, -0.45, 0.6], scale: 0.74, rotationY: -0.2 },
  phone: { position: [3.15, -0.2, 0.9], scale: 1.05, rotationY: -0.3 },
};

/** On a tall, narrow screen: the laptop above, the tablet and phone side by side below. */
export const SUITE_NARROW: Record<DeviceName, Place> = {
  laptop: { position: [0, 0.7, -0.2], scale: 1.05, rotationY: 0.08 },
  tablet: { position: [-1.15, -1.25, 0.4], scale: 0.7, rotationY: -0.12 },
  phone: { position: [1.4, -1.25, 0.6], scale: 0.95, rotationY: -0.18 },
};

export const suiteLayout = (narrow: boolean) => (narrow ? SUITE_NARROW : SUITE_WIDE);

/**
 * The flat box a device covers seen from the front: x extent includes the turn,
 * y runs from the base (laptop) or is centred (tablet, phone).
 */
export function footprint(device: DeviceName, place: Place) {
  const [x, y] = place.position;
  const dims =
    device === 'laptop'
      ? { w: LAPTOP.width, d: LAPTOP.depth, h: LAPTOP.lidHeight, base: true }
      : device === 'tablet'
        ? { w: TABLET.width, d: TABLET.thickness, h: TABLET.height, base: false }
        : { w: PHONE.width, d: PHONE.thickness, h: PHONE.height, base: false };
  const turn = Math.abs(place.rotationY);
  const halfX =
    ((dims.w / 2) * Math.cos(turn) + (dims.d / 2) * Math.sin(turn)) * place.scale;
  const height = dims.h * place.scale;
  return {
    left: x - halfX,
    right: x + halfX,
    bottom: dims.base ? y : y - height / 2,
    top: dims.base ? y + height : y + height / 2,
  };
}
