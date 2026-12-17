'use client';

import { Environment, Lightformer, PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useEffect, useMemo, useRef } from 'react';
import {
  type PerspectiveCamera as Camera,
  Color,
  NoToneMapping,
  type ToneMapping,
  Vector2,
  Vector3,
} from 'three';
import { brand } from '~/components/theme-provider/theme';
import { useQuality } from '../quality-context';
import { useStages } from '../voxels/use-stages';
import { VoxelField } from '../voxels/voxel-field';
import { blendPose, distanceScale, poseFor } from './camera-poses';
import { easeInOutCubic } from './chapters';
import { RealDevices } from './real-devices';
import { worldState } from './world-state';

const FOV = 32;
const INTRO_SECONDS = 2.4;

function themeBackground() {
  return document.documentElement.dataset.theme === 'light' ? brand.porcelain : brand.ink;
}

/**
 * The home page's one continuous scene: a camera that follows the scroll from
 * shape to shape, the voxel field, device screens and (high tier) post-processing.
 */
export function World() {
  const { tier } = useQuality();
  const count = tier === 'high' ? 9000 : 3500;
  const stages = useStages(count);
  const camera = useRef<Camera>(null);
  const scene = useThree(state => state.scene);
  const invalidate = useThree(state => state.invalidate);

  const smooth = useMemo(
    () => ({
      position: new Vector3(0.6, 0.4, 8.2),
      target: new Vector3(),
      desiredPosition: new Vector3(),
      desiredTarget: new Vector3(),
      shift: new Vector2(),
      background: new Color(),
      nextBackground: new Color(),
      ready: false,
    }),
    []
  );

  // An opaque background, so post-processing has no transparent edges to fringe.
  // No tone mapping in the world: the page background must match Ink and Porcelain
  // exactly, and the voxel lighting is kept inside the displayable range instead.
  const gl = useThree(state => state.gl);
  useEffect(() => {
    smooth.background.set(themeBackground());
    scene.background = smooth.background;
    const previous: ToneMapping = gl.toneMapping;
    gl.toneMapping = NoToneMapping;
    return () => {
      scene.background = null;
      gl.toneMapping = previous;
    };
  }, [scene, smooth, gl]);

  useEffect(() => {
    if (stages) invalidate();
  }, [stages, invalidate]);

  useFrame((state, delta) => {
    const cam = camera.current;
    if (!cam) return;
    const w = worldState;
    const damp = (rate: number) => 1 - Math.exp(-delta * rate);

    if (stages) {
      w.ready = true;
      if (!w.hold && w.intro < w.introCap) {
        w.intro = Math.min(w.introCap, w.intro + delta / INTRO_SECONDS);
        // The pixels have gathered: a hook for CSS and for the screenshot checks
        if (w.intro >= w.introCap) document.documentElement.dataset.worldReady = '';
      }
    }

    const { width, height } = state.size;
    const aspect = width / Math.max(1, height);
    const pose = blendPose(
      poseFor(w.from, w.local, w.prevMode, w.tryDevice),
      poseFor(w.to, w.local, w.mode, w.tryDevice),
      easeInOutCubic(w.t)
    );
    const scale = distanceScale(aspect);
    smooth.desiredTarget.set(...pose.target);
    smooth.desiredPosition
      .set(...pose.position)
      .sub(smooth.desiredTarget)
      .multiplyScalar(scale)
      .add(smooth.desiredTarget);
    // A little parallax towards the pointer, so the scene feels held, not printed
    smooth.desiredPosition.x += state.pointer.x * 0.35;
    smooth.desiredPosition.y += state.pointer.y * 0.2;

    smooth.position.lerp(smooth.desiredPosition, damp(4.5));
    smooth.target.lerp(smooth.desiredTarget, damp(5));
    cam.position.copy(smooth.position);
    cam.lookAt(smooth.target);

    // Desktop: slide the shape to the side opposite the text. Portrait: lift it
    // into the top half, with the text below it.
    const portrait = aspect < 0.9;
    const goalX = portrait ? 0 : -w.side * 0.21 * width;
    const goalY = portrait ? 0.17 * height : 0;
    smooth.shift.x += (goalX - smooth.shift.x) * damp(4);
    smooth.shift.y += (goalY - smooth.shift.y) * damp(4);
    cam.setViewOffset(width, height, smooth.shift.x, smooth.shift.y, width, height);

    smooth.nextBackground.set(themeBackground());
    smooth.background.lerp(smooth.nextBackground, damp(6));
  });

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault fov={FOV} near={0.1} far={80} />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[0, 6, 3]}
          rotation-x={Math.PI / 2}
          scale={[12, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[-7, 2, 2]}
          rotation-y={Math.PI / 2}
          scale={[9, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[7, 2, 2]}
          rotation-y={-Math.PI / 2}
          scale={[9, 3, 1]}
        />
        <Lightformer
          form="ring"
          color={brand.ember}
          intensity={0.15}
          position={[-4, 2, -6]}
          scale={4}
        />
      </Environment>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 7, 6]} intensity={1.4} />
      <pointLight
        position={[-3.5, 1.5, -2]}
        intensity={0.45}
        distance={12}
        color={brand.ember}
      />
      {stages && <VoxelField stages={stages} />}
      <RealDevices />
      {tier === 'high' && <Effects />}
    </>
  );
}

/** Bloom on Ember only, film grain, and colour fringing that follows scroll speed. */
function Effects() {
  const offset = useMemo(() => new Vector2(), []);

  useFrame((_, delta) => {
    const speed = Math.min(Math.abs(worldState.velocity), 80) / 80;
    const goal = speed * 0.0022;
    const next = offset.x + (goal - offset.x) * (1 - Math.exp(-delta * 8));
    offset.set(next, next * 0.6);
  });

  return (
    <EffectComposer multisampling={4}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.85}
        luminanceSmoothing={0.25}
        intensity={0.75}
      />
      <ChromaticAberration
        offset={offset}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.28} />
    </EffectComposer>
  );
}
