/**
 * Maps the page's scroll position to the voxel field's morph. Pure, so the whole
 * scroll choreography is unit-tested without a browser.
 *
 * Each chapter is a section of the home page that names a stage (the shape the
 * pixels hold while it's on screen). As a chapter slides up into view, the field
 * morphs from the previous chapter's stage to its own, finishing when the
 * chapter's top reaches a quarter of the way down the viewport.
 */

export interface ChapterBox {
  /** Distance from the top of the document, in px */
  top: number;
  height: number;
  stage: number;
  /** Where the 3D sits: -1 left, 0 centre, 1 right (desktop layout) */
  side: number;
}

export interface MorphState {
  /** Index of the active chapter, -1 when there are none */
  index: number;
  from: number;
  to: number;
  /** 0 → 1 progress from `from` to `to` */
  t: number;
  /** 0 → 1 progress through the active chapter, for in-chapter motion */
  local: number;
  side: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Fraction of the viewport the next chapter must rise before its shape is complete. */
export const MORPH_START = 1;
export const MORPH_END = 0.25;

export function resolveMorph(
  scrollY: number,
  viewport: number,
  chapters: readonly ChapterBox[]
): MorphState {
  const first = chapters[0];
  if (!first) return { index: -1, from: 0, to: 0, t: 1, local: 0, side: 0 };

  let index = 0;
  for (let i = 1; i < chapters.length; i++) {
    const chapter = chapters[i];
    if (chapter && scrollY > chapter.top - viewport * MORPH_START) index = i;
  }

  const active = chapters[index] ?? first;
  const previous = chapters[index - 1] ?? active;
  const start = active.top - viewport * MORPH_START;
  const end = active.top - viewport * MORPH_END;
  const t = index === 0 ? 1 : clamp01((scrollY - start) / Math.max(1, end - start));
  const local = clamp01((scrollY - active.top) / Math.max(1, active.height - viewport));

  return {
    index,
    from: previous.stage,
    to: active.stage,
    t,
    local,
    side: previous.side + (active.side - previous.side) * t,
  };
}

/** Smooth in-out, matching the shader's per-voxel ease. */
export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** A chapter whose stage changed in place (e.g. the contact form was sent). */
export interface StageChange {
  index: number;
  from: number;
  /** Seconds, on the same clock as `now` */
  start: number;
}

export const STAGE_CHANGE_SECONDS = 1.6;

/**
 * Scroll alone can't animate a stage that changes while its chapter sits still,
 * so such a change plays as a timed morph from the old stage. It only applies
 * while that chapter is active and fully formed; scrolling away cancels it.
 */
export function withStageChange(
  state: MorphState,
  change: StageChange | null,
  now: number
): MorphState {
  if (!change || change.index !== state.index || state.t < 1) return state;
  const t = clamp01((now - change.start) / STAGE_CHANGE_SECONDS);
  return t >= 1 ? state : { ...state, from: change.from, t };
}
