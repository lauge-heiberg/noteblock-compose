// Minecraft time. A song counts in whole beats; the tempo says how many game
// ticks a beat is, and redstone repeaters count in clicks of two game ticks.

export const TICKS_PER_SECOND = 20;
export const TICKS_PER_CLICK = 2;
export const MAX_REPEATER_CLICKS = 4;

export const TICKS_PER_BEAT = { min: 2, max: 32, default: 8 } as const;
export const BEATS_PER_BAR = { min: 1, max: 12, default: 4 } as const;

export const bpm = (ticksPerBeat: number): number => (60 * TICKS_PER_SECOND) / ticksPerBeat;

export const beatSeconds = (ticksPerBeat: number): number => ticksPerBeat / TICKS_PER_SECOND;

/** Whole numbers as they are, others with one decimal: 150, 133.3. */
export const formatBpm = (value: number): string => `${Math.round(value * 10) / 10}`;
