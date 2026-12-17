import type { Demo } from '~/lib/work';
import type { Hit, SimState } from './model';

export type SimDevice = 'laptop' | 'tablet' | 'phone';

/** Canvas size per device, in pixels (the aspect of each device's screen). */
export const SIM_SIZE: Record<SimDevice, { w: number; h: number }> = {
  laptop: { w: 1600, h: 1000 },
  tablet: { w: 1180, h: 820 },
  phone: { w: 645, h: 1398 },
};

export type Op =
  | {
      t: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      r: number;
      fill: string;
      stroke?: string;
    }
  | {
      t: 'text';
      x: number;
      y: number;
      s: string;
      size: number;
      weight?: number;
      color: string;
      align?: 'left' | 'right' | 'center';
    };

export interface HitRect {
  x: number;
  y: number;
  w: number;
  h: number;
  hit: Hit;
}

export interface SimLayout {
  ops: Op[];
  hits: HitRect[];
}

const GOOD = '#2F9E6A';

function palette(demo: Demo) {
  const hex = demo.accent.slice(1);
  const lum =
    (0.299 * Number.parseInt(hex.slice(0, 2), 16) +
      0.587 * Number.parseInt(hex.slice(2, 4), 16) +
      0.114 * Number.parseInt(hex.slice(4, 6), 16)) /
    255;
  return demo.dark
    ? {
        bg: '#0E0F12',
        card: '#17191E',
        line: '#262930',
        text: '#F2F3F5',
        muted: '#8E93A0',
        accent: demo.accent,
        onAccent: lum > 0.55 ? '#0E0F12' : '#FFFFFF',
      }
    : {
        bg: '#F5F6F4',
        card: '#FFFFFF',
        line: '#E3E5E0',
        text: '#15171A',
        muted: '#6F7480',
        accent: demo.accent,
        onAccent: lum > 0.55 ? '#15171A' : '#FFFFFF',
      };
}

class Builder {
  ops: Op[] = [];
  hits: HitRect[] = [];
  constructor(private u: number) {}
  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string,
    stroke?: string
  ) {
    const u = this.u;
    this.ops.push({
      t: 'rect',
      x: x * u,
      y: y * u,
      w: w * u,
      h: h * u,
      r: r * u,
      fill,
      ...(stroke ? { stroke } : {}),
    });
  }
  text(
    x: number,
    y: number,
    s: string,
    size: number,
    color: string,
    weight = 400,
    align: 'left' | 'right' | 'center' = 'left'
  ) {
    const u = this.u;
    this.ops.push({
      t: 'text',
      x: x * u,
      y: y * u,
      s,
      size: size * u,
      weight,
      color,
      align,
    });
  }
  hit(x: number, y: number, w: number, h: number, hit: Hit) {
    const u = this.u;
    this.hits.push({ x: x * u, y: y * u, w: w * u, h: h * u, hit });
  }
}

const statusOf = (demo: Demo, state: SimState, i: number) =>
  state.done.includes(i) ? demo.doneLabel : (demo.items[i]?.status ?? '');

function stats(demo: Demo, state: SimState) {
  const total = demo.items.length;
  const done = state.done.length;
  return [
    ['Done', String(done)],
    ['Left', String(total - done)],
    ['Total', String(total)],
  ] as const;
}

/** Everything the simulated app draws and everything clickable in it, for one device. */
export function layoutFor(device: SimDevice, demo: Demo, state: SimState): SimLayout {
  const size = SIM_SIZE[device];
  const c = palette(demo);
  return device === 'phone'
    ? narrow(size.w, size.h, demo, state, c)
    : wide(size.w, size.h, demo, state, c);
}

type Colors = ReturnType<typeof palette>;

