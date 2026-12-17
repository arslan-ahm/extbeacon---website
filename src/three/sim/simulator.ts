import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Demo } from '~/lib/work';
import {
  findHit,
  hitAt,
  layoutFor,
  SIM_SIZE,
  type SimDevice,
  type SimLayout,
} from './layout';
import { autoAt, type Hit, initialState, reduce, type SimState } from './model';

const ease = (t: number) => t * t * (3 - 2 * t);

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/**
 * One device's simulated tool, drawn to a canvas that is used as the screen's
 * texture. It either plays its scripted run ('auto') or answers to the visitor
 * ('manual'). It redraws only when something visible changed.
 */
export class Simulator {
  readonly texture: CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private manual: SimState = initialState();
  private layout: SimLayout;
  private hover: Hit | null = null;
  private clickedAt = -10;
  private clickPoint: [number, number] = [0, 0];
  private signature = '';
  private clock = 0;
  private readonly layouts = new Map<string, SimLayout>();

  constructor(
    readonly device: SimDevice,
    private readonly demo: Demo
  ) {
    const { w, h } = SIM_SIZE[device];
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.layout = layoutFor(device, demo, this.manual);
  }

  /** Layouts depend only on the state, and there are few states: build each once. */
  private layoutAt(state: SimState): SimLayout {
    const key = JSON.stringify(state);
    let layout = this.layouts.get(key);
    if (!layout) {
      if (this.layouts.size > 96) this.layouts.clear();
      layout = layoutFor(this.device, this.demo, state);
      this.layouts.set(key, layout);
    }
    return layout;
  }

  /** Redraw for this moment. `seconds` is a steady clock; `mode` picks who is driving. */
  frame(mode: 'auto' | 'manual', seconds: number) {
    this.clock = seconds;
    const n = this.demo.items.length;
    let state = this.manual;
    let cursor: [number, number] | null = null;
    let ripple = -1;
    let rippleAt: [number, number] = [0, 0];

    if (mode === 'auto') {
      const a = autoAt(seconds, n);
      state = a.state;
      this.layout = this.layoutAt(state);
      const { w, h } = SIM_SIZE[this.device];
      const center = (layout: SimLayout, hit: Hit | null): [number, number] | null => {
        const r = hit ? findHit(layout, hit) : undefined;
        return r ? [r.x + r.w / 2, r.y + r.h / 2] : null;
      };
      const from = (a.previous && a.previousState
        ? center(this.layoutAt(a.previousState), a.previous)
        : null) ?? [w * 0.82, h * 0.9];
      const to = center(this.layout, a.next) ?? from;
      const k = ease(a.travel);
      cursor = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      if (a.sinceClick < 0.5) {
        ripple = a.sinceClick / 0.5;
        rippleAt = from;
      }
    } else {
      this.layout = this.layoutAt(state);
      const since = seconds - this.clickedAt;
      if (since < 0.5) {
        ripple = since / 0.5;
        rippleAt = this.clickPoint;
      }
    }

    const sig = JSON.stringify([
      state,
      cursor ? [Math.round(cursor[0] / 2), Math.round(cursor[1] / 2)] : null,
      ripple < 0 ? -1 : Math.round(ripple * 10),
      this.hover,
    ]);
    if (sig === this.signature) return;
    this.signature = sig;
    this.paint(cursor, ripple, rippleAt);
  }

  private paint(
    cursor: [number, number] | null,
    ripple: number,
    rippleAt: [number, number]
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const { w } = SIM_SIZE[this.device];
    for (const op of this.layout.ops) {
      if (op.t === 'rect') {
        roundRect(ctx, op.x, op.y, op.w, op.h, op.r);
        ctx.fillStyle = op.fill;
        ctx.fill();
        if (op.stroke) {
          ctx.lineWidth = Math.max(1, w / 800);
          ctx.strokeStyle = op.stroke;
          ctx.stroke();
        }
      } else {
        ctx.font = `${op.weight ?? 400} ${op.size}px "Segoe UI", system-ui, -apple-system, Roboto, sans-serif`;
        ctx.textAlign = op.align ?? 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = op.color;
        ctx.fillText(op.s, op.x, op.y);
      }
    }
    const hovered = this.hover ? findHit(this.layout, this.hover) : undefined;
    if (hovered && cursor === null) {
      roundRect(ctx, hovered.x, hovered.y, hovered.w, hovered.h, 14);
      ctx.lineWidth = Math.max(2, w / 400);
      ctx.strokeStyle = this.demo.accent;
      ctx.stroke();
    }
    if (ripple >= 0) {
      ctx.beginPath();
      ctx.arc(rippleAt[0], rippleAt[1], w * (0.01 + ripple * 0.05), 0, Math.PI * 2);
      ctx.lineWidth = Math.max(2, w / 300);
      ctx.strokeStyle = this.demo.accent;
      ctx.globalAlpha = 1 - ripple;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (cursor) {
      const s = Math.max(22, w * 0.022);
      ctx.save();
      ctx.translate(cursor[0], cursor[1]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, s * 1.4);
      ctx.lineTo(s * 0.38, s * 1.08);
      ctx.lineTo(s * 0.62, s * 1.62);
      ctx.lineTo(s * 0.82, s * 1.52);
      ctx.lineTo(s * 0.58, s * 1.0);
      ctx.lineTo(s * 1.0, s * 0.98);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111113';
      ctx.lineWidth = s * 0.1;
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
    this.texture.needsUpdate = true;
  }

  /** The thing under a point given as UV (0..1, origin bottom-left, as three.js reports it). */
  private at(u: number, v: number): Hit | null {
    const { w, h } = SIM_SIZE[this.device];
    return hitAt(this.layout, u * w, (1 - v) * h);
  }

  /** Pointer moved over the screen. Returns true when it is over something clickable. */
  pointer(u: number, v: number): boolean {
    const hit = this.at(u, v);
    if (JSON.stringify(hit) !== JSON.stringify(this.hover)) this.hover = hit;
    return hit !== null;
  }

  leave() {
    this.hover = null;
  }

  click(u: number, v: number): boolean {
    const hit = this.at(u, v);
    if (!hit) return false;
    const { w, h } = SIM_SIZE[this.device];
    this.manual = reduce(this.manual, hit, this.demo.items.length);
    this.clickedAt = this.clock;
    this.clickPoint = [u * w, (1 - v) * h];
    this.hover = null;
    return true;
  }

  reset() {
    this.manual = initialState();
    this.hover = null;
  }

  dispose() {
    this.texture.dispose();
  }
}
