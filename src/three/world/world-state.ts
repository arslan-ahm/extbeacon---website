/**
 * The bridge between the page and the 3D world. The DOM side (scroll, pointer,
 * preloader) writes here every frame; the canvas reads it in useFrame. It is a
 * plain mutable object on purpose: nothing here may cause a React render.
 */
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
