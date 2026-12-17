import type { Demo } from '~/lib/work';

/**
 * The bridge between the page and the 3D world. The DOM side (scroll, pointer,
 * preloader) writes here every frame; the canvas reads it in useFrame. It is a
 * plain mutable object on purpose: nothing here may cause a React render.
 */
export type DeviceName = 'laptop' | 'tablet' | 'phone';
/**
 * capture: the project's own screenshot. demo: the simulated tool, playing by itself.
 * interact: the simulated tool, answering the visitor. suite: all three devices together.
 */
export type WorldMode = 'capture' | 'demo' | 'interact' | 'suite';
export const isWorldMode = (m?: string): m is WorldMode =>
  m === 'capture' || m === 'demo' || m === 'interact' || m === 'suite';

export const worldState = {
  index: -1,
  from: 0,
  to: 0,
  t: 1,
  local: 0,
  side: 0,
  /** Scroll velocity in px per frame, signed */
  velocity: 0,
  /** 0 → 1 as the pixels gather on first load */
  intro: 0,
  /** How far the pixels gather: 1 is a whole shape, less leaves them scattered (404) */
  introCap: 1,
  /** Screen image for the active device chapter, or null for the brand screen */
  screen: null as string | null,
  /** Brand-screen label for the active chapter */
  label: '',
  /** Whether the voxel particles are drawn. Project pages turn them off. */
  particles: true,
  /** How the active chapter and the one before it show their device (data-mode) */
  mode: 'capture' as WorldMode,
  prevMode: 'capture' as WorldMode,
  /** Which device the visitor is using in an 'interact' chapter */
  tryDevice: 'laptop' as DeviceName,
  /** The project's demo tool, shown on the screens in 'demo', 'interact' and 'suite' modes */
  demo: null as Demo | null,
  /** Bumps each time the visitor asks for a fresh start */
  resetCount: 0,
  /** True once the voxel shapes are built and the world is drawing */
  ready: false,
  /** While true (the preloader is up), the pixels wait off-stage */
  hold: false,
};

export type WorldState = typeof worldState;

type Listener = () => void;

/** Whether a page has asked for the world, and which one; read with useSyncExternalStore. */
let active = false;
const listeners = new Set<Listener>();

export const worldStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => active,
  getServerSnapshot: () => false,
  set(next: boolean) {
    if (active === next) return;
    active = next;
    for (const listener of listeners) listener();
  },
};

/**
 * True on pages where devices are the whole scene (no particles): the canvas can
 * afford full sharpness there even on a lower tier. Read with useSyncExternalStore.
 */
let sharp = false;
const sharpListeners = new Set<Listener>();
export const sharpStore = {
  subscribe(listener: Listener) {
    sharpListeners.add(listener);
    return () => sharpListeners.delete(listener);
  },
  getSnapshot: () => sharp,
  getServerSnapshot: () => false,
  set(next: boolean) {
    if (sharp === next) return;
    sharp = next;
    for (const listener of sharpListeners) listener();
  },
};
