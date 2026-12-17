'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  type Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
} from 'three';
import { brand } from '~/components/theme-provider/theme';
import { createBrandScreen } from '../brand-screen';
import { BRAND_SCREEN_SIZE } from '../use-brand-screen';
import { worldState } from '../world/world-state';
import type { Stage } from './targets';
import { screenFragment, screenVertex } from './voxel-shaders';

type DeviceName = keyof typeof BRAND_SCREEN_SIZE;
const isDevice = (name?: string): name is DeviceName =>
  name === 'laptop' || name === 'tablet' || name === 'phone';

/**
 * The flat screen laid over a voxel device once it has formed. It appears cell by
 * cell, so the screen is built out of pixels just like the device body.
 */
export function DeviceScreen({ stages }: { stages: Stage[] }) {
  const mesh = useRef<Mesh>(null);
  const loader = useMemo(() => new TextureLoader(), []);
  const images = useRef(new Map<string, Texture>());

  const brandScreens = useMemo(() => {
    const make = (device: DeviceName) => {
      const [w, h] = BRAND_SCREEN_SIZE[device];
      return createBrandScreen(w, h);
    };
    return { laptop: make('laptop'), tablet: make('tablet'), phone: make('phone') };
  }, []);

  const { material, uniforms } = useMemo(() => {
    const uniforms = {
      map: { value: brandScreens.laptop as Texture },
      uReveal: { value: 0 },
      uGrid: { value: new Vector2(48, 30) },
      uEmber: { value: new Color(brand.ember) },
    };
    const material = new ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: screenFragment,
      toneMapped: false,
      uniforms,
    });
    return { material, uniforms };
  }, [brandScreens]);
  const geometry = useMemo(() => new PlaneGeometry(1, 1), []);

  useEffect(() => {
    const cache = images.current;
    return () => {
      material.dispose();
      geometry.dispose();
      for (const texture of Object.values(brandScreens)) texture.dispose();
      for (const texture of cache.values()) texture.dispose();
    };
  }, [material, geometry, brandScreens]);

  const imageFor = (src: string) => {
    let texture = images.current.get(src);
    if (!texture) {
      texture = loader.load(src);
      texture.colorSpace = SRGBColorSpace;
      images.current.set(src, texture);
    }
    return texture;
  };

  useFrame(() => {
    const screen = mesh.current;
    if (!screen) return;
    const w = worldState;
    // Show the shape we're leaving until it starts to break up, then the one we're forming
    const leaving = w.t < 0.5;
    const stage = stages[leaving ? w.from : w.to];
    const reveal = leaving
      ? w.from === w.to
        ? 1
        : 1 - Math.min(1, w.t / 0.15)
      : Math.max(0, (w.t - 0.82) / 0.18);
    const rect = stage?.screen;
    if (!rect || !isDevice(stage?.name) || reveal <= 0 || w.intro < 1) {
      screen.visible = false;
      return;
    }
    screen.visible = true;
    screen.position.set(...rect.center);
    screen.rotation.set(rect.rotationX, 0, 0);
    screen.scale.set(rect.size[0], rect.size[1], 1);
    const u = uniforms;
    u.uReveal.value = reveal;
    u.map.value = w.screen ? imageFor(w.screen) : brandScreens[stage.name];
    const portrait = rect.size[1] > rect.size[0];
    u.uGrid.value.set(portrait ? 20 : 48, portrait ? 42 : 30);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} visible={false} />;
}
