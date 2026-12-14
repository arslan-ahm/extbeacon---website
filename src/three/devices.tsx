'use client';

import { useFrame } from '@react-three/fiber';
import { type RefObject, useLayoutEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  type Group,
  type InstancedMesh,
  Matrix4,
  type Texture,
  Vector3,
} from 'three';
import { coverUv, roundedPlane, roundedSlab } from './geometry';

/*
 * Original, unbranded devices built from code: no downloaded model, no logos,
 * and proportions of a generic laptop, tablet and phone. 1 unit ≈ 10 cm.
 */

const ALUMINIUM = { color: '#C9CBD0', metalness: 0.9, roughness: 0.3 } as const;

function BodyMaterial() {
  return (
    <meshPhysicalMaterial
      {...ALUMINIUM}
      clearcoat={0.35}
      clearcoatRoughness={0.45}
      envMapIntensity={1.1}
    />
  );
}

function BezelMaterial() {
  return (
    <meshPhysicalMaterial color="#060607" roughness={0.12} metalness={0} clearcoat={1} />
  );
}

/** Reflections only: additive glass adds highlights without dimming the screen. */
function GlassMaterial() {
  return (
    <meshPhysicalMaterial
      color="#000000"
      roughness={0.06}
      metalness={0}
      clearcoat={1}
      transparent
      depthWrite={false}
      blending={AdditiveBlending}
      envMapIntensity={0.55}
    />
  );
}

interface ScreenProps {
  width: number;
  height: number;
  radius: number;
  texture: Texture | null;
  z: number;
}

