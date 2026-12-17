'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type Group, SRGBColorSpace, type Texture, TextureLoader } from 'three';
import { createBrandScreen } from '../brand-screen';
import { Laptop, Phone, type ScreenHandlers, Tablet } from '../devices';
import { useQuality } from '../quality-context';
import { screenTextureUrl } from '../screen-url';
import { Simulator } from '../sim/simulator';
import { BRAND_SCREEN_SIZE } from '../use-brand-screen';
import { STAGES } from '../voxels/targets';
import { SOLO, suiteLayout } from './suite-layout';
import { type DeviceName, type WorldMode, worldState } from './world-state';

const DEVICES: readonly DeviceName[] = ['laptop', 'tablet', 'phone'];

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The devices a chapter shows. */
export function devicesFor(
  stage: number,
  mode: WorldMode,
  tryDevice: DeviceName
): readonly DeviceName[] {
  const name = STAGES[stage];
  const isDevice = name === 'laptop' || name === 'tablet' || name === 'phone';
  if (!isDevice) return [];
  if (mode === 'suite') return DEVICES;
  if (mode === 'interact') return [tryDevice];
  return [name];
}

export interface VisibilityState {
  from: number;
  to: number;
  t: number;
  intro: number;
  mode?: WorldMode;
  prevMode?: WorldMode;
  tryDevice?: DeviceName;
}

/** How much of the device is shown now: 1 when its chapter is settled, 0 when elsewhere. */
export function deviceVisibility(device: DeviceName, state: VisibilityState): number {
  const tryDevice = state.tryDevice ?? 'laptop';
  const inFrom = devicesFor(state.from, state.prevMode ?? 'capture', tryDevice).includes(
    device
  );
  const inTo = devicesFor(state.to, state.mode ?? 'capture', tryDevice).includes(device);
  let amount: number;
  if (inFrom && inTo) amount = 1;
  else if (state.t < 0.5) amount = inFrom ? 1 - Math.min(1, state.t / 0.3) : 0;
  else amount = inTo ? Math.max(0, (state.t - 0.7) / 0.3) : 0;
  return Math.min(1, amount) * Math.min(1, state.intro);
}

/**
 * The real, solid laptop, tablet and phone. Each assembles into view when its chapter
 * arrives (rising, turning and scaling in; the laptop lid swings open after it lands)
 * and shows the project's own capture, or its simulated tool, on its screen.
 */
export function RealDevices() {
  return (
    <>
      {DEVICES.map(device => (
        <RealDevice key={device} device={device} />
      ))}
    </>
  );
}

