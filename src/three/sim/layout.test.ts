import { describe, expect, test } from 'bun:test';
import { type Demo, demoSchema } from '~/lib/work';
import { findHit, hitAt, layoutFor, SIM_SIZE } from './layout';
import { initialState, reduce } from './model';

const demo: Demo = demoSchema.parse({
  app: 'Testapp',
  accent: '#1F7A5A',
  unit: 'jobs',
  headline: 'Today',
  items: [
    { title: 'One', subtitle: 'a', time: '09:00', status: 'Next' },
    { title: 'Two', subtitle: 'b', time: '10:00', status: 'Next' },
    { title: 'Three', subtitle: 'c', time: '11:00', status: 'Next' },
  ],
  action: 'Complete',
  doneLabel: 'Done',
  tabs: ['Today', 'Plan', 'Me'],
  story: {
    desktop: { title: 'x', text: 'y' },
    mobile: { title: 'x', text: 'y' },
  },
});

describe('layoutFor', () => {
  for (const device of ['laptop', 'tablet', 'phone'] as const) {
    test(`${device}: every item and tab is clickable and inside the canvas`, () => {
      const layout = layoutFor(device, demo, initialState());
      const items = layout.hits.filter(h => h.hit.kind === 'item');
      const tabs = layout.hits.filter(h => h.hit.kind === 'tab');
      expect(items).toHaveLength(3);
      expect(tabs).toHaveLength(3);
      const { w, h } = SIM_SIZE[device];
      for (const r of layout.hits) {
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(w + 0.5);
        expect(r.y + r.h).toBeLessThanOrEqual(h + 0.5);
      }
    });
  }

  test('a click at an item centre finds that item', () => {
    const layout = layoutFor('laptop', demo, initialState());
    const rect = findHit(layout, { kind: 'item', index: 1 });
    expect(rect).toBeDefined();
    if (!rect) return;
    expect(hitAt(layout, rect.x + rect.w / 2, rect.y + rect.h / 2)).toEqual({
      kind: 'item',
      index: 1,
    });
    expect(hitAt(layout, 1, 1)).toBeNull();
  });

  test('the action button exists only once an item is open and not done', () => {
    for (const device of ['laptop', 'phone'] as const) {
      expect(
        findHit(layoutFor(device, demo, initialState()), { kind: 'action' })
      ).toBeUndefined();
      const open = reduce(initialState(), { kind: 'item', index: 0 }, 3);
      expect(findHit(layoutFor(device, demo, open), { kind: 'action' })).toBeDefined();
      const done = reduce(open, { kind: 'action' }, 3);
      expect(findHit(layoutFor(device, demo, done), { kind: 'action' })).toBeUndefined();
    }
  });

  test('the phone shows a back button on the detail screen only', () => {
    expect(
      findHit(layoutFor('phone', demo, initialState()), { kind: 'back' })
    ).toBeUndefined();
    const open = reduce(initialState(), { kind: 'item', index: 0 }, 3);
    expect(findHit(layoutFor('phone', demo, open), { kind: 'back' })).toBeDefined();
  });

  test('a completed item shows the done label', () => {
    let s = reduce(initialState(), { kind: 'item', index: 0 }, 3);
    s = reduce(s, { kind: 'action' }, 3);
    const texts = layoutFor('laptop', demo, s).ops.flatMap(o =>
      o.t === 'text' ? [o.s] : []
    );
    expect(texts.filter(t => t === 'Done').length).toBeGreaterThan(1);
  });

  test('other tabs show a placeholder, with no list to click', () => {
    const s = reduce(initialState(), { kind: 'tab', index: 1 }, 3);
    const layout = layoutFor('laptop', demo, s);
    expect(layout.hits.filter(h => h.hit.kind === 'item')).toHaveLength(0);
    expect(layout.hits.filter(h => h.hit.kind === 'tab')).toHaveLength(3);
  });
});