/** The lit screen. Unlit and not tone-mapped, so captures show their true colours. */
function Screen({ width, height, radius, texture, z }: ScreenProps) {
  const geometry = useMemo(
    () => roundedPlane(width, height, radius),
    [width, height, radius]
  );
  const glass = useMemo(
    () => roundedPlane(width, height, radius),
    [width, height, radius]
  );

  useLayoutEffect(() => {
    if (!texture) return;
    const image = texture.image as
      | { width?: number; height?: number; videoWidth?: number; videoHeight?: number }
      | undefined;
    const w = image?.videoWidth || image?.width || 0;
    const h = image?.videoHeight || image?.height || 0;
    const { repeat, offset } = coverUv(h ? w / h : 0, width / height);
    texture.repeat.set(...repeat);
    texture.offset.set(...offset);
    texture.needsUpdate = true;
  }, [texture, width, height]);

  return (
    <group position-z={z}>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          map={texture}
          color={texture ? '#ffffff' : '#0B0B0D'}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={glass} position-z={0.002}>
        <GlassMaterial />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ laptop */

export const LAPTOP = {
  width: 3.04,
  depth: 2.12,
  baseHeight: 0.11,
  lidHeight: 2.0,
  lidThickness: 0.05,
  radius: 0.14,
  screen: { width: 2.84, height: 1.775, radius: 0.05, lift: 0.045 },
  /** Lid angle in radians: 0 is upright, π/2 is closed */
  closed: Math.PI / 2,
  open: -0.26,
} as const;

export interface LaptopProps {
  screen: Texture | null;
  /** 0 = closed, 1 = open. Read every frame, so it can be driven by scroll without re-rendering */
  openness: { current: number };
}

export function Laptop({ screen, openness }: LaptopProps) {
  const lid = useRef<Group>(null);
  const L = LAPTOP;

  const base = useMemo(
    () => roundedSlab(L.width, L.depth, L.baseHeight, L.radius, 0.025),
    []
  );
  const lidBody = useMemo(
    () => roundedSlab(L.width, L.lidHeight, L.lidThickness, L.radius, 0.012),
    []
  );
  const bezel = useMemo(
    () => roundedPlane(L.width - 0.03, L.lidHeight - 0.03, L.radius - 0.015),
    []
  );
  const deck = useMemo(() => roundedPlane(2.74, 1.2, 0.05), []);
  const trackpad = useMemo(() => roundedPlane(1.16, 0.64, 0.05), []);

  // The lid angle is applied in the frame loop by whoever owns `openness`
  useLidAngle(lid, openness);

  return (
    <group>
      {/* Base: the slab is built in XY, so lay it flat */}
      <mesh geometry={base} rotation-x={-Math.PI / 2} position-z={0}>
        <BodyMaterial />
      </mesh>
      <group position-y={L.baseHeight + 0.001} rotation-x={-Math.PI / 2}>
        <mesh geometry={deck} position-y={0.31}>
          <meshStandardMaterial color="#1B1B1E" roughness={0.7} metalness={0.3} />
        </mesh>
        <Keys />
        <mesh geometry={trackpad} position-y={-0.66}>
          <meshPhysicalMaterial
            color="#323338"
            roughness={0.42}
            metalness={0.6}
            clearcoat={0.6}
          />
        </mesh>
      </group>

      {/* Lid pivots on the back edge of the base */}
      <group ref={lid} position={[0, L.baseHeight + 0.004, -L.depth / 2 + 0.02]}>
        <group position-y={L.lidHeight / 2}>
          <mesh geometry={lidBody} position-z={-L.lidThickness}>
            <BodyMaterial />
          </mesh>
          <mesh geometry={bezel} position-z={0.0015}>
            <BezelMaterial />
          </mesh>
          <group position-y={L.screen.lift}>
            <Screen {...L.screen} texture={screen} z={0.003} />
          </group>
          <mesh position={[0, L.lidHeight / 2 - 0.045, 0.004]}>
            <circleGeometry args={[0.012, 16]} />
            <meshBasicMaterial color="#141416" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function useLidAngle(lid: RefObject<Group | null>, openness: { current: number }) {
  useFrame(() => {
    if (!lid.current) return;
    const t = Math.min(Math.max(openness.current, 0), 1);
    lid.current.rotation.x = LAPTOP.closed + (LAPTOP.open - LAPTOP.closed) * t;
  });
}

/** Instanced keyboard: one draw call for every key. */
function Keys() {
  const mesh = useRef<InstancedMesh>(null);
  const layout = useMemo(() => keyboardLayout(), []);

  useLayoutEffect(() => {
    const node = mesh.current;
    if (!node) return;
    const matrix = new Matrix4();
    const scale = new Vector3();
    const position = new Vector3();
    layout.forEach((key, index) => {
      position.set(key.x, key.y, 0.012);
      scale.set(key.w, key.h, 1);
      matrix.makeScale(scale.x, scale.y, scale.z).setPosition(position);
      node.setMatrixAt(index, matrix);
    });
    node.instanceMatrix.needsUpdate = true;
  }, [layout]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, layout.length]}
      position-y={0.31}
    >
      <boxGeometry args={[1, 1, 0.018]} />
      <meshStandardMaterial color="#121214" roughness={0.62} metalness={0.15} />
    </instancedMesh>
  );
}

/** Key rectangles in deck space (x right, y up), widths in units of one key. */
export function keyboardLayout() {
  const pitch = 0.188;
  const size = 0.158;
  const rows: number[][] = [
    Array(14).fill(1),
    Array(14).fill(1),
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 2.75],
    [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1],
  ];
  const keys: { x: number; y: number; w: number; h: number }[] = [];
  rows.forEach((row, r) => {
    const total = row.reduce((sum, w) => sum + w, 0);
    let x = (-total * pitch) / 2;
    const h = r === 0 ? size * 0.55 : size;
    const y = 0.5 - r * pitch - (r === 0 ? 0.035 : 0);
    for (const w of row) {
      const width = w * pitch - (pitch - size);
      keys.push({ x: x + (w * pitch) / 2, y, w: width, h });
      x += w * pitch;
    }
  });
  return keys;
}

/* ------------------------------------------------------------------ tablet */

export const TABLET = {
  width: 2.48,
  height: 1.79,
  thickness: 0.062,
  radius: 0.17,
  screen: { width: 2.32, height: 1.612, radius: 0.09 },
} as const;

export function Tablet({
  screen,
  portrait = false,
}: {
  screen: Texture | null;
  portrait?: boolean;
}) {
  const T = TABLET;
  const body = useMemo(
    () => roundedSlab(T.width, T.height, T.thickness, T.radius, 0.018),
    []
  );
  const bezel = useMemo(
    () => roundedPlane(T.width - 0.02, T.height - 0.02, T.radius - 0.01),
    []
  );

  return (
    <group rotation-z={portrait ? Math.PI / 2 : 0}>
      <mesh geometry={body} position-z={-T.thickness}>
        <BodyMaterial />
      </mesh>
      <mesh geometry={bezel} position-z={0.0015}>
        <BezelMaterial />
      </mesh>
      <group rotation-z={portrait ? -Math.PI / 2 : 0}>
        <Screen
          {...(portrait
            ? { ...T.screen, width: T.screen.height, height: T.screen.width }
            : T.screen)}
          texture={screen}
          z={0.003}
        />
      </group>
      <mesh position={[0, T.height / 2 - 0.045, 0.004]}>
        <circleGeometry args={[0.011, 16]} />
        <meshBasicMaterial color="#141416" />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------- phone */

export const PHONE = {
  width: 0.72,
  height: 1.5,
  thickness: 0.078,
  radius: 0.115,
  screen: { width: 0.68, height: 1.474, radius: 0.095 },
} as const;

export function Phone({ screen }: { screen: Texture | null }) {
  const P = PHONE;
  const body = useMemo(
    () => roundedSlab(P.width, P.height, P.thickness, P.radius, 0.022),
    []
  );
  const bezel = useMemo(
    () => roundedPlane(P.width - 0.012, P.height - 0.012, P.radius - 0.006),
    []
  );

  return (
    <group>
      <mesh geometry={body} position-z={-P.thickness}>
        <BodyMaterial />
      </mesh>
      <mesh geometry={bezel} position-z={0.0015}>
        <BezelMaterial />
      </mesh>
      <Screen {...P.screen} texture={screen} z={0.003} />
      {/* Punch-hole front camera */}
      <mesh position={[0, P.screen.height / 2 - 0.035, 0.0055]}>
        <circleGeometry args={[0.014, 24]} />
        <meshBasicMaterial color="#030304" />
      </mesh>
      {/* Side buttons */}
      <mesh position={[P.width / 2 + 0.004, 0.3, -P.thickness / 2]}>
        <boxGeometry args={[0.01, 0.2, 0.03]} />
        <BodyMaterial />
      </mesh>
      <mesh position={[-P.width / 2 - 0.004, 0.36, -P.thickness / 2]}>
        <boxGeometry args={[0.01, 0.12, 0.03]} />
        <BodyMaterial />
      </mesh>
      <mesh position={[-P.width / 2 - 0.004, 0.2, -P.thickness / 2]}>
        <boxGeometry args={[0.01, 0.12, 0.03]} />
        <BodyMaterial />
      </mesh>
    </group>
  );
}
