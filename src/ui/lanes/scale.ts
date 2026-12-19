// The lanes are drawn like the build itself, one 48px tile per block: a beat is
// a note block and the tile of redstone after it.

export const TILE = 48;
export const BEAT = TILE * 2;
/** Room above the first beat for the line's input. */
export const TOP = TILE + 8;

export const yOf = (beat: number): number => TOP + beat * BEAT;
export const beatAt = (y: number): number => (y - TOP) / BEAT;