function RealDevice({ device }: { device: DeviceName }) {
  const { tier } = useQuality();
  const group = useRef<Group>(null);
  const openness = useRef({ current: 0 }).current;
  const presence = useRef(0);
  const layout = useRef(0);
  const frames = useRef(0);
  const [source, setSource] = useState<'capture' | 'sim'>('capture');
  const capture = useCaptureTexture(device, tier);
  const sim = useRef<Simulator | null>(null);
  const simDemo = useRef<unknown>(null);
  const resetSeen = useRef(0);
  const [usable, setUsable] = useState(false);
  const reducedMotion = useRef(false);
  // Turning the device by hand (mouse or pen; a finger scrolls the page instead)
  const drag = useRef({ active: false, x: 0, y: 0, moved: 0, yaw: 0, pitch: 0, last: 0 });

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      const dx = event.clientX - d.x;
      const dy = event.clientY - d.y;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      d.yaw = Math.max(-1.1, Math.min(1.1, d.yaw + dx * 0.006));
      d.pitch = Math.max(-0.3, Math.min(0.3, d.pitch + dy * 0.003));
      d.x = event.clientX;
      d.y = event.clientY;
      d.last = performance.now();
    };
    const up = () => {
      const d = drag.current;
      if (!d.active) return;
      d.active = false;
      d.last = performance.now();
      document.body.style.cursor = '';
      // Let the click that follows the release see the distance, then clear it
      setTimeout(() => {
        d.moved = 0;
      }, 0);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  // A pointer cursor must not outlive the screen it was shown for
  useEffect(() => {
    if (!usable) document.body.style.cursor = '';
  }, [usable]);

  const portrait = useMemo(() => {
    const image = capture?.image as { width?: number; height?: number } | undefined;
    return device === 'tablet' && image?.width && image?.height
      ? image.height > image.width
      : false;
  }, [device, capture]);

  useEffect(
    () => () => {
      sim.current?.dispose();
      sim.current = null;
    },
    []
  );

  // The handlers never change identity; what they do reads the live simulator
  const handlers = useMemo<ScreenHandlers>(
    () => ({
      onUse: (u, v) => {
        // A drag that ends over the screen is a turn, not a press
        if (drag.current.moved > 6) return;
        sim.current?.click(u, v);
      },
      onHover: (u, v) => sim.current?.pointer(u, v) ?? false,
      onLeave: () => sim.current?.leave(),
    }),
    []
  );

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const w = worldState;
    // Leaving a project page: release the simulator's canvas and texture
    if (!w.demo && sim.current) {
      sim.current.dispose();
      sim.current = null;
      simDemo.current = null;
    }
    const damp = (rate: number) => 1 - Math.exp(-delta * rate);
    const goal = deviceVisibility(device, w);
    presence.current += (goal - presence.current) * damp(7);
    if (Math.abs(goal - presence.current) < 0.002) presence.current = goal;
    const shown = presence.current;
    node.visible = shown > 0.001;
    if (!node.visible) {
      openness.current = 0;
      return;
    }

    // Which mode this device is being shown in right now
    const leaving = w.t < 0.5;
    const mode: WorldMode = leaving ? w.prevMode : w.mode;
    const e = smooth(shown);

    // Layout: alone, or part of the family of three
    const layoutGoal = mode === 'suite' ? 1 : 0;
    // A device that is not on show yet takes its place straight away, so it never
    // appears in the middle of another one on its way to its own spot
    if (shown < 0.06) layout.current = layoutGoal;
    // ...and one that is on its way out keeps its place rather than sliding into the others
    else if (goal >= shown) layout.current += (layoutGoal - layout.current) * damp(4);
    const solo = SOLO[device];
    const narrow = state.size.width / Math.max(1, state.size.height) < 0.9;
    const suite = suiteLayout(narrow)[device];
    const k = smooth(layout.current);
    const scale = mix(solo.scale, suite.scale, k);
    const rise = (1 - e) * 0.7;
    node.scale.setScalar(scale * (0.62 + 0.38 * e));
    node.position.set(
      mix(solo.position[0], suite.position[0], k),
      mix(solo.position[1], suite.position[1], k) - rise,
      mix(solo.position[2], suite.position[2], k)
    );

    // Turn in on arrival, then sway with the pointer. Using it holds it still.
    const entering = w.t >= 0.5 && w.from !== w.to;
    const turn = (1 - e) * (entering ? -1.1 : 0.9);
    const using = mode === 'interact';
    const idle = using ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.07;
    const follow = using ? 0.05 : 0.22;
    // Left alone for a few seconds, a turned device settles back to face the viewer
    const d = drag.current;
    if (!d.active && performance.now() - d.last > 3500) {
      d.yaw += (0 - d.yaw) * damp(2);
      d.pitch += (0 - d.pitch) * damp(2);
    }
    node.rotation.y +=
      (d.yaw +
        turn +
        idle +
        mix(solo.rotationY, suite.rotationY, k) +
        state.pointer.x * follow -
        node.rotation.y) *
      damp(4);
    node.rotation.x +=
      (-state.pointer.y * (using ? 0.02 : 0.07) - node.rotation.x) * damp(4);
    // The lid lifts after the laptop has landed: rising first, then opening
    openness.current = smooth(Math.min(1, Math.max(0, (shown - 0.35) / 0.65))) ** 1.2;

    // What the screen shows
    const demo = w.demo;
    const wantsSim = !!demo && mode !== 'capture';
    if (wantsSim && demo) {
      if (simDemo.current !== demo || !sim.current) {
        sim.current?.dispose();
        sim.current = new Simulator(device, demo);
        simDemo.current = demo;
      }
      const sink = sim.current;
      const manual = mode === 'interact' && w.tryDevice === device;
      if (w.resetCount !== resetSeen.current) {
        sink.reset();
        resetSeen.current = w.resetCount;
      }
      frames.current++;
      // Weak devices redraw the screen every other frame; it is never the bottleneck
      if (tier !== 'low' || frames.current % 2 === 0) {
        // Reduced motion: the screen holds a still, mid-story frame instead of looping
        const seconds = reducedMotion.current && !manual ? 8 : state.clock.elapsedTime;
        sink.frame(manual ? 'manual' : 'auto', seconds);
      }
    }
    setSource(current => {
      const next = wantsSim ? 'sim' : 'capture';
      return current === next ? current : next;
    });
    const canUse = mode === 'interact' && w.tryDevice === device && shown > 0.9;
    setUsable(current => (current === canUse ? current : canUse));
  });

  const screen = source === 'sim' && sim.current ? sim.current.texture : capture;
  const active = usable ? handlers : undefined;

  return (
    <group
      ref={group}
      visible={false}
      onPointerDown={
        usable
          ? e => {
              if (e.pointerType === 'touch') return;
              const d = drag.current;
              d.active = true;
              d.x = e.clientX;
              d.y = e.clientY;
              d.moved = 0;
              d.last = performance.now();
              document.body.style.cursor = 'grabbing';
            }
          : undefined
      }
    >
      {device === 'laptop' && (
        <Laptop screen={screen} openness={openness} handlers={active} />
      )}
      {device === 'tablet' && (
        <Tablet
          screen={screen}
          portrait={source === 'capture' && portrait}
          handlers={active}
        />
      )}
      {device === 'phone' && <Phone screen={screen} handlers={active} />}
    </group>
  );
}

/**
 * The capture for one device's screen: the active chapter's image once it has
 * downloaded (the brand screen until then, so a slow connection never shows a blank).
 */
function useCaptureTexture(device: DeviceName, tier: string): Texture | null {
  const loader = useMemo(() => new TextureLoader(), []);
  const captures = useRef(new Map<string, Texture>());
  const tierRef = useRef(tier);
  tierRef.current = tier;
  const brand = useMemo(() => {
    const [w, h] = BRAND_SCREEN_SIZE[device];
    return createBrandScreen(w, h);
  }, [device]);
  const [texture, setTexture] = useState<Texture | null>(brand);

  useEffect(() => {
    const cache = captures.current;
    return () => {
      brand.dispose();
      for (const t of cache.values()) t.dispose();
      cache.clear();
    };
  }, [brand]);

  useFrame(() => {
    // Only the device whose chapter is on screen needs to fetch anything
    if (deviceVisibility(device, worldState) <= 0) return;
    const src = worldState.screen;
    let next: Texture = brand;
    if (src) {
      let capture = captures.current.get(src);
      if (!capture) {
        capture = loader.load(screenTextureUrl(src, tierRef.current), loaded => {
          loaded.userData.loaded = true;
        });
        capture.userData.loaded = false;
        capture.colorSpace = SRGBColorSpace;
        capture.anisotropy = tierRef.current === 'high' ? 8 : 2;
        captures.current.set(src, capture);
      }
      if (capture.userData.loaded) next = capture;
    }
    setTexture(current => (current === next ? current : next));
  });

  return texture;
}
