'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { ORB_CELL, ORB_OFFSET, ORB_STEP, orbCells } from '~/components/logo/orb-cells';
import { brand } from '~/components/theme-provider/theme';

/** The N15 Pixel Orb as 24 rounded blocks, `size` units across. */
export function PixelOrb({
  size = 2.2,
  depth = 0.32,
}: {
  size?: number;
  depth?: number;
}) {
  const group = useRef<Group>(null);
  const unit = size / 100;
  const half = (ORB_OFFSET * 2 + ORB_STEP * 5 + ORB_CELL) / 2;

  // A slow, constant turn so the faces catch the light; the Rig adds pointer tilt
  useFrame(state => {
    if (group.current)
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.35;
  });

  return (
    <group ref={group}>
      {orbCells.map(cell => (
        <RoundedBox
          key={`${cell.row}-${cell.col}`}
          args={[ORB_CELL * unit, ORB_CELL * unit, depth]}
          radius={3 * unit}
          smoothness={4}
          position={[
            (cell.x + ORB_CELL / 2 - half) * unit,
            (half - (cell.y + ORB_CELL / 2)) * unit,
            0,
          ]}
        >
          {cell.accent ? (
            <meshPhysicalMaterial
              color={brand.ember}
              emissive={brand.ember}
              emissiveIntensity={0.35}
              roughness={0.35}
              clearcoat={0.6}
            />
          ) : (
            <meshPhysicalMaterial
              color={brand.porcelain}
              roughness={0.3}
              metalness={0.05}
              clearcoat={0.8}
              clearcoatRoughness={0.25}
            />
          )}
        </RoundedBox>
      ))}
    </group>
  );
}
