// The Year at work picture: one set of 24 pieces of paper, and where each one sits in each of the
// four states. Used three ways from this one file: the build writes the still pictures as CSS,
// the browser animates between the states, and the tests check the numbers.
//
// Units are hundredths of the picture's width (1 unit = 1cqw). The picture is 100 by 60.

export const STAGE = { w: 100, h: 60 } as const;
export const PIECE = { w: 5.6, h: 10.5 } as const;
export const COUNT = 24;
export const COLS = 12;
export const MONTHS = ['A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M'] as const;

// Sorted and added up: twelve columns, two pieces each.
const COL_PITCH = 8;
const COL_LEFT = (STAGE.w - (COL_PITCH * (COLS - 1) + PIECE.w)) / 2; // 3.2
const ROW_GAP = 1.2;
const ROW_TOP = 15.5;
const COL_BOTTOM = ROW_TOP + PIECE.h * 2 + ROW_GAP;
export const COLUMNS = {
  left: COL_LEFT,
  width: COL_PITCH * (COLS - 1) + PIECE.w,
  /** The ruled total line sits just beneath the columns, the month letters beneath that. */
  totalTop: COL_BOTTOM + 1.5,
  monthsTop: COL_BOTTOM + 4.4,
  monthsLeft: COL_LEFT + PIECE.w / 2 - COL_PITCH / 2,
  monthsWidth: COL_PITCH * COLS,
} as const;

// Filed: six by four, touching, grown slightly, centred.
const SHEET_SCALE = 1.1;
const SHEET_COLS = 6;
const SHEET_ROWS = 4;
const cellW = PIECE.w * SHEET_SCALE;
const cellH = PIECE.h * SHEET_SCALE;
export const SHEET = {
  w: cellW * SHEET_COLS,
  h: cellH * SHEET_ROWS,
  left: (STAGE.w - cellW * SHEET_COLS) / 2,
  top: (STAGE.h - cellH * SHEET_ROWS) / 2,
  cols: SHEET_COLS,
  rows: SHEET_ROWS,
} as const;

export interface Pose {
  x: number;
  y: number;
  r: number;
  s: number;
}

export interface Piece {
  col: number;
  row: number;
  /** 0 to 1. Pieces move one after another, April first. */
  stagger: number;
  poses: [Pose, Pose, Pose, Pose];
}

// A small fixed-seed generator, so the scatter is the same in every build and browser.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

function build(): Piece[] {
  const rand = mulberry32(2027);
  // Scatter: a loose six by four arrangement, shuffled so no piece starts near where it ends.
  const slots = Array.from({ length: COUNT }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [slots[i], slots[j]] = [slots[j]!, slots[i]!];
  }
  const cell = { w: STAGE.w / 6, h: STAGE.h / 4 };

  return Array.from({ length: COUNT }, (_, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const slot = slots[i]!;
    const cx = (slot % 6 + 0.5) * cell.w + (rand() - 0.5) * 12;
    const cy = (Math.floor(slot / 6) + 0.5) * cell.h + (rand() - 0.5) * 8;
    const scattered: Pose = {
      x: round(50 + (cx - 50) * 0.84 - PIECE.w / 2),
      y: round(STAGE.h / 2 + (cy - STAGE.h / 2) * 0.76 - PIECE.h / 2),
      r: round((rand() - 0.5) * 44),
      s: 1,
    };
    const x = COL_LEFT + col * COL_PITCH;
    const sorted: Pose = { x: round(x), y: round(ROW_TOP + row * (PIECE.h + ROW_GAP)), r: 0, s: 1 };
    // Added up: the two pieces in a column close into one bar.
    const added: Pose = { x: round(x), y: round(ROW_TOP + ROW_GAP + row * PIECE.h), r: 0, s: 1 };
    // Filed: April to September form the top two rows, October to March the bottom two.
    const sheetCol = col % SHEET_COLS;
    const sheetRow = Math.floor(col / SHEET_COLS) * 2 + row;
    const filed: Pose = {
      x: round(SHEET.left + (sheetCol + 0.5) * cellW - PIECE.w / 2),
      y: round(SHEET.top + (sheetRow + 0.5) * cellH - PIECE.h / 2),
      r: 0,
      // A hair over, so neighbouring pieces overlap and no gap shows between them.
      s: SHEET_SCALE + 0.012,
    };
    return { col, row, stagger: col / (COLS - 1), poses: [scattered, sorted, added, filed] };
  });
}

export const pieces: Piece[] = build();

export const transformOf = (p: Pose): string =>
  `translate(${p.x}cqw, ${p.y}cqw) rotate(${p.r}deg) scale(${p.s})`;

// Scroll timeline, 0 to 1, as the middle of the screen passes down the list of steps.
// Each step's copy is centred at 0.125, 0.375, 0.625 and 0.875, so the changes sit between them.
export const TIMELINE = {
  changes: [0.25, 0.5, 0.75],
  /** How long one piece takes to move, as a share of the whole scene. */
  move: 0.11,
  /** How far the last piece trails the first. */
  spread: 0.07,
} as const;

/** When piece i starts and ends change n (0, 1 or 2), on the 0 to 1 timeline. */
export function windowFor(piece: Piece, change: number): [number, number] {
  const centre = TIMELINE.changes[change]!;
  const start = centre - (TIMELINE.move + TIMELINE.spread) / 2 + piece.stagger * TIMELINE.spread;
  return [start, start + TIMELINE.move];
}

// How the parts other than the pieces look in each state: [scattered, sorted, added up, filed].
export const LAYERS = {
  colour: [0, 0, 1, 0],
  edge: [1, 1, 1, 0],
  months: [0, 1, 1, 0],
  total: [0, 0, 1, 0],
  sheet: [0, 0, 0, 1],
} as const;

/** Spectrum colour for a column: amber in April, teal in the middle, sky in March. */
export function columnColour(col: number): string {
  const t = col / (COLS - 1);
  if (t <= 0.48) return `color-mix(in srgb, var(--teal) ${round((t / 0.48) * 100)}%, var(--amber))`;
  return `color-mix(in srgb, var(--sky) ${round(((t - 0.48) / 0.52) * 100)}%, var(--teal))`;
}
