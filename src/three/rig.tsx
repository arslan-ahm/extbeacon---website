'use client';

import { PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { type ReactNode, useRef } from 'react';
import { type PerspectiveCamera as Camera, type Group, MathUtils } from 'three';

interface RigProps {
  /** Width and height (scene units) that must always be fully in view */
  fit: [number, number];
  /** Point the camera looks at */
  target?: [number, number, number];
  /** Camera height above the target, as a share of the fitted distance */
  elevation?: number;
  /** How far the scene turns towards the pointer, in radians */
  tilt?: number;
  fov?: number;
  children: ReactNode;
}

/**
 * Camera and pointer response for one scene. The camera backs off until `fit`
 * is fully visible at the view's current aspect ratio, so scenes never crop on
 * narrow screens; the group eases towards the pointer as feedback that it's live.
 */
export function Rig({
  fit,
  target = [0, 0, 0],
  elevation = 0.18,
  tilt = 0.16,
  fov = 30,
  children,
}: RigProps) {
  const camera = useRef<Camera>(null);
  const group = useRef<Group>(null);
  const size = useThree(state => state.size);

  useFrame((state, delta) => {
    const cam = camera.current;
    if (cam) {
      const aspect = size.width / Math.max(size.height, 1);
      const half = Math.tan(MathUtils.degToRad(fov / 2));
      // 8% margin so pointer tilt and perspective never push an edge out of frame
      const distance = 1.08 * Math.max(fit[1] / (2 * half), fit[0] / (2 * half * aspect));
      cam.position.set(target[0], target[1] + distance * elevation, target[2] + distance);
      cam.lookAt(target[0], target[1], target[2]);
    }
    if (group.current) {
      const damp = 1 - Math.exp(-delta * 4);
      group.current.rotation.y = MathUtils.lerp(
        group.current.rotation.y,
        state.pointer.x * tilt,
        damp
      );
      group.current.rotation.x = MathUtils.lerp(
        group.current.rotation.x,
        -state.pointer.y * tilt * 0.35,
        damp
      );
    }
  });

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault fov={fov} near={0.1} far={100} />
      <group ref={group}>{children}</group>
    </>
  );
}
