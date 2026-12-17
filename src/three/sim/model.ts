/**
 * The tool simulator's behaviour, with no drawing and no WebGL: state, the actions a
 * click can cause, and the scripted run that plays by itself in the "inside the tool"
 * chapters. Pure, so it is unit-tested.
 */

export interface SimState {
  /** Index of the open item, or null on the list */
  selected: number | null;
  /** Indexes marked complete */
  done: number[];
  tab: number;
}

export type Hit =
  | { kind: 'item'; index: number }
  | { kind: 'action' }
  | { kind: 'back' }
  | { kind: 'tab'; index: number };

export const initialState = (): SimState => ({ selected: null, done: [], tab: 0 });

export function reduce(state: SimState, hit: Hit, itemCount: number): SimState {
  switch (hit.kind) {
    case 'item':
      return hit.index >= 0 && hit.index < itemCount
        ? { ...state, selected: hit.index }
        : state;
    case 'back':
      return { ...state, selected: null };
    case 'action':
      return state.selected === null || state.done.includes(state.selected)
        ? state
        : { ...state, done: [...state.done, state.selected] };
    case 'tab':
      return { ...state, tab: hit.index, selected: null };
  }
}

export interface Step {
  /** Seconds into the cycle when the click lands */
  at: number;
  hit: Hit;
}

/** Open the second item, complete it, go back, then the third. */
export const SCRIPT: readonly Step[] = [
  { at: 1.8, hit: { kind: 'item', index: 1 } },
  { at: 3.8, hit: { kind: 'action' } },
  { at: 5.6, hit: { kind: 'back' } },
  { at: 7.2, hit: { kind: 'item', index: 2 } },
  { at: 9.2, hit: { kind: 'action' } },
  { at: 11, hit: { kind: 'back' } },
];
export const CYCLE_SECONDS = 13;
/** How long the cursor takes to travel to the next click */
export const TRAVEL_SECONDS = 0.9;

export interface AutoFrame {
  state: SimState;
  /** The click the cursor is heading for, or null when resting */
  next: Hit | null;
  /** The click it just made, for its position to start from */
  previous: Hit | null;
  /** The state that click was made in, so its position can be found */
  previousState: SimState | null;
  /** 0..1 along the move from previous to next */
  travel: number;
  /** Seconds since the last click, for a ripple */
  sinceClick: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Where the scripted run is at `seconds`; it loops. */
export function autoAt(seconds: number, itemCount: number): AutoFrame {
  const t = ((seconds % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS;
  let state = initialState();
  let previous: Hit | null = null;
  let previousState: SimState | null = null;
  let lastAt = -10;
  let next: Step | null = null;
  for (const step of SCRIPT) {
    if (step.at <= t) {
      previousState = state;
      state = reduce(state, step.hit, itemCount);
      previous = step.hit;
      lastAt = step.at;
    } else {
      next = step;
      break;
    }
  }
  return {
    state,
    next: next?.hit ?? null,
    previous,
    previousState,
    travel: next ? clamp01((t - (next.at - TRAVEL_SECONDS)) / TRAVEL_SECONDS) : 0,
    sinceClick: t - lastAt,
  };
}
