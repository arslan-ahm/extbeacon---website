/**
 * The N15 Pixel Orb on its 100×100 grid: a 6×6 grid with the corners removed,
 * built from 12px cells with 3px corners. Exactly one cell (row 1, column 4) is Ember.
 * Shared by the SVG logo, the favicon and the 3D orb so they can never drift apart.
 */
export const ORB_ROWS: readonly (readonly number[])[] = [
  [2, 3],
  [1, 2, 3, 4],
  [0, 1, 2, 3, 4, 5],
  [0, 1, 2, 3, 4, 5],
  [1, 2, 3, 4],
  [2, 3],
];

export const ORB_ACCENT = { row: 1, col: 4 } as const;
export const ORB_CELL = 12;
export const ORB_STEP = 14;
export const ORB_OFFSET = 8;
export const ORB_RADIUS = 3;

export interface OrbCell {
  row: number;
  col: number;
  x: number;
  y: number;
  accent: boolean;
}

export const orbCells: readonly OrbCell[] = ORB_ROWS.flatMap((cols, row) =>
  cols.map(col => ({
    row,
    col,
    x: ORB_OFFSET + col * ORB_STEP,
    y: ORB_OFFSET + row * ORB_STEP,
    accent: row === ORB_ACCENT.row && col === ORB_ACCENT.col,
  }))
);
