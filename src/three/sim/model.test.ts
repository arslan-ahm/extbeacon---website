import { describe, expect, test } from 'bun:test';
import {
  autoAt,
  CYCLE_SECONDS,
  initialState,
  reduce,
  SCRIPT,
  TRAVEL_SECONDS,
} from './model';

describe('reduce', () => {
  test('opening an item selects it; out of range is ignored', () => {
    expect(reduce(initialState(), { kind: 'item', index: 2 }, 4).selected).toBe(2);
    expect(reduce(initialState(), { kind: 'item', index: 4 }, 4)).toEqual(initialState());
    expect(reduce(initialState(), { kind: 'item', index: -1 }, 4)).toEqual(
      initialState()
    );
  });
  test('the action completes the open item once', () => {
    const open = reduce(initialState(), { kind: 'item', index: 1 }, 4);
    const done = reduce(open, { kind: 'action' }, 4);
    expect(done.done).toEqual([1]);
    expect(reduce(done, { kind: 'action' }, 4).done).toEqual([1]);
  });
  test('the action does nothing on the list', () => {
    expect(reduce(initialState(), { kind: 'action' }, 4)).toEqual(initialState());
  });
  test('back returns to the list and keeps what is done', () => {
    let s = reduce(initialState(), { kind: 'item', index: 0 }, 3);
    s = reduce(s, { kind: 'action' }, 3);
    s = reduce(s, { kind: 'back' }, 3);
    expect(s).toEqual({ selected: null, done: [0], tab: 0 });
  });
  test('changing tab closes the open item', () => {
    const s = reduce(
      reduce(initialState(), { kind: 'item', index: 0 }, 3),
      { kind: 'tab', index: 2 },
      3
    );
    expect(s).toEqual({ selected: null, done: [], tab: 2 });
  });
});

describe('autoAt', () => {
  test('starts on the list, heading for the first click', () => {
    const f = autoAt(0, 4);
    expect(f.state).toEqual(initialState());
    expect(f.next).toEqual(SCRIPT[0]?.hit ?? null);
    expect(f.previous).toBeNull();
    expect(f.travel).toBe(0);
  });
  test('the cursor travels during the last moments before a click', () => {
    const at = SCRIPT[0]?.at ?? 0;
    expect(autoAt(at - TRAVEL_SECONDS / 2, 4).travel).toBeCloseTo(0.5, 5);
    expect(autoAt(at - 0.001, 4).state.selected).toBeNull();
    expect(autoAt(at, 4).state.selected).toBe(1);
  });
  test('completes an item mid-run and finishes both', () => {
    expect(autoAt(4.5, 4).state.done).toEqual([1]);
    const end = autoAt(CYCLE_SECONDS - 0.5, 4);
    expect(end.state.done).toEqual([1, 2]);
    expect(end.state.selected).toBeNull();
    expect(end.next).toBeNull();
  });
  test('loops back to a clean start', () => {
    expect(autoAt(CYCLE_SECONDS + 0.1, 4).state).toEqual(initialState());
  });
});
