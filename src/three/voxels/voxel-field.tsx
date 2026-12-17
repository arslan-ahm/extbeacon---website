'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  DataTexture,
  FloatType,
  InstancedBufferAttribute,
  type InstancedMesh,
  MeshStandardMaterial,
  NearestFilter,
  Plane,
  Raycaster,
  RGBAFormat,
  Vector2,
  Vector3,
} from 'three';
import CustomShaderMaterial from 'three-custom-shader-material/vanilla';
import { RoundedBoxGeometry } from 'three-stdlib';
import { brand } from '~/components/theme-provider/theme';
import { pillarIndex } from '../world/camera-poses';
import { worldState } from '../world/world-state';
import { createRng, PILLAR_X, type Stage, stageIndex } from './targets';
import { TARGET_WIDTH, voxelFragment, voxelVertex } from './voxel-shaders';

const PILLARS = stageIndex('pillars');

/** Colour of the ordinary voxels for the current theme (Ember stays Ember). */
export function themeVoxelColor() {
  return document.documentElement.dataset.theme === 'light' ? brand.ink : brand.porcelain;
}

export function VoxelField({ stages }: { stages: Stage[] }) {
  const mesh = useRef<InstancedMesh>(null);
  const camera = useThree(state => state.camera);
  const count = stages[0] ? stages[0].data.length / 4 : 0;
  const rows = Math.ceil(count / TARGET_WIDTH);

  const { geometry, material, texture, uniforms } = useMemo(() => {
    const data = new Float32Array(TARGET_WIDTH * rows * stages.length * 4);
    stages.forEach((stage, s) => {
      data.set(stage.data, s * rows * TARGET_WIDTH * 4);
    });
    const texture = new DataTexture(
      data,
      TARGET_WIDTH,
      rows * stages.length,
      RGBAFormat,
      FloatType
    );
    texture.minFilter = NearestFilter;
    texture.magFilter = NearestFilter;
    texture.needsUpdate = true;

    const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
    const rng = createRng(11);
    const seeds = Float32Array.from({ length: count }, rng);
    geometry.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 1));

    const uniforms = {
      uTargets: { value: texture },
      uRows: { value: rows },
      uFrom: { value: 0 },
      uTo: { value: 0 },
      uT: { value: 1 },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uPointer: { value: new Vector3(99, 99, 99) },
      uPointerStrength: { value: 0 },
      uHighlightX: { value: PILLAR_X[0] },
      uHighlight: { value: 0 },
      uVelocity: { value: 0 },
      uBase: { value: new Color(themeVoxelColor()) },
      uEmber: { value: new Color(brand.ember) },
      uGlow: { value: 1.3 },
    };
    const material = new CustomShaderMaterial({
      baseMaterial: MeshStandardMaterial,
      vertexShader: voxelVertex,
      fragmentShader: voxelFragment,
      roughness: 0.38,
      metalness: 0.15,
      uniforms,
    });
    return { geometry, material, texture, uniforms };
  }, [stages, rows, count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    },
    [geometry, material, texture]
  );

  const helpers = useMemo(
    () => ({
      raycaster: new Raycaster(),
      plane: new Plane(),
      normal: new Vector3(),
      hit: new Vector3(),
      ndc: new Vector2(),
      lastPointer: new Vector2(),
      lastMove: -10,
      base: new Color(),
    }),
    []
  );

  useFrame((state, delta) => {
    const u = uniforms;
    const w = worldState;
    const damp = (rate: number) => 1 - Math.exp(-delta * rate);

    if (mesh.current) mesh.current.visible = w.particles;
    u.uTime.value = state.clock.elapsedTime;
    u.uFrom.value = w.from;
    u.uTo.value = w.to;
    u.uT.value = w.t;
    u.uIntro.value = w.intro;
    u.uVelocity.value +=
      (Math.min(Math.abs(w.velocity), 60) - u.uVelocity.value) * damp(6);

    // Pointer: a plane through the origin facing the camera
    const pointer = state.pointer;
    if (!pointer.equals(helpers.lastPointer)) {
      helpers.lastPointer.copy(pointer);
      helpers.lastMove = state.clock.elapsedTime;
    }
    const recent = state.clock.elapsedTime - helpers.lastMove < 2.5 ? 1 : 0;
    u.uPointerStrength.value += (recent - u.uPointerStrength.value) * damp(3);
    camera.getWorldDirection(helpers.normal);
    helpers.plane.setFromNormalAndCoplanarPoint(helpers.normal, new Vector3(0, 0, 0));
    helpers.raycaster.setFromCamera(pointer, camera);
    if (helpers.raycaster.ray.intersectPlane(helpers.plane, helpers.hit)) {
      u.uPointer.value.lerp(helpers.hit, damp(10));
    }

    // Process chapter: light the pillar for the step on screen
    const onPillars = w.to === PILLARS ? w.t : w.from === PILLARS ? 1 - w.t : 0;
    u.uHighlight.value = onPillars;
    const targetX = PILLAR_X[pillarIndex(w.local)] ?? 0;
    u.uHighlightX.value += (targetX - u.uHighlightX.value) * damp(5);

    // Theme: ease the voxel colour when the theme flips
    helpers.base.set(themeVoxelColor());
    u.uBase.value.lerp(helpers.base, damp(5));
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />
  );
}