function wide(W: number, H: number, demo: Demo, state: SimState, c: Colors): SimLayout {
  const u = W / 1600;
  const b = new Builder(u);
  b.rect(0, 0, 1600, H / u, 0, c.bg);
  // Sidebar
  b.rect(0, 0, 260, H / u, 0, c.card);
  b.rect(259, 0, 1, H / u, 0, c.line);
  b.text(40, 76, demo.app, 34, c.accent, 800);
  demo.tabs.forEach((tab, i) => {
    const y = 140 + i * 64;
    if (i === state.tab) b.rect(20, y, 220, 52, 12, c.bg);
    b.text(
      44,
      y + 34,
      tab,
      24,
      i === state.tab ? c.text : c.muted,
      i === state.tab ? 700 : 500
    );
    b.hit(20, y, 220, 52, { kind: 'tab', index: i });
  });

  if (state.tab !== 0) {
    b.text(
      930,
      480,
      `${demo.tabs[state.tab] ?? ''} is part of the full tool`,
      30,
      c.muted,
      500,
      'center'
    );
    return { ops: b.ops, hits: b.hits };
  }

  b.text(300, 84, demo.headline, 46, c.text, 800);
  b.text(
    300,
    124,
    `${demo.items.length - state.done.length} ${demo.unit} left`,
    24,
    c.muted
  );
  stats(demo, state).forEach(([label, value], i) => {
    const x = 300 + i * 428;
    b.rect(x, 156, 404, 110, 18, c.card, c.line);
    b.text(x + 28, 200, label, 22, c.muted, 500);
    b.text(x + 28, 248, value, 48, i === 0 ? c.accent : c.text, 800);
  });

  b.text(300, 332, 'Up next', 26, c.text, 700);
  demo.items.forEach((item, i) => {
    const y = 356 + i * 104;
    const open = state.selected === i;
    b.rect(300, y, 720, 92, 16, c.card, open ? c.accent : c.line);
    b.text(328, y + 40, item.title, 26, c.text, 700);
    b.text(328, y + 72, item.subtitle, 20, c.muted);
    b.text(992, y + 40, item.time, 22, c.text, 600, 'right');
    b.text(
      992,
      y + 72,
      statusOf(demo, state, i),
      18,
      state.done.includes(i) ? GOOD : c.accent,
      700,
      'right'
    );
    b.hit(300, y, 720, 92, { kind: 'item', index: i });
  });

  // Detail panel
  b.rect(1060, 332, 500, 640, 20, c.card, c.line);
  const sel = state.selected;
  const item = sel === null ? undefined : demo.items[sel];
  if (sel === null || !item) {
    b.text(
      1310,
      640,
      `Select ${demo.unit.replace(/s$/, '')} to see it here`,
      24,
      c.muted,
      500,
      'center'
    );
  } else {
    const done = state.done.includes(sel);
    b.text(1100, 400, item.title, 38, c.text, 800);
    b.text(1100, 440, item.subtitle, 24, c.muted);
    b.rect(1100, 480, 420, 1, 0, c.line);
    b.text(1100, 530, 'Time', 22, c.muted, 500);
    b.text(1520, 530, item.time, 26, c.text, 700, 'right');
    b.text(1100, 590, 'Status', 22, c.muted, 500);
    b.text(
      1520,
      590,
      statusOf(demo, state, sel),
      26,
      done ? GOOD : c.accent,
      700,
      'right'
    );
    b.rect(1100, 860, 420, 84, 16, done ? GOOD : c.accent);
    b.text(
      1310,
      912,
      done ? demo.doneLabel : demo.action,
      28,
      done ? '#FFFFFF' : c.onAccent,
      800,
      'center'
    );
    if (!done) b.hit(1100, 860, 420, 84, { kind: 'action' });
  }
  return { ops: b.ops, hits: b.hits };
}

