'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { brand } from '~/components/theme-provider/theme';
import { useQuality } from './quality-context';

/**
 * Studio lighting for a device scene. The environment is built from light panels
 * in code, so there is no HDR download and the CSP stays 'self' only.
 */
export function Stage({
  shadowY = -0.02,
  shadowScale = 9,
}: {
  shadowY?: number;
  shadowScale?: number;
}) {
  const { tier } = useQuality();

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 5, 2]}
          rotation-x={Math.PI / 2}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[-6, 2, 1]}
          rotation-y={Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[6, 2, 1]}
          rotation-y={-Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="ring"
          color={brand.ember}
          intensity={1.6}
          position={[-4, 1.5, -5]}
          scale={3}
        />
      </Environment>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 5]} intensity={1.3} />
      <pointLight
        position={[-4, 1.2, -2.5]}
        intensity={6}
        distance={10}
        color={brand.ember}
      />
      {tier === 'high' && (
        <ContactShadows
          position-y={shadowY}
          opacity={0.55}
          scale={shadowScale}
          blur={2.6}
          far={3}
          resolution={512}
          frames={1}
        />
      )}
    </>
  );
}
