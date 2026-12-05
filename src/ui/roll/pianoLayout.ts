// Where the keys go. Every key owns one equal column of the grid below, but the
// piano still has to look like one, so the fronts of the white keys are spaced
// like a real piano's: C to E share five columns between three keys, and F to B
// seven between four. A point under each white key shows its own column.

import { PITCHES, isBlackKey, pitchClass } from '../../core/instruments';

export const KEY_HEIGHT = 124;
export const BLACK_HEIGHT = 74;
/** The bottom of the white fronts; their points hang below, inside the key bed. */
export const FRONT = 114;
const GAP = 2; // between keys

export interface Key {
  pitch: number;
  black: boolean;
  /** False for the white keys that only fill the piano out at its ends. */
  playable: boolean;
  left: number;
  width: number;
  /** The middle of its column, and of its front, from its left edge. */
  column: number;
  front: number;
  /** Its outline, as a CSS clip-path. */
  shape: string;
}

const even = (v: number) => Math.round(v / 2) * 2;

export function pianoKeys(col: number): Key[] {
  const keys = Array.from({ length: PITCHES + 2 }, (_, i) => i - 1).filter((p) => (p >= 0 && p < PITCHES) || !isBlackKey(p));
  return keys.map((p) => (isBlackKey(p) ? blackKey(p, col) : whiteKey(p, col)));
}

/** How much narrower than its column a black key is, on each side. */
const inset = (col: number) => Math.max(2, even(col / 12));

function blackKey(pitch: number, col: number): Key {
  const width = col - 2 * inset(col);
  return { pitch, black: true, playable: true, left: pitch * col + inset(col), width, column: width / 2, front: width / 2, shape: 'none' };
}

function whiteKey(pitch: number, col: number): Key {
  const n = pitchClass(pitch);
  const [first, columns, count] = n < 5 ? [0, 5, 3] : [5, 7, 4];
  const place = (n - first) / 2;
  const groupLeft = (pitch - (n - first)) * col;
  const frontLeft = even(groupLeft + (place * columns * col) / count);
  const frontRight = even(groupLeft + ((place + 1) * columns * col) / count) - GAP;
  // Beside a black key the top reaches into that key's column, up to the key.
  const topLeft = pitch * col - (isBlackKey(pitch - 1) ? inset(col) - GAP : 0);
  const topRight = (pitch + 1) * col + (isBlackKey(pitch + 1) ? inset(col) - GAP : 0) - GAP;

  const left = Math.min(topLeft, frontLeft);
  const middle = (pitch + 0.5) * col;
  // The point narrows in steps of a pixel of art.
  const steps = [0.38, 0.32, 0.22, 0.1].map((part) => even(part * col));
  const right = steps.flatMap((half, i) => [[middle + half, FRONT + i * 2], [middle + half, FRONT + i * 2 + 2]]);
  const leftSide = right.map(([x, y]) => [2 * middle - x!, y!]).reverse();
  const outline = [
    [topLeft, 0], [topRight, 0], [topRight, BLACK_HEIGHT], [frontRight, BLACK_HEIGHT], [frontRight, FRONT],
    ...right, ...leftSide,
    [frontLeft, FRONT], [frontLeft, BLACK_HEIGHT], [topLeft, BLACK_HEIGHT],
  ];
  return {
    pitch,
    black: false,
    playable: pitch >= 0 && pitch < PITCHES,
    left,
    width: Math.max(topRight, frontRight) - left,
    column: middle - left,
    front: (frontLeft + frontRight) / 2 - left,
    shape: `polygon(${outline.map(([x, y]) => `${x! - left}px ${y}px`).join(', ')})`,
  };
}