function narrow(W: number, H: number, demo: Demo, state: SimState, c: Colors): SimLayout {
  const u = W / 430;
  const h = H / u;
  const b = new Builder(u);
  b.rect(0, 0, 430, h, 0, c.bg);
  b.text(28, 34, '9:41', 15, c.text, 700);
  b.text(402, 34, '5G', 14, c.text, 700, 'right');

  // Tab bar
  b.rect(0, h - 78, 430, 78, 0, c.card);
  b.rect(0, h - 78, 430, 1, 0, c.line);
  const tabW = 430 / demo.tabs.length;
  demo.tabs.forEach((tab, i) => {
    b.text(
      tabW * i + tabW / 2,
      h - 36,
      tab,
      13,
      i === state.tab ? c.accent : c.muted,
      i === state.tab ? 800 : 500,
      'center'
    );
    b.hit(tabW * i, h - 78, tabW, 78, { kind: 'tab', index: i });
  });

  if (state.tab !== 0) {
    b.text(
      215,
      h / 2,
      `${demo.tabs[state.tab] ?? ''} is part of the full tool`,
      16,
      c.muted,
      500,
      'center'
    );
    return { ops: b.ops, hits: b.hits };
  }

  const sel = state.selected;
  const item = sel === null ? undefined : demo.items[sel];
  if (sel !== null && item) {
    const done = state.done.includes(sel);
    b.text(24, 96, '‹ Back', 17, c.accent, 700);
    b.hit(12, 70, 110, 40, { kind: 'back' });
    b.text(24, 170, item.title, 30, c.text, 800);
    b.text(24, 202, item.subtitle, 16, c.muted);
    b.rect(24, 232, 382, 160, 18, c.card, c.line);
    b.text(46, 280, 'Time', 14, c.muted, 500);
    b.text(384, 280, item.time, 17, c.text, 700, 'right');
    b.rect(46, 300, 338, 1, 0, c.line);
    b.text(46, 346, 'Status', 14, c.muted, 500);
    b.text(
      384,
      346,
      statusOf(demo, state, sel),
      17,
      done ? GOOD : c.accent,
      700,
      'right'
    );
    b.rect(24, 424, 382, 60, 16, done ? GOOD : c.accent);
    b.text(
      215,
      462,
      done ? demo.doneLabel : demo.action,
      18,
      done ? '#FFFFFF' : c.onAccent,
      800,
      'center'
    );
    if (!done) b.hit(24, 424, 382, 60, { kind: 'action' });
    return { ops: b.ops, hits: b.hits };
  }

  b.text(24, 96, demo.headline, 32, c.text, 800);
  b.text(
    24,
    124,
    `${demo.items.length - state.done.length} ${demo.unit} left`,
    15,
    c.muted
  );
  stats(demo, state).forEach(([label, value], i) => {
    const x = 24 + i * 130;
    b.rect(x, 146, 122, 74, 16, c.card, c.line);
    b.text(x + 14, 172, label, 12, c.muted, 500);
    b.text(x + 14, 204, value, 26, i === 0 ? c.accent : c.text, 800);
  });
  b.text(24, 262, 'Up next', 17, c.text, 700);
  demo.items.forEach((it, i) => {
    const y = 280 + i * 88;
    b.rect(24, y, 382, 78, 16, c.card, c.line);
    b.text(42, y + 32, it.title, 16, c.text, 700);
    b.text(42, y + 56, it.subtitle, 13, c.muted);
    b.text(388, y + 32, it.time, 14, c.text, 600, 'right');
    b.text(
      388,
      y + 56,
      statusOf(demo, state, i),
      12,
      state.done.includes(i) ? GOOD : c.accent,
      700,
      'right'
    );
    b.hit(24, y, 382, 78, { kind: 'item', index: i });
  });
  return { ops: b.ops, hits: b.hits };
}

/** The hit rectangle for a click, if the current screen has one. */
export const findHit = (layout: SimLayout, hit: Hit): HitRect | undefined =>
  layout.hits.find(h => JSON.stringify(h.hit) === JSON.stringify(hit));

/** The topmost clickable thing at a canvas point. */
export function hitAt(layout: SimLayout, x: number, y: number): Hit | null {
  for (let i = layout.hits.length - 1; i >= 0; i--) {
    const h = layout.hits[i];
    if (h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.hit;
  }
  return null;
}
