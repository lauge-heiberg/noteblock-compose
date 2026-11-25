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
export const formatBpm = (value: number): string => (Number.isInteger(value) ? `${value}` : value.toFixed(1));

/** What it takes to build a delay: repeaters, and a spare tick they can't do. */
export interface Delay {
  ticks: number;
  clicks: number;
  /** The setting of each repeater in the chain, 1 to 4 clicks. */
  repeaters: number[];
  /** An odd number of ticks: one tick more than repeaters can make. */
  spareTick: boolean;
}

export function delay(ticks: number): Delay {
  const clicks = Math.floor(ticks / TICKS_PER_CLICK);
  const repeaters = Array<number>(Math.floor(clicks / MAX_REPEATER_CLICKS)).fill(MAX_REPEATER_CLICKS);
  const rest = clicks % MAX_REPEATER_CLICKS;
  if (rest) repeaters.push(rest);
  return { ticks, clicks, repeaters, spareTick: ticks % TICKS_PER_CLICK === 1 };
}

/** Short form, in repeater clicks: "4", or "4+1gt" with a spare tick. */
export const formatDelay = ({ clicks, spareTick }: Delay): string => (spareTick ? `${clicks}+1gt` : `${clicks}`);

export function describeDelay(d: Delay): string {
  const lines = [`${d.ticks} game ticks, ${d.ticks / TICKS_PER_SECOND} s`];
  if (d.repeaters.length) lines.push(`Repeaters: ${d.repeaters.join(' + ')}`);
  if (d.spareTick) lines.push('Plus 1 game tick, which repeaters cannot make');
  return lines.join('\n');
}
